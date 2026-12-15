import {restoreStairs} from './routes.js'
import {validStory} from '../river/story.js'
import {validDistrict} from '../river/validation.js'
import {site} from '../river/district.js'
import {migrateTrip} from '../print/homes.js'
import {reconciled} from '../print/audit.js'
import {streetState} from '../loop/book.js'
import {fleet,onTrack} from '../loop/motor.js'
import {cars,tramClear} from '../loop/motion.js'
import {stops,placeById} from '../loop/grid.js'
// A single whole-take bookmark in this tab. Never merge old stock with live receipts.
const slot='talkie/reel1/mark/2'
let memory=''
export function capture(s){
  if(!['pause','play'].includes(s.mode))throw Error('Mark a running take')
  return JSON.stringify({version:5,take:{...s,mode:'play',events:[],sound:[]}})
}
export function restore(raw){
  try{
    const {version,take:s}=JSON.parse(raw)
    if(version===2&&!s.loop){
      s.loop=streetState()
      // In Reel I a parked sedan could occupy the new permanent right of way.
      if(!s.driving&&onTrack(s.car))s.car={x:-2.8,z:38,yaw:0}
      if(!s.room&&!tramClear(s,s.loop.tram,2.45)){
        Object.assign(s.loop.tram,{at:3,dir:-1,x:stops[3].center})
      }
    }
    if(version===2||version===3)s.print=null
    if(![2,3,4,5].includes(version)||s.mode!=='play'||![s.x,s.y,s.z,s.yaw,s.frame].every(Number.isFinite)||
       ![s.stock,s.cash,s.pts].every(v=>Number.isSafeInteger(v)&&v>=0)||s.stock>3||
       ![null,'hat','motor','finch','velvet','home','press','link','river'].includes(s.room)||!Array.isArray(s.high.lift.line)||
       ![0,1,2,3].includes(s.high.floor)||s.rivals.length!==4||s.orders.length!==2)return
    if(!s.free&&s.stock+Number(!!s.crew)+s.orders.filter(Boolean).length!==3)return
    if(s.climb){
      const {i,t,frames,up,south}=s.climb
      if(!Number.isInteger(i)||i<0||i>=16||i===10&&south||typeof up!=='boolean'||
        !Number.isInteger(t)||!Number.isInteger(frames)||t<0||t>=frames||s.room||s.driving)return
    }
    const g=s.loop.garage,owned=Object.keys(g.titles),keys=['boss',...owned]
    if(owned.includes('boss')||!keys.includes(g.selected)||keys.some(k=>!Object.hasOwn(fleet,k)))return
    if(Object.keys(g.parked).length!==owned.length||!Array.isArray(g.sales)||!Number.isInteger(g.seq))return
    if(!keys.every(k=>{
      const car=k===g.selected?s.car:g.parked[k]
      return car&&[car.x,car.z,car.yaw].every(Number.isFinite)
    }))return
    const {traffic,tram:t,ride:r,job,pin,serial}=s.loop
    if(g.seq<0||!Number.isSafeInteger(serial)||serial<0||pin&&pin!=='car'&&!placeById(pin)&&!site(pin))return
    if(!owned.every(k=>Number.isSafeInteger(g.titles[k].id)&&g.titles[k].id>0&&g.titles[k].id<=g.seq&&
       [fleet[k].cost,fleet[k].cost-2].includes(g.titles[k].paid)))return
    if(!['','fee','favor'].includes(job.deal)||!['','union','paper'].includes(job.end)||job.end&&!job.deal)return
    if(!Array.isArray(traffic)||traffic.length!==cars.length*2||
       traffic.some((c,i)=>c.path!==Math.floor(i/2)||![c.m,c.speed].every(Number.isFinite)))return
    if(!Number.isInteger(t.at)||!stops[t.at]||![-1,1].includes(t.dir)||!stops[t.at+t.dir]||
       ![t.t,t.n,t.hold].every(v=>Number.isSafeInteger(v)&&v>=0)||t.t>=(t.n||80)||
       ![t.x,t.roll,t.door].every(Number.isFinite)||t.z!==36)return
    if(r&&(!['enter','exit','ride','wait'].includes(r.phase)||s.driving||s.room||
       ![r.from,r.to].every(i=>Number.isInteger(i)&&stops[i])||!Number.isInteger(r.tick)))return
    if(version===4&&!migrateTrip(s))return
    if(!restoreStairs(s,version)||!reconciled(s)||!validDistrict(s)||!validStory(s))return
    return s
  }catch{return undefined}
}
export function mark(s){
  memory=capture(s)
  try{sessionStorage.setItem(slot,memory);return 'Checkpoint saved in this tab.'}
  catch{return 'Checkpoint held until reload.'}
}
export function readMark(){
  try{return restore(memory||sessionStorage.getItem(slot))}
  catch{return restore(memory)}
}
