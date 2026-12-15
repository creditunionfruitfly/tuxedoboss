import * as T from 'three'
import {windowBay,washington,roofSet} from './hat/district.js'
import { blocks } from './sim.js'
import {box,drum,sedan} from './actors.js'

function canvasMap(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
let seed=1928
function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
const gray=n=>'rgb('+[n,n,n].join(',')+')'
function facade(kind,levels){
  const cols=kind===2?10:8
  const map=canvasMap(cols*64,levels*82,(g,w,h)=>{
    g.fillStyle=gray(81+kind*28);g.fillRect(0,0,w,h)
    for(let i=0;i<cols;i++){
      const x=i*64
      g.fillStyle='#ffffff35';g.fillRect(x,0,5,h)
      g.fillStyle='#00000033';g.fillRect(x+5,0,3,h)
      for(let j=0;j<levels;j++){
        const y=j*82,lit=rand()>.69,level=lit?rand()*43+182:rand()*35+31
        g.fillStyle='#181818';g.fillRect(x+12,y+9,42,59)
        g.fillStyle=gray(level);g.fillRect(x+14,y+15,38,51)
        g.fillStyle='#242424';g.fillRect(x+32,y+13,2,54);g.fillRect(x+14,y+34,38,3)
        if(lit){g.fillStyle='#00000055';g.fillRect(x+14,y+14,38,Math.floor(rand()*21))}
        g.fillStyle='#00000044';g.fillRect(x+10,y+68,50,7)
        g.fillStyle='#ffffff63';g.fillRect(x+8,y+67,49,4)
      }
    }
    for(let j=0;j<8000;j++){g.fillStyle=rand()>.5?'#ffffff12':'#0000001b';g.fillRect(rand()*w,rand()*h,1,3)}
  })
  return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x535353})
}
function sign(p,label,x,y,z,a=0,w=7,h=1.2,reverse=false,side=T.DoubleSide){
  const vertical=h>w
  const map=canvasMap(vertical?112:640,vertical?760:112,(g,W,H)=>{
    g.fillStyle=reverse?'#dedede':'#141414';g.fillRect(0,0,W,H)
    g.strokeStyle=g.fillStyle=reverse?'#161616':'#f5f5f5'
    g.lineWidth=3;g.strokeRect(6,6,W-12,H-12);g.lineWidth=1;g.strokeRect(11,11,W-22,H-22)
    g.font='bold '+(vertical?79:68)+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle'
    if(vertical)[...label].forEach((c,i)=>g.fillText(c,W/2,60+(H-110)*i/(label.length-1)))
    else g.fillText(label,W/2,H*.53,W-40)
  })
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side}))
  m.position.set(x,y,z);m.rotation.y=a;p.add(m)
}
// West-facing last bay on east State. The old display window and its mullion
// are omitted so the enamel door, fanlight and paired sconces read from both ends.
function velvetDoor(city,light){
  const door=new T.Group()
  door.position.set(5.7,0,-28.6);door.rotation.y=-Math.PI/2;city.add(door)
  box(door,26,0,1.89,0,2.67,3.7,.14)
  for(const side of [-1,1]){
    const x=side*.46
    box(door,82,x,1.32,.09,.895,2.51,.085)
    box(door,31,x,.67,.14,.67,.88,.04)
    box(door,193,x,1.8,.14,.67,1.06,.04)
    for(let i=-1;i<=1;i++)box(door,47,x+.185*i,1.8,.18,.035,1.08,.04)
    box(door,222,side*.112,1.13,.224,.059,.45,.104)
    box(door,163,side*.985,1.37,.095,.104,2.65,.128)
    drum(door,light,1.18*side,1.98,.178,.086,.559)
    for(const h of [1.669,2.29])drum(door,95,1.18*side,h,.178,.126,.072)
  }
  sign(door,'VELVET PAW',0,3.12,.165,0,2.52,.61,true)
  box(door,30,0,2.7,.54,2.84,.145,1.34)
  for(let i=-6;i<=6;i++)box(door,light,i*.207,2.69,1.223,.083,.08,.04)
  for(const side of [-1,1])sign(door,'PAW',1.44*side,2.87,.59,side*Math.PI/2,1.26,.49,true,T.FrontSide)
  box(door,40,0,.079,1.27,2.11,.018,2.42)
  for(const side of [-1,1])box(door,194,.965*side,.093,1.27,.045,.01,2.42)
}
function batch(source,parent){
  const batches=new Map()
  source.traverse(o=>{
    if(!o.isMesh)return
    o.updateWorldMatrix(true,false)
    const key=o.geometry.uuid+o.material.uuid
    if(!batches.has(key))batches.set(key,[])
    batches.get(key).push(o)
  })
  for(const arr of batches.values()){
    const inst=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length)
    arr.forEach((o,i)=>inst.setMatrixAt(i,o.matrixWorld))
    inst.computeBoundingSphere();parent.add(inst)
  }
}
export function construct(scene){
  const city=new T.Group(),street=new T.Group(),rail=new T.Group()
  const glass=new T.MeshBasicMaterial({color:0xd3d3d3}),light=new T.MeshBasicMaterial({color:0xffffff})
  const pane=new T.MeshStandardMaterial({color:0xbebebe,transparent:true,opacity:.26,depthWrite:false,roughness:.18,metalness:.39})
  const shops=['MILLINERY','THE PRESS','THEATRE','GLOVES','DUNN & CO.','HABERDASHER','THE BLIND CANARY','TICKETS','POST OFFICE','W. FINCH','HIGH HAT','LUGGAGE','NIGHT OWL','CLEANERS','SILVER FOX','COFFEE']
  const pavement=canvasMap(512,512,(g,w,h)=>{
    g.fillStyle='#515151';g.fillRect(0,0,w,h)
    for(let i=0;i<38000;i++){
      g.fillStyle=rand()>.55?'#cccccc15':'#0a0a0a1f'
      g.fillRect(Math.floor(rand()*w),rand()*h,1+rand()*2,1+rand()*7)
    }
    for(let i=0;i<12;i++){
      g.fillStyle='#eaeaea0b';g.fillRect(rand()*w,rand()*h,rand()*13,rand()*212)
    }
  })
  pavement.wrapS=pavement.wrapT=T.RepeatWrapping;pavement.repeat.set(10,10)
  box(street,new T.MeshStandardMaterial({map:pavement,roughness:.5}),0,-.11,0,235,.2,235)
  for(let l=-72;l<=72;l+=36){
    for(let k=-76;k<=76;k+=6){
      box(street,135,k,.005,l,2.8,.01,.075);box(street,135,l,.005,k,.075,.01,2.8)
    }
  }
  const skins=[0,1,2,3].map(i=>[facade(i,5),facade(i,10),facade(i,14)])
  for(const {x,z,h,i} of blocks){
    const k=(i*13+Math.floor(i/4))%4
    box(street,138,x,.025,z,27.7,.09,27.7)
    box(city,55,x,1.97,z,22.06,3.8,22.06)
    box(city,79,x,.213,z,24,.396,24)
    box(city,skins[k][h<24?0:h<38?1:2],x,(h+3.8)*.5,z,24,h-3.8,24)
    for(let side=0;side<4;side++){
      const g=new T.Group();g.position.set(x,0,z);g.rotation.y=side*Math.PI/2;city.add(g)
      for(let j=-10;j<=10;j+=4){
        const door=i===6&&side===3&&j===-10||i===10&&side===2&&Math.abs(j)===6||
          i===9&&side===1&&j===6||i===5&&side===0&&j===6
        box(g,75,j,3.42,11.65,4,.979,1.01)
        if(door)continue
        windowBay(g,j,i+side,pane,(j+i+side)%3!==0)
        box(g,128,j-1.9,1.9,12.08,.34,3.79,.27)
      }
      if((side===0&&i!==5)||(side===1&&i!==9)||(side===3&&i===2)){
        sign(g,shops[i],0,3.32,12.37,0,8,.99,i%3===0)
      }
      box(g,100,0,4.09,12.1,24.3,.42,.39)
      box(g,161,0,4.29,12.1,24.56,.16,.64)
      box(g,93,0,h-.42,12,24.5,.6,.7)
      box(g,139,0,h-.12,12,24.84,.17,.99)
      for(let dir of [-1,1])box(g,107,dir*6.64,h+.23,11.72,10.46,.5,.26)
    }
    // North wall, matching the collision and action geometry in sim.js.
    for(let side of [-1,1])box(city,208,x+.65*side,h/2+.4,z-12.51,.105,h+1.2,.105)
    for(let y=.25;y<h;y+=.425)box(city,166,x,y,z-12.52,1.38,.079,.089)
    sign(city,'ROOF',x,2.85,z-12.68,Math.PI,1.59,.48,true)
    if(i===10)sign(city,'HIGH HAT',x,3.77,z-12.69,Math.PI,4.9,.77)
    if(i%2===0){
      for(let a of [-1,1])for(let b of [-1,1])box(city,54,x+7+a,h+1.1,z+6+b,.2,2.2,.2)
      drum(city,96,x+7,h+4,z+6,1.98,4)
      for(let j=0;j<4;j++)drum(city,54,x+7,h+2+j*1.3,z+6,2.04,.12)
      drum(city,44,x+7,h+6,z+6,2.2,.22)
    }
    for(let a of [-1,1])for(let b of [-1,1]){
      const lx=x+13.02*a,lz=z+13.02*b
      drum(street,35,lx,1.92,lz,.063,3.84);drum(street,30,lx,.33,lz,.168,.65)
      drum(street,light,lx,3.98,lz,.22,.45);drum(street,32,lx,4.25,lz,.328,.12)
    }
  }
  washington(city,sign,light)
  const dressRoof=roofSet(scene,sign,light)
  velvetDoor(city,light)
  sign(city,'PRINT SHOP',-5.62,3.2,9.4,Math.PI/2,5.4,.9,true)
  sign(city,'THE HIGH HAT',18,44.1,25.2,Math.PI,6.9,1.16,true)
  for(const x of [15.1,20.9])box(city,89,x,43,25.34,.15,3.41,.15)
  // A theatre blade facing south on State, just north of Randolph.
  sign(city,'CHICAGO',5.08,10.24,-43,0,1.98,11.8,true)
  box(city,42,5.08,10.24,-43.33,2,11.94,.56)
  sign(city,'TWO SHOWS',4.62,3.96,-42.41,0,4.26,.8,true)
  for(let j=-6;j<=6;j++)for(let side of [-1,1]){
    const x=j*17,z=side*(95+rand()*7),h=20+rand()*61
    for(let flip=0;flip<2;flip++){
      const a=flip?z:x,b=flip?x:z
      box(city,skins[(j+6)%4][2],a,h/2,b,16,h,16)
      box(city,91,a,h+2,b,12,4,12);box(city,111,a,h+5,b,8,4,8)
    }
  }
  for(let z=-84;z<=84;z+=12){
    for(const d of [-1,1]){
      box(rail,45,36+3.64*d,3.62,z,.34,7.24,.45)
      box(rail,49,36+2.85*d,6.4,z,.25,2.62,.34).rotation.z=d*.78
      box(rail,53,36+3.63*d,7.16,z,.52,1,12)
      box(rail,70,36+1.24*d,7.78,z,.18,.26,12)
    }
    box(rail,49,36,6.96,z,8.26,.48,.65)
    for(let j=0;j<12;j++)box(rail,61,36,7.54,z+j-6,7.66,.19,.39)
  }
  batch(city,scene);batch(street,scene);batch(rail,scene)
  const train=new T.Group(),trainParts=new T.Group()
  for(let i=0;i<3;i++){
    box(trainParts,57,0,1.72,i*11,3.9,3.18,10.6)
    box(trainParts,30,0,3.4,i*11,4.19,.3,10.8)
    for(let s of [-1,1])for(let j=-4;j<5;j+=1.35)
      box(trainParts,glass,1.96*s,2.06,i*11+j,.09,1.19,1.08)
  }
  batch(trainParts,train);scene.add(train)
  for(const [x,z] of [[-39,11],[69,-44],[-69,-54],[38,45],[2.8,51],[-31,-39]]){
    const parked=sedan(scene);parked.position.set(x,0,z)
  }
  return (frame,s,hidden)=>{
    dressRoof(s,hidden)
    train.position.set(36,7.92,((frame*.49)%220)-126)
  }
}
