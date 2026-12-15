import {bankClear,streetAddress,site} from '../river/district.js'
import {east,south} from './measurements.js'

export const avenues=['Franklin','Wells','LaSalle','Clark','Dearborn','State','Wabash','Michigan']
export const streets=['Lake','Randolph','Washington','Madison','Monroe','Adams','Jackson','Van Buren']
export const bounds={left:east[0]-6,right:east.at(-1)+6,top:south[0]-6,bottom:south.at(-1)+6}
export const districts=['Market','Exchange','Printers Row','The Strand']
export function district({x,z}){
  return z>72?(x< -72?2:3):x< -72?0:1
}
export function nearest(axis,n){
  return axis.reduce((best,x,i)=>Math.abs(x-n)<Math.abs(axis[best]-n)?i:best,0)
}
export function streetName(p){
  const {x,z}=p
  if(z< -78)return streetAddress(p,avenues)
  const stop=stops.find(p=>close(p,{x,z},4.4))
  if(stop)return stop.name+' & Madison'
  return avenues[nearest(east,x)]+' & '+streets[nearest(south,z)]
}
// The original sixteen indexed roofs stay in Reel I. Street additions have
// variable footprints and independent block IDs, with street-level access.
export const extensions=[]
for(let j=0;j<7;j++)for(let i=0;i<7;i++){
  if(i>=3&&j<4)continue
  const x=(east[i]+east[i+1])/2,z=(south[j]+south[j+1])/2
  const w=east[i+1]-east[i]-12,d=south[j+1]-south[j]-12
  extensions.push({id:i+'-'+j,x,z,w,d,h:13+((i*17+j*11)%29),district:district({x,z}),i,j})
}
export function withinStreets(x,z,r,y=0,parade=false){
  return x>=bounds.left+r&&x<=bounds.right-r&&bankClear(x,z,r,y,parade)&&z<=bounds.bottom-r&&
    !extensions.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)
}
// Enter and retire rings are separated to prevent churn at a district boundary.
// Only scenery streams. Collision, titles and simulation routes remain resident.
export function stream(center,resident,attach,detach){
  for(const b of extensions){
    const d=Math.hypot(b.x-center.x,b.z-center.z)
    if(d<88&&!resident.has(b.id))resident.set(b.id,attach(b))
    if(d>110&&resident.has(b.id)){
      detach(resident.get(b.id),b)
      resident.delete(b.id)
    }
  }
}
export function streetMemory(s){
  if(s.room==='river')return site(s.shopId)
  if(s.room==='press')return {x:-4,z:3}
  if(s.room==='home')return placeById(s.print.lease.id)
  if(s.room==='hat')return {x:12,z:4.7}
  if(s.room==='motor')return {x:-12,z:-4.7}
  if(s.room==='finch')return placeById('finch')
  if(s.room==='velvet')return {x:3.3,z:-29.5}
  return s
}

export const stops=[
  ['State',4],['Clark',2],['LaSalle',1],['Franklin',0]
].map(([name,i],id)=>{
  const center=(east[i]+east[i+1])/2
  return {id:'m'+id,name,center,x:center+5.79,z:32.13}
})
export const leads=[
  {id:'hotel',name:'The Clarion',x:east[0]+4.55,z:56.5,street:'Franklin'},
  {id:'flats',name:'Arcade Flats',x:-14,z:south[5]+4.7,street:'Adams'}
]
export const places=[...stops,...leads,
  {id:'exchange',name:'Exchange',x:east[2]+4.5,z:-19},
  {id:'quincy',name:'Quincy',x:east[1]+4.65,z:(south[5]+south[6])/2},
  {id:'depot',name:'Van Buren',x:-47,z:south[7]-4.55},
  {id:'garage',name:'Motor Works',x:-12,z:-4.7},
  {id:'hat',name:'High Hat lobby',x:12,z:4.7},
  {id:'finch',name:'Finch Rooms',x:-4.65,z:13}
]
export const placeById=id=>places.find(p=>p.id===id)
export const close=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<r
export const spot=s=>!s.room&&!s.climb&&s.roof===null&&!s.driving&&places.find(p=>close(p,s,2.35)&&!['garage','hat','finch'].includes(p.id))

// Quarter arcs and true straightaways shared by rails, trains and motor traffic.
export function oval(left,top,right,bottom,r){
  const w=right-left-2*r,h=bottom-top-2*r,arc=r*Math.PI/2
  const lengths=[w,arc,h,arc,w,arc,h,arc]
  const length=lengths.reduce((a,b)=>a+b,0)
  const corners=[[right-r,top+r],[right-r,bottom-r],[left+r,bottom-r],[left+r,top+r]]
  function at(m){
    let d=((m%length)+length)%length,i=0
    while(i<7&&d>=lengths[i])d-=lengths[i++]
    if(i%2){
      const [x,z]=corners[(i-1)/2],t=(i-3)*Math.PI/4+d/r
      return {x:x+r*Math.cos(t),z:z+r*Math.sin(t),yaw:t+Math.PI,curve:true}
    }
    return {x:[left+r+d,right,right-r-d,left][i/2],z:[top,top+r+d,bottom,bottom-r-d][i/2],yaw:Math.PI/2+i*Math.PI/4}
  }
  return {length,at}
}
export const elevated=oval(east[1],south[0],east[6],south[7],11)
