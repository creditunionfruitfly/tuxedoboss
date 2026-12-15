// Fictional streets beyond the playable city. Only the four named bridges
// are playable. Navigation stays in grid.js and district.js.
import * as T from 'three'
import {box,drum,paint,shadow} from '../actors.js'
import {fixtures,group} from '../hat/scenery.js'
import {bounds} from '../loop/grid.js'
import {bankStreets,lower} from './district.js'

const {left,right,bottom}=bounds,north=bankStreets[0]-6,mid=(left+right)/2
// Carry the ground and water past the lens' 300 m far plane.
export const reach=1100
const canopy=new T.DodecahedronGeometry(1)
function leaves(g,x,y,z,w,h,d,tone,angle){
  const crown=new T.Mesh(canopy,paint(tone))
  crown.position.set(x,y,z);crown.scale.set(w,h,d)
  crown.rotation.set(angle*.6,angle,angle*.3)
  g.add(crown)
}
function elm(parent,shade,x,z,random){
  const g=group(parent,x,.23,z),size=.72+random()*.57
  g.scale.setScalar(size);g.rotation.y=random()*6.28
  shadow(shade,x,.303,z,6*size,4.9*size)
  const tone=62+Math.floor(random()*44)
  drum(g,49,0,1.84,0,.18,3.8)
  for(let k=0;k<5;k++){
    const limb=group(g)
    limb.rotation.y=1.257*k
    const h=4.25+random()*1.4
    drum(limb,52,.85,h-1.18,0,.089,3).rotation.z=-.73
    leaves(limb,1.53,h,0,1.84,1.69,1.51,tone+6*k,random()*5)
    leaves(limb,2.62,h+.28,.34,.89,1.02,1.13,tone+10+k*5,random()*5)
  }
  leaves(g,0,6.3,0,2.27,1.97,2.24,tone+39,random()*5)
}
function lamp(g,x){
  box(g,82,x,.32,.34,.57,.58,.57)
  drum(g,45,x,2.17,.34,.083,3.4)
  for(const y of [.66,3.71])drum(g,78,x,y,.34,.18,.18)
  drum(g,36,x,3.87,.34,.32,.14)
  drum(g,241,x,4.28,.34,.27,.71)
  for(const d of [-1,1])box(g,45,x+.23*d,4.29,.21,.047,.74,.06)
  drum(g,43,x,4.69,.34,.4,.13)
  drum(g,65,x,4.87,.34,.15,.23)
}
function bench(g,x){
  for(const d of [-1,1]){
    box(g,47,x+.91*d,.36,2.47,.12,.57,.56)
    box(g,44,x+.91*d,.88,2.77,.088,.91,.11)
  }
  box(g,109,x,.65,2.47,2.44,.12,.68)
  for(let j=0;j<3;j++)box(g,126,x,.87+j*.2,2.7,2.44,.153,.07)
}
// Local x follows the railing, positive z faces away from the street.
function walk(g,shade,posts,length,random,corner=0,yard=false){
  // Run the transverse paving right through each corner. Trim the two
  // avenue sidewalks to meet it so their top faces never compete for depth.
  const w=corner?length-1.86:length+10.28
  box(g,132,-corner*.93,.033,1.64,w,.09,7)
  box(g,204,-corner*.93,.078,-1.78,corner?w:length-3.72,.021,.16)
  for(const h of [.52,1.04])box(g,57,0,h,0,length,.075,.075)
  const bays=Math.ceil(length/18),pitch=length/bays
  for(let i=0;i<=bays*9;i++){
    const x=i*pitch/9-length/2
    if(corner||i>0&&i<bays*9)box(g,43,x,.59,0,.105,1.08,.105)
    if(i%9===4)lamp(posts,x)
    if(i%9===2)box(g,88,x,.078,1.71,.033,.004,6.79)
  }
  if(!corner)for(const d of [-1,1]){
    const x=d*(length/2+7.5)
    box(g,153,x,.1,8,9,.33,9)
    box(g,68,x,.25,8,8.45,.09,8.45)
    elm(g,shade,x,8,random)
  }
  for(let i=0;i<bays;i++){
    const x=(i+.5)*pitch-length/2
    if(yard&&i%3!==1){
      // Freight stacks behind the Franklin fence.
      for(let k=-2;k<=2;k++){
        const h=1.4+Math.floor(random()*3)*.72
        box(g,89+k*9,x+k*2.54,h/2,9,2.48,h,3.7)
        for(const d of [-1,1])box(g,51,x+k*2.54+d*.8,h/2,9,.12,h+.04,3.78)
      }
      continue
    }
    if(i%3!==1){
      bench(g,x+3.1)
      shadow(shade,x+3.1,.083,2.46,3.4,1.65)
    }
    box(g,166,x,.075,9.1,pitch-1.9,.32,10.7)
    box(g,74,x,.222,9.1,pitch-2.44,.086,10.21)
    elm(g,shade,x+random()*4-2,7.7,random)
    if(i%3!==0)elm(g,shade,x+5,11.45,random)
    for(let k=0;k<14;k++){
      const a=x+(k-6.5)*.84
      leaves(g,a,.52,5+random()*.5,.92,.57+random()*.54,.84,61+Math.floor(random()*40),random()*5)
      leaves(g,a,.74,4.64,.53,.43+random()*.37,.52,82+Math.floor(random()*42),random()*5)
    }
  }
}

