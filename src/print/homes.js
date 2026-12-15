import {locate} from '../hat/routes.js'
import {placeById} from '../loop/grid.js'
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
  if(!h||serial!==p.leases.length||!['sign','renew','leave'].includes(verb))return false
  if(verb==='sign'?(old?.id===id||s.room==='home'||!available(s,h)):old?.id!==id)return false
  if(verb==='leave'&&s.room==='home')return false
  const rent=verb==='leave'?0:price(p,h)
  if(s.cash<rent)return false
  const number=serial+1,until=verb==='leave'?0:Math.max(p.age,verb==='renew'?old.until:0)+term
  p.leases.push({id,number,verb,rent,until,at:p.age,from:old?.id||''})
  post(s,-rent,'lease',number)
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
  return !s.driving&&!s.climb&&!s.loop.ride&&s.roof===null&&
    (!s.room||inside(s)||s.room==='finch')&&!s.print.trip&&!s.print.work&&!s.print.rest
}
export function trip(s,to){
  const p=s.print,h=current(p)
  if(!canRide(s)||!['home','office','stop'].includes(to))return false
  if(to!=='office'&&(!h||late(p))||to==='stop'&&s.room!=='home')return false
  if(to==='home'&&s.room==='home'||to==='office'&&s.room==='press')return false
  p.trip={to,t:72};s.travel=0;s.speed=0
  return true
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
  if(!--p.trip.t){
    const to=p.trip.to
    p.trip=null
    if(to==='office')enterSet(s,'press')
    else if(late(p)){s.toast='Rent due · Renew to ride';s.ttl=50}
    else if(to==='home')enterSet(s,'home')
    else if(!outside(s,h.stop,clear)){s.toast='Curb occupied. Try again.';s.ttl=40}
  }
  return true
}
export function setAction(s){
  if(s.print?.trip)return 'In the cab'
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
