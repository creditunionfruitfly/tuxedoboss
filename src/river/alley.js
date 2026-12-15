// Second street outlets for ground-floor sets. Exit-only doors keep the
// original front-door state, reservations and tenant checks at one address.
import {leave} from '../velvet/state.js'

export const outlets={
  velvet:{x:31.2,z:-22,yaw:Math.PI/2},
  press:{x:-24,z:31.3,yaw:Math.PI},
  motor:{x:-31.2,z:-21,yaw:-Math.PI/2},
  finch:{x:-31.2,z:21,yaw:-Math.PI/2},
  hotel:{x:-164.6,z:58,yaw:Math.PI/2},
  flats:{x:-31.2,z:138,yaw:-Math.PI/2}
}
export function alley(s){
  const key=s.room==='home'?s.print?.lease?.id:s.room
  if(!Object.hasOwn(outlets,key)||s.x<3.66||s.z<3.09||s.act&&s.act.kind!=='bypass')return
  return outlets[key]
}
export function leaveAlley(s,safe){
  const p=alley(s)
  if(!p)return false
  for(const d of [0,1,2,3])for(const side of [0,1,-1,2,-2,3,-3,4,-4,5,-5]){
    const yaw=p.yaw,c=Math.cos(yaw),b=Math.sin(yaw)
    const x=p.x+b*d+c*side,z=p.z-c*d+b*side
    if(!safe(x,z))continue
    if(s.room==='velvet')leave(s,{x,z,yaw})
    else Object.assign(s,{room:null,x,z,yaw,y:0,speed:0,dodge:0,stun:0,travel:0,walk:0})
    s.cut=s.frame;s.performance=null;s.ttl=0;s.sound.push('click')
    return true
  }
  s.toast='Service lane full · Try the front door';s.ttl=72
  return true
}