function foundations(g){
  const margin=(reach-(right-left))/2
  // A solid north bank, and a south bank excavated beneath the upper drive.
  box(g,82,mid,-5.04,north-200,reach,10,400)
  box(g,82,mid,-5.31,(north-156)/2,reach,10,-156-north)
  box(g,74,mid,lower-2.19,-108,reach,3.94,12)
  box(g,87,mid,-5.04,bottom+200,reach,10,400)
  for(const side of [-1,1]){
    const x=(side<0?left:right)+side*margin/2
    box(g,94,x,-5.04,(bottom-102)/2,margin,10,bottom+102)
    box(g,95,x,-2.88,-102.12,margin,5.36,.31)
  }
  // Continuous stone courses under the railing and piers, including the
  // sections between bridge towers where there are no balusters.
  for(const side of [-1,1]){
    const z=-135+side*21,h=side<0?9.3:9.3+lower
    box(g,81,mid,h/2-9.3,z,reach,h,.38)
    box(g,132,mid,h-9.54,z,reach,.34,.56)
    box(g,46,mid,-8.24,z,reach,.48,.64)
  }
}
function freight(g,side){
  // The lower road ends at a pair of shuttered freight bays.
  box(g,45,0,lower+2.46,15,12,5,.8)
  for(const x of [-5.6,0,5.6]){
    box(g,107,x,lower+2.36,14.42,.69,4.81,1.36)
    box(g,156,x,lower+4.28,14.24,1.26,.5,1.94)
    box(g,69,x,lower+.41,14.24,1.06,.89,1.71)
  }
  for(const x of [-2.8,2.8]){
    for(let j=0;j<15;j++)box(g,78,x,lower+.13+j*.26,14.53,4.74,.213,.12)
    box(g,222,x,lower+4.21,14.25,2.18,.12,.48)
    for(const a of [-1,1]){
      drum(g,53,x+a*1.46,lower+.62,.4,.18,1.24)
      drum(g,200,x+a*1.46,lower+.96,.4,.19,.19)
    }
    box(g,84,x,lower+.59,.4,2.97,.154,.15)
  }
  for(let j=0;j<12;j++){
    box(g,113,side*5.86,lower+2.5,3.2+j*6,.85,5.1,.96)
    box(g,151,side*5.86,-.81,3.2+j*6,1.18,.53,1.56)
  }
}
function docks(g,x,side){
  // Moor outside the moving tug's fairway. Keep the view along the
  // channel open between a timber landing and the Wacker arcade.
  const pier=group(g,x+side*37,0,-156)
  box(pier,61,0,-.29,1.34,49,.56,3.22)
  for(let i=-6;i<=6;i++){
    const u=i*3.94
    box(pier,82,u,-4.26,2.41,.65,9.61,.76)
    box(pier,167,u,.59,2.41,.78,.19,.9)
    box(pier,106,u,-1.73,1.36,.36,.39,4.4).rotation.x=-.85
    if(i%3===0){
      drum(pier,49,u,2.36,1,.098,4.82)
      drum(pier,222,u,4.78,1,.32,.73)
      drum(pier,46,u,5.19,1,.49,.17)
    }
  }
  for(const h of [.39,1.12])box(pier,55,0,h,2.41,48,.105,.11)
  const lighter=group(pier,side*6,-8.52,7.3)
  box(lighter,42,0,.59,0,26,1.53,6.42)
  box(lighter,145,0,1.38,0,26.29,.18,6.6)
  for(let i=-4;i<=4;i++){
    const h=1.31+((i+5)%3)*.65
    box(lighter,106+i*8,i*2.63,1.46+h/2,0,2.54,h,4.96)
    for(const d of [-1,1])box(lighter,46,i*2.63+d*.81,1.46+h/2,0,.124,h+.05,5.02)
  }
  // A low second span breaks up the horizon under the nearer truss.
  box(g,65,x+side*132,-.46,-135,12,3.04,44)
  for(const d of [-1,1])box(g,91,x+side*132,-5,-135+d*10,10,9,2.27)
}
function viaduct(g,x){
  box(g,58,x,1.4,-135,9,1.33,44)
  for(const side of [-1,1]){
    box(g,84,x,-4,-135+18.9*side,11,10,4.6)
    const a=x+side*4.45
    box(g,52,a,7.5,-135,.48,.42,41)
    for(let i=0;i<=8;i++){
      box(g,53,a,4.7,-155+i*5,.39,5.55,.41)
      if(i<8)box(g,68,a,4.71,-152.5+i*5,.29,.34,7.48).rotation.x=i%2?.83:-.83
    }
  }
}
function skyline(g,city,skins,x,z,angle,length,random,industrial){
  const trim=group(g,x,0,z),walls=group(city,x,0,z)
  trim.rotation.y=walls.rotation.y=angle
  for(const row of [0,1]){
    const count=Math.ceil(length/(row?32:23)),pitch=length/count
    for(let j=0;j<count;j++){
      const a=(j+.5)*pitch-length/2,b=(row?61:25)+random()*7
      const w=pitch-1.2-random()*3,d=row?27:18
      const h=industrial&&!row?10+random()*10:row?34+random()*49:14+random()*23
      const tone=75+Math.floor(random()*68)
      box(walls,skins[(j+row)%4][h<24?0:h<38?1:2],a,h/2+1.36,b,w,h-2.72,d)
      box(trim,tone,a,1.26,b,w+.26,2.94,d+.26)
      box(trim,163,a,2.69,b,w+.64,.33,d+.64)
      box(trim,61,a,h+.13,b,w+.77,.43,d+.77)
      box(trim,tone,a,h+.52,b,w+.43,.42,d+.43)
      if(!row){
        const face=b-d/2-.17
        for(let k=-2;k<=2;k++){
          const span=w/5,a0=a+k*span
          box(trim,41,a0,1.28,face,span-.47,2.43,.17)
          box(trim,k===0?66:112,a0,1.52,face-.11,span-.81,1.56,.08)
          box(trim,43,a0,1.52,face-.17,.13,1.63,.08)
          box(trim,56,a0,1.93,face-.17,span-.69,.1,.08)
        }
        box(trim,51,a,2.54,face-.45,w+.22,.2,1.05)
      }
      if(industrial&&!row){
        drum(trim,77,a+5,h+5,b,1.08,10)
        drum(trim,144,a+5,h+9.71,b,1.23,.62)
      }else if(j%3===2){
        for(const t of [-1,1])box(trim,43,a+t*1.65,h+1.7,b,.34,2.9,3)
        drum(trim,79,a,h+4.2,b,2.47,3.19)
        for(const t of [-1,1])drum(trim,47,a,h+4.2+t*1.2,b,2.53,.21)
        drum(trim,56,a,h+5.92,b,2.69,.33)
      }else{
        box(trim,tone,a,h+2.1,b,w*.67,3.36,d*.64)
        box(trim,106,a,h+4.7,b,w*.44,2.1,d*.47)
        if(j%3===0)drum(trim,48,a,h+8,b,.125,5)
      }
    }
  }
}
export function perimeter(scene,skins,batch,obstacles){
  const walls=new T.Group(),lighting=group(scene)
  // Only the lamps are tall enough within a walking camera arm of the kerb.
  const lights=new T.Group()
  function promenade(g,x,z,angle,...args){
    const at=parent=>{
      const strip=group(parent,x,0,z)
      strip.rotation.y=angle
      return strip
    }
    walk(at(g),at(walls),at(lights),...args)
  }
  let seed=1928
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  fixtures(scene,g=>{
    foundations(g)
    for(const side of [-1,1]){
      const x=side<0?left:right,angle=side*Math.PI/2
      const end=group(g,x,0,-108)
      end.rotation.y=angle
      freight(end,side)
      docks(g,x,side)
      viaduct(g,x+side*83)
      for(const [from,to] of [[north,-156],[-114,bottom]]){
        const z=(from+to)/2,length=to-from
        promenade(g,x,z,angle,length,random,from===north?side:-side,side<0)
        skyline(g,walls,skins,x,z,angle,length,random,side<0)
      }
      const z=side<0?north:bottom,turn=side<0?Math.PI:0
      promenade(g,mid,z,turn,right-left,random)
      skyline(g,walls,skins,mid,z,turn,right-left+150,random,false)
    }
  })
  fixtures(lighting,g=>g.add(lights))
  obstacles.add(lighting)
  batch(walls,scene)
}
