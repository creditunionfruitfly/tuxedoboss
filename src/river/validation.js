import {interior,transit,inDistrict,shopFloor} from './rooms.js'
import {site,businesses,connections,lower,roadHeight,bankClear,onRamp} from './district.js'
import {parked} from '../loop/motion.js'

export function validDistrict(s){
  if(!!s.link!==transit(s)||!!s.shopId!==interior(s))return false
  if(inDistrict(s)&&(s.driving||s.climb||s.roof!==null||s.print?.trip||s.high.stairs||s.high.lift.waiting))return false
  if(interior(s)&&(!site(s.shopId)?.inside||!shopFloor(s.x,s.z)||s.y!==0))return false
  if(s.link){
    const {id,at,t,wait,from}=s.link
    if(s.link.dir!==undefined&&![1,-1].includes(s.link.dir)||!connections.some(p=>p.id===id&&p.x===at)||![0,lower].includes(from)||
      !Number.isInteger(t)||t<0||t>96||!Number.isInteger(wait)||wait<0||wait>33||
      wait&&(id!=='lift'||t!==(from===0?96:0))||
      Math.abs(s.y-lower*(1-t/96))>1e-6)return false
  }
  for(const p of [...parked(s),...(!s.room&&!s.climb&&s.roof===null?[s]:[])]){
    if(p.z>=-78)continue
    if(p.x< -210.29||p.x>78)return false
    const y=p.y??0
    if(!Number.isFinite(y)||!bankClear(p.x,p.z,.01,y)||Math.abs(roadHeight(p.x,p.z,y)-y)>.001)return false
  }
  if(s.gradeFrom!==undefined&&(!onRamp(s.x,s.z)||![0,lower].includes(s.gradeFrom)))return false
  if(s.jobs!==undefined&&(!s.jobs||typeof s.jobs!=='object'||Array.isArray(s.jobs)))return false
  const paid=s.print?.book.filter(e=>e.kind==='errand')||[]
  if(paid.length!==Object.keys(s.jobs||{}).length)return false
  return Object.entries(s.jobs||{}).every(([id,t])=>site(id)?.i>=8&&t<=s.frame&&
    paid.some(e=>businesses[e.id]?.id===id&&e.at===t&&e.cents===100))
}
