import {post} from '../print/dispatch.js'
import {bankStreets,lower,roadHeight,onRamp,access} from '../river/district.js'
import {east,south} from './measurements.js'
import {nearest,close,streetMemory,places} from './grid.js'
import {parked,trafficClear} from './motion.js'

export const fleet={
  boss:{name:'Boss’s sedan',speed:18,turn:.086,accel:1.18},
  coupe:{name:'Club coupé',cost:4,speed:23,turn:.094,accel:1.42},
  van:{name:'Panel van',cost:6,speed:15,turn:.072,accel:.91},
  racer:{name:'Lake roadster',cost:7,speed:26,turn:.103,accel:1.55}
}
export function newGarage(){
  return {selected:'boss',parked:{},titles:{},seq:0,sales:[]}
}
export function cost(s,key){
  return fleet[key].cost-(s.loop.job.deal==='favor'&&s.loop.job.end?2:0)
}
export function credit(g,key){
  return Math.max(0,(g.titles[key]?.paid||0)-1)
}
export function onTrack(p){
  return p.x> -193&&p.x< -7&&Math.abs(p.z-36)<3.94
}
export function curb(s,clear){
  const ref=streetMemory(s)
  const axes=ref.z< -78?bankStreets:south
  const x=east[nearest(east,ref.x)],z=axes[nearest(axes,ref.z)]
  const horizontal=Math.abs(ref.z-z)<=Math.abs(ref.x-x)
  for(const along of [horizontal,!horizontal]){
    for(const step of [0,5,-5,10,-10,15,-15,20,-20]){
      const nearSide=along?ref.z<z:ref.x<x
      for(const sign of nearSide?[-1,1]:[1,-1]){
        const p=along?{x:ref.x+step,z:z+3.28*sign,yaw:sign*Math.PI/2}:
          {x:x+3.28*sign,z:ref.z+step,yaw:sign<0?Math.PI:0}
        if(p.z< -78){
          if(onRamp(p.x,p.z)||access.some(a=>close(a,p,3.16)))continue
          p.y=roadHeight(p.x,p.z,ref.y)
          if(p.y===lower&&ref.y!==lower)continue
        }
        if(onTrack(p)||close(ref,p,3.04)||!clear(p.x,p.z,2.19,p.y)||!trafficClear(s,p.x,p.z,2.05))continue
        if(parked(s).some(car=>close(car,p,5.16))||places.some(a=>close(a,p,3.2)))continue
        return p
      }
    }
  }
}
export function select(s,key){
  const g=s.loop.garage
  if(key===g.selected)return true
  if(!Object.hasOwn(g.parked,key))return false
  g.parked[g.selected]=s.car
  s.car=g.parked[key]
  delete g.parked[key]
  g.selected=key
  return true
}
export function closest(s){
  const g=s.loop.garage
  return Object.entries({...g.parked,[g.selected]:s.car})
    .filter(([,p])=>close(s,p,4.4)&&Math.abs((s.y||0)-(p.y||0))<1.6)
    .sort((a,b)=>Math.hypot(s.x-a[1].x,s.z-a[1].z)-Math.hypot(s.x-b[1].x,s.z-b[1].z))[0]?.[0]
}
// Quotes carry the ledger version. Replaying an old click cannot settle twice.
export function settle(s,command,key,seq,clear){
  const g=s.loop.garage,old=g.selected
  if(s.print?.trip||s.driving||s.loop.ride||s.climb||s.roof!==null||seq!==g.seq||!Object.hasOwn(fleet,key))return false
  const buying=command==='buy'||command==='trade',sale=command==='sell'
  if(!buying&&!sale&&command!=='select'&&command!=='recall')return false
  if(buying&&(key==='boss'||g.titles[key]))return false
  if((sale||command==='trade')&&(!g.titles[old]||sale&&old!==key))return false
  if(!buying&&key!=='boss'&&!g.titles[key])return false
  const paid=buying?cost(s,key):0
  const allowance=sale||command==='trade'?credit(g,old):0
  if(s.cash+allowance<paid)return false
  const spot=buying||command==='recall'?curb(s,clear):null
  if((buying||command==='recall')&&!spot)return false
  if(buying){
    g.titles[key]={id:g.seq+1,paid}
    g.parked[key]=spot
  }
  if(!select(s,sale?'boss':key))return false
  if(sale||command==='trade'){
    delete g.titles[old]
    delete g.parked[old]
  }
  if(command==='recall')s.car=spot
  if(buying||sale)post(s,allowance-paid,'motor',g.seq+1)
  g.seq++
  if(buying||sale)g.sales.push({id:g.seq,command,key,old,paid,allowance,balance:s.cash})
  s.loop.pin=sale?'':'car'
  s.toast=(sale?'Sold · ':command==='recall'?'Delivered · ':'Keys · ')+fleet[key].name
  s.ttl=52
  return true
}
