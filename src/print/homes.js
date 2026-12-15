import {locate} from '../hat/routes.js'
import {placeById,streetMemory} from '../loop/grid.js'
import {parade} from '../river/story.js'
import {route,moveCab,rankBusy} from './cab.js'
import {shop,clubs,post,receiptCount,onFoot} from './dispatch.js'

export const term=2880
export const homes=[
  {id:'finch',name:'Finch Rooms',street:'State',rent:1,ride:'High Hat',stop:clubs[1],need:'Meet the editor or ring Finch’s bell.'},
  {id:'hotel',name:'The Clarion',street:'Franklin',rent:2,ride:'Madison car',stop:placeById('m0'),need:'Earn two slips or take the Clarion lead.'},
  {id:'flats',name:'Arcade Flats',street:'Adams',rent:3,ride:'Blind Canary',stop:clubs[2],need:'Hear the tenants or take the Arcade lead.'}
]
export const address=id=>homes.find(h=>h.id===id)
export const current=p=>address(p.lease?.id)
export const late=p=>p.lease&&p.age>=p.lease.until
export const inside=s=>s.room==='press'||s.room==='home'
export const roomName=s=>s.room==='home'?current(s.print).name:shop.name
export function available(s,h){
  const p=s.print,j=s.loop.job
  switch(h.id){
    case 'finch':return !!(s.high.key||p.source||s.choice)
    case 'hotel':return receiptCount(p)>=2||j.end==='paper'
    case 'flats':return !!p.tenants||j.end==='union'
    default:return false
  }
}
export const price=(p,h)=>Math.max(1,h.rent-Number(h.id==='flats'&&p.tenants==='organize'))
export function lease(s,id,verb,serial){
  const p=s.print,h=address(id),old=p.lease
  if(!h||p.trip||serial!==p.leases.length||!['sign','renew','leave'].includes(verb))return false
  if(verb==='sign'?(old?.id===id||s.room==='home'||!available(s,h)):old?.id!==id)return false
  if(verb==='leave'&&s.room==='home')return false
  const rent=verb==='leave'?0:price(p,h)
  if(s.cash<rent)return false
  const number=serial+1,until=verb==='leave'?0:Math.max(p.age,verb==='renew'?old.until:0)+term
  p.leases.push({id,number,verb,rent,until,at:p.age,from:old?.id||''})
  post(s,rent?-rent:0,'lease',number)
  p.lease=verb==='leave'?null:{id,key:number,until}
  return true
}
export function enterSet(s,room){
  Object.assign(s,{room,x:0,y:0,z:2.5,yaw:Math.PI,speed:0,steering:0,travel:0,walk:0,cut:s.frame,
    dodge:0,stun:0,performance:null,ttl:0})
}
export function homeDoor(s){
  const p=s.print,h=p&&current(p)
  if(!h||late(p)||!onFoot(s,placeById(h.id)))return false
  // The same State Street threshold serves both the visitor lobby and the tenant.
  // Keep its short reach so a car at the next curb can still be driven.
  return h.id!=='finch'||locate(s)?.room==='finch'
}
export function canRide(s){
  return !s.driving&&!s.climb&&!s.loop.ride&&s.roof===null&&s.y===0&&
    (!s.room||inside(s)||s.room==='finch')&&!s.print.trip&&!s.print.work&&!s.print.rest
}
function destination(p,to){
  if(to==='office')return shop
  const h=current(p)
  if(to==='stop')return h.stop
  return placeById(h.id)
}
export function cabTarget(s){
  const p=s.print,v=destination(p,p.trip.to)
  return {...v,name:v.center?v.name+' · Madison':v.name,action:'Cab'}
}
function boardCab(s,to,fraction){
  const {x,z}=streetMemory(s)
  const fare={to,from:{x,z},closed:!!parade(s),d:0,wait:0}
  const line=route(s,fare,destination(s.print,to))
  if(!line){
    // Two doors on the same threshold need no invented drive around the block.
    if(Math.hypot(x-destination(s.print,to).x,z-destination(s.print,to).z)<6&&to!=='stop')
      enterSet(s,to==='office'?'press':'home')
    else {s.toast='No clear cab stand · Try the next corner';s.ttl=72}
    return
  }
  fare.d=line.n*(fraction??0)
  if(fraction===undefined&&rankBusy(s,line.at(0))){
    s.toast='Cab stand occupied · Hail again after traffic passes';s.ttl=72
    return
  }
  s.print.trip=fare
  Object.assign(s,line.at(fare.d),{room:null,y:0,speed:0,travel:0,steering:0,
    performance:null,stun:0,dodge:0,ttl:0,cut:s.frame})
}
export function trip(s,to){
  const p=s.print,h=current(p)
  if(!canRide(s)||!['home','office','stop'].includes(to))return false
  if(to!=='office'&&(!h||late(p))||to==='stop'&&s.room!=='home')return false
  if(to==='home'&&s.room==='home'||to==='office'&&s.room==='press')return false
  boardCab(s,to)
  return true
}
// A Phase 4 bookmark held only a destination and a 72-tick countdown.
// Resume at the same fraction of the road without advancing the market.
export function migrateTrip(s){
  const p=s.print
  if(!p?.trip)return true
  const {to,t}=p.trip
  if(!Number.isInteger(t)||t<1||t>72||!['home','office','stop'].includes(to)||
    to!=='office'&&!current(p)||to==='stop'&&s.room!=='home')return false
  p.trip=null
  if(!canRide(s))return false
  boardCab(s,to,1-t/72)
  return true
}
export function validTrip(s){
  const f=s.print.trip
  if(!f)return true
  if(s.room||s.driving||s.climb||s.roof!==null||s.y!==0||s.loop.ride||
    !['home','office','stop'].includes(f.to)||f.to!=='office'&&!current(s.print)||
    f.closed!==parade(s)||!f.from||![f.from.x,f.from.z,f.d].every(Number.isFinite)||
    !Number.isSafeInteger(f.wait)||f.wait<0||f.wait>s.print.age)return false
  const line=route(s,f,destination(s.print,f.to))
  if(!line||f.d<0||f.d>=line.n)return false
  const p=line.at(f.d)
  return ['x','z','yaw'].every(k=>Math.abs(p[k]-s[k])<1e-6)
}
function outside(s,v,clear){
  for(const r of [0,1,2,3,4,5,6,8,10]){
    for(let k=0;k<12;k++){
      const yaw=k*Math.PI/6,x=v.x+Math.sin(yaw)*r,z=v.z-Math.cos(yaw)*r
      if(clear(x,z)){
        Object.assign(s,{room:null,x,z,y:0,speed:0,yaw:Math.PI,travel:0,walk:0,cut:s.frame,ttl:0})
        s.loop.pin='';s.performance=null
        return true
      }
    }
  }
  return false
}
export function leaveSet(s,clear){
  return outside(s,s.room==='press'?shop:placeById(s.print.lease.id),clear)
}
export function busy(s){
  const p=s.print
  return !!(p&&(p.trip||p.rest||p.work))
}
export function alightCab(s,clear){
  if(!s.print?.trip||s.cut===s.frame)return
  // Let a passenger call the stop. Prefer a sidewalk over the carriageway.
  const x=Math.cos(s.yaw),z=Math.sin(s.yaw)
  for(const side of [1,-1]){
    const v={x:s.x+side*x*3.2,z:s.z+side*z*3.2}
    if(clear(v.x,v.z)&&outside(s,v,clear)){
      s.print.trip=null
      s.sound.push('click')
      return
    }
  }
  s.ttl=32;s.toast='Stay aboard · Curb occupied'
}
export function tickHome(s,clear){
  const p=s.print
  if(!p)return false
  const h=current(p)
  if(h&&p.age===p.lease.until){
    s.toast=h.name+' · Rent due. Your key is held.';s.ttl=72
  }
  if(p.work){
    if(!--p.work){post(s,1,'typesetting');s.toast='Type set · +$1';s.ttl=48}
    return true
  }
  if(p.rest){
    if(!--p.rest){
      s.heat=0;s.cool=0;s.stun=0
      for(const r of p.runners)r.fatigue=0
      s.toast='Rested · Heat cleared';s.ttl=48
    }
    return true
  }
  if(!p.trip)return false
  const line=route(s,p.trip,destination(p,p.trip.to))
  if(moveCab(s,p.trip,line)){
    const to=p.trip.to
    p.trip=null
    s.sound.push('click')
    if(to==='office')enterSet(s,'press')
    else if(late(p)){
      outside(s,destination(p,to),clear)
      s.toast='Rent due · Renew to enter';s.ttl=50
    }
    else if(to==='home')enterSet(s,'home')
    else if(!outside(s,h.stop,clear)){s.toast='Curb occupied. Try again.';s.ttl=40}
  }
  return true
}
export function setAction(s){
  if(s.print?.trip)return 'In the cab · Use to get out'
  if(s.print?.work)return 'Setting type'
  if(s.print?.rest)return 'Resting'
  if(!inside(s))return ''
  if(s.z>3.04&&Math.abs(s.x)<1.66)return 'Exit to '+(s.room==='press'?'State':current(s.print).street)
  if(s.room==='home'&&s.x< -1.6&&!late(s.print))return 'Rest at home'
  return s.room==='home'?'Lease & travel':'Dispatch desk'
}
export function floorClear(x,z){
  return Math.abs(x)<5.53&&z>=-2.84&&z<3.88&&(Math.abs(x)<2.74||z>1.65)
}
