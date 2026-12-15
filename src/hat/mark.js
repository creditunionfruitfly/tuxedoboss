// A single whole-take bookmark in this tab. Never merge old stock with live receipts.
const slot='talkie/reel1/mark/2'
let memory=''
export function capture(s){
  if(!['pause','play'].includes(s.mode))throw Error('Mark a running take')
  return JSON.stringify({version:2,take:{...s,mode:'play',events:[],sound:[]}})
}
export function restore(raw){
  try{
    const {version,take:s}=JSON.parse(raw)
    if(version!==2||s.mode!=='play'||![s.x,s.y,s.z,s.yaw,s.frame].every(Number.isFinite)||
       ![s.stock,s.cash,s.pts].every(v=>Number.isSafeInteger(v)&&v>=0)||s.stock>3||
       ![null,'hat','motor','finch','velvet'].includes(s.room)||!Array.isArray(s.high.lift.line)||
       ![0,1,2,3].includes(s.high.floor)||s.rivals.length!==4||s.orders.length!==2)return
    if(!s.free&&s.stock+Number(!!s.crew)+s.orders.filter(Boolean).length!==3)return
    if(s.climb&&(!s.climb.frames||!(s.climb.t>=0&&s.climb.t<s.climb.frames)))return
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
