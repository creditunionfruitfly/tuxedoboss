// Fictional compression north of the original Lake Street line. See SOURCES.md.
// Streets run through both banks. Only the four named spans cross open water.
import {east} from '../loop/measurements.js'
export const bridges=[east[0],east[1],0,72], ramps=[east[2],36]
export const bankStreets=[-234,-198,-162,-108],barrier=-26,lower=-5.4
export const names=['Grand','Illinois','Kinzie','Wacker']
export const bankBlocks=[]
for(const [j,z] of [[0,-216],[1,-180],[2,-90]]){
  for(let i=0;i<7;i++){
    const x=(east[i]+east[i+1])/2,w=east[i+1]-east[i]-12
    bankBlocks.push({id:'r'+i+j,i,j,x,z,w,d:24,h:[12,21,16,27,18,31,23][(i+2*j)%7]+(j===2?9:0)})
  }
}
// Front doors always face a horizontal street. Each interior also opens
// on the opposite street, or the loading bay alongside the freight drive.
const premises=[
  ['pike','Pike’s Ticket Office',16,-103.4,'tickets'],
  ['wharf','Kinzie Wharf',13,-166.6,'freight'],
  ['payroll','Pay Window',-15,-103.4,'bank'],
  ['pip','Parade Stand',-9,-112,'street'],
  ['pressman','Rotary Press',-52,-103.4,'press'],
  ['lot','Vacant Lot',-18,-166.6,'lot'],
  ['theatre','Moonlight Theatre',-54,-166.6,'stage'],
  ['beds','Calico House',-54,-193.4,'hotel'],
  ['fish','Ice & Fish',-95,-103.4,'fish'],
  ['wax','Wax Records',-128,-103.4,'records'],
  ['coffee','Night Lunch',-182,-103.4,'cafe'],
  ['steam','Steam Laundry',-181,-166.6,'laundry'],
  ['clock','Clock Hospital',-139,-166.6,'clock'],
  ['hats','Hat Renovatory',-94,-166.6,'hats'],
  ['tea','Jade Tea Room',54,-166.6,'tea'],
  ['studio','Flash Portraits',17,-202.6,'photo'],
  ['bell','Bell Foundry',-95,-229.4,'bells'],
  ['tailor','The Long Sleeve',-18,-229.4,'tailor'],
  ['bake','Crescent Bakery',-182,-229.4,'bakery'],
  ['brass','Brass Repairs',46,-103.4,'brass'],
  ['rope','Knot & Sons',-139,-202.6,'rope'],
  ['coal','Cinder Wharf',-185,-103.4,'coal']
]
export const businesses=premises.map(([id,name,x,z,kind],i)=>{
  const y=['payroll','pressman','coal'].includes(id)?lower:0
  const block=bankBlocks.find(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<14)
  return {id,name,x,z,y,kind,i,block,face:block&&z<block.z?-1:1,inside:!['lot','street'].includes(kind)}
})
export const site=id=>businesses.find(p=>p.id===id)
export const yards=businesses.filter(p=>p.inside).map(p=>{
  const {block:b}=p
  // Offset neighboring rear doors, including shared theatre and boarding house.
  const x=b.x+(p.id==='theatre'?-7:p.id==='beds'?7:p.id==='payroll'?-6:p.id==='pressman'?-3:p.y?5:-5)
  return {...p,x,z:p.y?p.z:b.z-p.face*13.4,face:p.y?p.face:-p.face,rear:true}
})
export const connections=[-145,-44,-5,53].flatMap(x=>[
  {id:'stairs',name:'Service stairs',x,z:-103.45},
  {id:'lift',name:'Freight lift',x:x+(x===-44?-17:x===-5?13:8),z:-103.45}
])
export const access=[...businesses,...yards,...connections]
export const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const onRamp=(x,z)=>z> -102&&z< -78&&ramps.some(l=>Math.abs(l-x)<=6)
export function roadHeight(x,z,y=0){
  if(z>=-78||z< -114)return 0
  if(onRamp(x,z))return lower*(-78-z)/24
  return z<=-102&&y<lower/2?lower:0
}
export function bankClear(x,z,r,y=0,closed=false){
  if(z>=-78+r)return true
  if(y>=lower/2&&z<=-102&&z> -102-r&&ramps.some(a=>Math.abs(a-x)<6+r))return false
  if(z< -240+r||y<lower/2&&z< -113.6+r)return false
  if(z< -114+r&&z> -156-r){
    if(y<lower/2||!bridges.some(b=>Math.abs(x-b)<=5.55-r))return false
  }
  if(y<lower/2&&z<=-102+r+.55&&z> -102-r-.55&&!ramps.some(a=>Math.abs(a-x)<=6-r))return false
  if(y>=lower/2&&closed&&Math.abs(x-barrier)<r+.85&&Math.abs(z+108)<6+r)return false

  return !bankBlocks.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<12+r)
}
export function streetAddress(p,avenues){
  const nearest=(axis,n)=>axis.reduce((i,v,j)=>Math.abs(v-n)<Math.abs(axis[i]-n)?j:i,0)
  const a=avenues[nearest(east,p.x)]
  if(p.z< -114&&p.z> -156)return a+' Bridge'
  if(onRamp(p.x,p.z))return a+' ramp'
  const street=names[nearest(bankStreets,p.z)]
  return street==='Wacker'?(p.y<lower/2?'Lower':'Upper')+' Wacker · '+a:a+' & '+street
}
