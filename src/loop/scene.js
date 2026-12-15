import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {box,drum,shadow,sedan} from '../actors.js'
import {fixtures,group} from '../hat/scenery.js'
import {east,south} from './measurements.js'
import {elevated,extensions,places,avenues,streets,stops,stream,close} from './grid.js'
import {cars} from './motion.js'
import {fleet} from './motor.js'
import {tramBytes} from './asset.js'

let master
export async function loadStreetcar(){
  master=(await new GLTFLoader().parseAsync(await tramBytes(),'')).scene
  return master
}
function madison(scene,sign,moving){
  const car=master.clone(true),doors=[],axles=[]
  car.rotation.y=-Math.PI/2
  moving.add(car)
  for(const a of [-1,1]){
    const d=car.getObjectByName('Door_-1_1_'+a)
    doors.push({d,start:d.position.z,a})
    for(const b of [-1,1])axles.push(car.getObjectByName('Axle_'+a+'_'+b))
  }
  shadow(car,0,.016,0,4.6,19)
  const poles=[-1,1].map(a=>car.getObjectByName('Pole_'+a))
  fixtures(scene,g=>{
    for(const a of [-1,1]){
      box(g,21,-100,.013,36+a*.75,188,.022,.18)
      box(g,183,-100,.032,36+a*.75,188,.019,.09)
    }
    box(g,26,-100,5.641,36,188,.029,.029)
    for(let i=0;i<5;i++){
      const x=east[i]+8.3
      for(const a of [-1,1]){
        drum(g,57,x,3.12,36+4.88*a,.081,6.24)
        drum(g,38,x,.51,36+4.88*a,.15,1)
      }
      box(g,36,x,5.94,36,.036,.036,9.84)
      drum(g,29,x,5.79,36,.051,.31)
    }
    for(const p of stops){
      box(g,137,p.x,.056,31.78,5.8,.119,3.39)
      box(g,225,p.x,.118,33.4,5.8,.016,.137)
      for(let j=-6;j<=6;j++)box(g,68,p.x+j*.442,.12,33.1,.22,.013,.38)
      const x=p.x-2.3
      drum(g,31,x,1.58,32.3,.065,3.16)
      drum(g,39,x,.38,32.3,.148,.74)
      drum(g,218,x,3.27,32.3,.15,.23)
    }
  })
  for(const p of stops){
    for(const side of [-1,1])sign(scene,'28  •  '+p.name.toUpperCase(),p.x-2.29,2.74,32.3+.03*side,
      side<0?Math.PI:0,2.29,.61,true,T.FrontSide)
    sign(scene,'MADISON   /   '+p.name.toUpperCase(),p.center,3.28,41.58,Math.PI,7.7,.93)
  }
  return s=>{
    const t=s.loop.tram
    car.visible=close(s,t,135)
    car.position.set(t.x,.04,t.z)
    for(const {d,start,a} of doors)d.position.z=start-a*t.door*.59
    for(const axle of axles)axle.rotation.x=-t.roll/.354
    poles[0].visible=t.dir<0;poles[1].visible=t.dir>0
  }
}
function railway(scene,sign,moving){
  const n=Math.ceil(elevated.length/1.31),pitch=elevated.length/n
  // All beams use the same chainage as the trucks. Leave intersections clear.
  fixtures(scene,g=>{
    for(let i=0;i<n;i++){
      const a=elevated.at(i*pitch),b=group(g,a.x,0,a.z)
      b.rotation.y=-a.yaw
      box(b,65,0,7.54,0,7.74,.19,.42)
      for(const d of [-1,1]){
        const l=pitch*(a.curve?1.36:1)+.014
        box(b,46,3.63*d,7.11,0,.25,.89,l)
        box(b,80,3.63*d,6.71,0,.43,.09,l)
        box(b,109,.84*d,7.75,0,.13,.23,a.curve?l:pitch+.01)
      }
      if(a.curve||i%9||east.some(x=>Math.abs(x-a.x)<7&&Math.abs(x-a.x)>.05)||
        south.some(z=>Math.abs(z-a.z)<7&&Math.abs(z-a.z)>.05))continue
      box(b,49,0,6.96,0,8.26,.48,.65)
      for(const d of [-1,1]){
        box(b,51,3.65*d,3.46,0,.26,6.92,.34)
        box(b,49,2.95*d,6.22,0,.26,2.32,.31).rotation.z=d*.78
        for(const h of [.45,5.39,6.63])box(b,71,3.65*d,h,0,.44,.28,.53)
      }
    }
    for(const x of [36,east[1]])for(const d of [-1,1]){
      box(g,76,x+3.25*d,7.98,140,2.38,.36,28)
      box(g,39,x+3.25*d,11.61,140,3.18,.2,28.7)
      for(let z=128;z<155;z+=4)box(g,63,x+4.14*d,9.67,z,.19,3.65,.19)
    }
  })
  for(const x of [36,east[1]])for(const d of [-1,1])
    sign(scene,x===36?'WABASH':'QUINCY',x,7.21,140+14.05*d,d<0?Math.PI:0,7,1.14,true,T.FrontSide)
  const train=Array.from({length:3},()=>{
    const coach=group(moving)
    fixtures(coach,g=>{
      box(g,53,0,1.84,0,3.57,2.84,9.26)
      box(g,34,0,3.36,0,3.76,.31,9.63)
      box(g,61,0,3.64,0,2.21,.32,8.64)
      for(const d of [-1,1]){
        box(g,95,0,2.19,d*4.64,2.85,1.08,.08)
        box(g,33,0,.34,d*3.25,2.25,.52,1.46)
        box(g,184,d*1.79,1.37,0,.049,.16,9.25)
        for(let j=-4;j<=4;j++)box(g,211,1.8*d,2.19,j,.06,1.21,.78)
      }
    })
    return coach
  })
  return frame=>train.forEach((car,i)=>{
    const p=elevated.at(frame*.49-i*10.16)
    car.position.set(p.x,7.89,p.z);car.rotation.y=-p.yaw
  })
}
const shops=['PRINTING','PAWNBROKER','LOANS','TICKETS','GROCERY','OPTICIAN','CAFE','CLOTHIERS','BILLIARDS']
function storefronts(scene,sign,b){
  const block=group(scene,b.x,0,b.z)
  fixtures(block,g=>{
    if((b.i+b.j)%2){
      for(const a of [-1,1])for(const d of [-1,1])box(g,47,5+a,b.h+1.25,6+d,.17,2.5,.17)
      drum(g,98,5,b.h+4.2,6,1.97,3.68)
      for(const y of [2.4,3.56,4.72,5.88,6.04])drum(g,55,5,b.h+y,6,2.09,.17)
    }
    for(let i=0;i<4;i++){
      const w=i%2?b.d:b.w,z=(i%2?b.w:b.d)*.5
      const wall=group(g);wall.rotation.y=i*Math.PI/2
      box(wall,93,0,3.52,z,w,.88,.32)
      box(wall,169,0,4.11,z,w+.52,.21,.63)
      box(wall,131,0,b.h-.28,z,w+.64,.49,.62)
      const n=Math.floor(w/4),span=w/n
      for(let j=0;j<n;j++){
        const x=(j+.5)*span-w*.5
        box(wall,118,x-span*.5+.18,1.6,z,.36,3.22,.32)
        box(wall,(b.i+j+i)%3===0?194:69,x+.15,1.73,z+.018,span-.54,2.53,.055)
        box(wall,26,x+.15,2.47,z+.068,span-.49,.12,.08)
        for(const d of [-1,1])box(wall,37,x+.14+d*.59,1.77,z+.068,.072,2.54,.081)
        if((b.i+i+b.j)%3===1){
          box(wall,31,x,2.94,z+.54,span,.15,1.12).rotation.x=.24
          for(let k=0;k<5;k++)box(wall,188,x-span*.42+k*span/5,2.8,z+1.1,span*.09,.24,.08)
        }
      }
      const x=w*.5+.65
      drum(wall,45,x,2.02,z+.8,.071,4.04)
      drum(wall,239,x,4.14,z+.8,.26,.51);drum(wall,31,x,4.46,z+.8,.31,.15)
    }
  })
  sign(block,shops[(b.i+3*b.j)%shops.length],0,3.58,b.d*.5+.19,0,8.39,.94,b.i%2===1)
  sign(block,avenues[b.i].toUpperCase()+'  /  '+streets[b.j].toUpperCase(),
    -b.w*.5+4.35,3.53,-b.d*.5-.18,Math.PI,7.4,.82,true)
  return block
}
export function retire(block){
  block.removeFromParent()
  block.traverse(o=>{
    if(!o.isMesh)return
    if(o.isInstancedMesh)o.dispose()
    else {o.geometry.dispose();o.material.map.dispose()}
    o.material.dispose()
  })
}
export function address(scene,sign,p){
  const east=['hotel','quincy','exchange'].includes(p.id),south=p.id==='flats'
  const door=group(scene,p.x,0,p.z)
  door.rotation.y=east?-Math.PI/2:south?Math.PI:0
  // Recess the jambs and lights into the wall, behind the walkable sidewalk.
  if(p.street)door.translateZ(p.id==='hotel'?-.38:-.24)
  fixtures(door,g=>{
    box(g,23,0,1.84,-1.15,3.6,3.62,.43)
    box(g,105,0,1.33,-.91,2.4,2.57,.08)
    for(const d of [-1,1]){
      box(g,64,d*.58,1.35,-.84,1.09,2.39,.09)
      box(g,176,d*.58,1.74,-.78,.94,1.28,.057)
      box(g,215,d*.16,1.03,-.73,.073,.43,.064)
      drum(g,253,d*1.48,1.88,-.84,.16,.87)
    }
    box(g,52,0,2.77,-.4,3.8,.18,1.77)
    for(let i=-6;i<=6;i++)box(g,228,i*.29,2.78,.5,.142,.12,.054)
  })
  sign(door,p.name.toUpperCase(),0,3.36,-.88,0,3.6,.79,true)
  if(p.street)sign(door,p.id==='hotel'?'HOTEL':'ROOMS',1.6,7.13,-.14,Math.PI/2,1.45,6.38,true)
}
// Sidewalks mark the last playable curb. The skyline beyond is scenery.
function edgeStreets(g){
  for(const x of east)for(let z=-72;z<208;z+=6){
    if(x< -72||z>76)box(g,137,x,.004,z,.082,.012,2.9)
  }
  for(const z of south)for(let x=-204;x<73;x+=6){
    if(z!==36&&(x< -76||z>72))box(g,137,x,.004,z,2.9,.012,.082)
  }
  for(const a of [-1,1]){
    for(const turn of [false,true]){
      if(!turn&&a<0)continue
      const strip=group(g,-66.145,0,67.845)
      if(turn)strip.rotation.y=Math.PI/2
      const length=turn?287:284
      const curb=(turn?138.145:139.845)+4.14
      box(strip,132,0,.034,a*(curb+3.5),length,.089,7)
      box(strip,202,0,.077,a*(curb+.08),length,.021,.16)
      for(const h of [.52,1.04])box(strip,57,0,h,a*(curb+1.97),length,.075,.075)
      for(let j=-71;j<=71;j++){
        const z=a*(curb+1.97)
        box(strip,43,2*j,.59,z,.105,1.08,.105)
        if(j%9)continue
        drum(strip,33,2*j,2.09,z,.08,4.18)
        drum(strip,58,2*j,.48,z,.19,.94)
        drum(strip,243,2*j,4.25,z,.24,.52)
        drum(strip,42,2*j,4.56,z,.34,.14)
      }
    }
  }
}
export function buildLoop(scene,{sign,skins,obstacles}){
  const resident=new Map(),moving=new T.Group()
  const tram=madison(scene,sign,moving),train=railway(scene,sign,moving)
  for(const b of extensions){
    const {x,z,w,d,h,i,j}=b
    box(scene,skins[(i+j)%4][h<24?0:h<38?1:2],x,(h+3.86)/2,z,w,h-3.86,d)
  }
  fixtures(scene,g=>{
    edgeStreets(g)
    for(const {x,z,w,d,h} of extensions){
      box(g,132,x,.025,z,w+3.7,.09,d+3.7)
      box(g,55,x,1.96,z,w,3.87,d)
      box(g,86,x,.22,z,w+.12,.36,d+.12)
      box(g,85,x,h,z,w,.1,d)
    }
  })
  for(const p of places)if(['hotel','flats','exchange','depot','quincy'].includes(p.id))address(scene,sign,p)
  // Capture the standing set before adding any of the moving vehicles.
  obstacles.add(scene)
  scene.add(moving)
  const personal=Object.fromEntries(Object.keys(fleet).map(key=>[key,sedan(scene,key)]))
  const traffic=cars.flatMap((_,i)=>[sedan(scene,i%2?'van':'boss'),sedan(scene,'coupe')])
  return (frame,s)=>{
    stream(s,resident,b=>{
      const block=storefronts(scene,sign,b)
      return {block,remove:obstacles.add(block)}
    },({block,remove})=>{remove();retire(block)})
    train(frame);tram(s)
    function move(car,p){
      car.visible=!!p&&close(s,p,78)
      if(car.visible){car.position.set(p.x,p.y||0,p.z);car.rotation.y=-p.yaw}
    }
    const g=s.loop.garage
    for(const [key,car] of Object.entries(personal))move(car,g.selected===key?s.car:g.parked[key])
    s.loop.traffic.forEach((v,i)=>move(traffic[i],cars[v.path].at(v.m)))
  }
}
