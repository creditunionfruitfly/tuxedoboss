// No. 38, an original landaulet. The folded hood leaves Blackie in the light
// while the hired man and his meter sit under the fixed forward canopy.
import * as T from 'three'
import {box,drum,shadow} from '../actors.js'
import {performer} from '../cast/library.js'
import {fixtures,group,plaque} from '../hat/scenery.js'
import {streetCamera,frameStreet} from '../loop/camera.js'
import {cabTarget} from './homes.js'
import {route} from './cab.js'

const {PI,sin,cos}=Math
const tireRadius=.418
function ring(p,x,y,z,r,tube,paint){
  const o=new T.Mesh(new T.TorusGeometry(r,tube,8,28),new T.MeshStandardMaterial({color:paint*0x010101}))
  o.position.set(x,y,z)
  p.add(o)
  return o
}
function wheel(parent,x,y,z){
  const axle=group(parent,x,y,z),hub=group(axle)
  ring(hub,0,0,0,tireRadius-.091,.091,22).rotation.y=PI/2
  fixtures(hub,g=>{
    drum(g,186,0,0,0,.346,.138).rotation.z=PI/2
    drum(g,41,0,0,0,.31,.149).rotation.z=PI/2
    drum(g,207,0,0,0,.107,.183).rotation.z=PI/2
    drum(g,64,0,0,0,.071,.212).rotation.z=PI/2
    for(let i=0;i<7;i++)box(g,152,0,0,0,.162,.03,.625).rotation.x=i*PI/7
  })
  return {axle,hub}
}
function coachwork(g){
  box(g,29,0,.53,0,1.61,.284,3.82)
  box(g,43,0,.572,.53,1.66,.09,2.24)
  for(const a of [-1,1]){
    box(g,174,a*.865,.862,.52,.074,.612,2.44)
    box(g,174,0,.862,.52+1.18*a,1.67,.612,.08)
  }
  for(const z of [.13,1.21]){
    box(g,66,0,.858,z-.18,1.54,.131,.487)
    box(g,55,0,1.036,z+.083,1.54,.421,.128).rotation.x=.112
  }
  // Bonnet, shutters, radiator cap, running board and round lamps.
  box(g,175,0,.909,-1.311,1.174,.652,1.239)
  box(g,224,0,1.232,-1.31,.892,.058,1.24)
  box(g,51,0,1.254,-1.305,.033,.021,1.18)
  box(g,205,0,.953,-1.979,1.083,.767,.106)
  box(g,27,0,.951,-2.04,.969,.669,.04)
  for(let i=-6;i<=6;i++)box(g,145,i*.074,.954,-2.068,.024,.665,.024)
  drum(g,194,0,1.373,-1.963,.067,.097)
  box(g,220,0,1.435,-1.96,.182,.052,.07)
  for(const a of [-1,1]){
    box(g,39,a*.889,.43,0,.38,.11,2.339)
    box(g,178,a*1.071,.419,0,.038,.066,1.936)
    for(let j=0;j<8;j++)box(g,57,a*.591,.976,-1.555+j*.079,.032,.27,.024).rotation.x=.147
    drum(g,64,a*.727,1.121,-1.879,.181,.227).rotation.x=PI/2
    drum(g,225,a*.727,1.121,-2.001,.159,.04).rotation.x=PI/2
    drum(g,248,a*.727,1.121,-2.034,.133,.04).rotation.x=PI/2
    box(g,36,a*.671,1.006,1.774,.2,.251,.071)
    drum(g,204,a*.671,1.051,1.82,.083,.042).rotation.x=PI/2
    // A two-row beltline and pinstriping distinguish the cab in silhouette.
    box(g,29,a*.91,1.054,.52,.025,.225,2.453)
    for(let j=0;j<24;j++)box(g,228,a*.928,1.005+.099*(j%2),-.651+j*.102,.02,.099,.102)
    for(const z of [-.658,.339,1.443]){
      box(g,89,a*.912,.75,z,.029,.408,.018)
      if(z<1)box(g,25,a*.881,1.622,z,.084,.951,.079)
    }
    for(const z of [.195,1.27])box(g,53,a*.939,.902,z,.063,.044,.169)
    for(const b of [-1,1]){
      const z=b*1.417
      for(let j=-7;j<=7;j++){
        const t=j*.182
        box(g,35,a*.903,.418+.527*cos(t),z+.61*sin(t),.395,.082,.132).rotation.x=t
      }
      box(g,131,a*.738,.461,b*1.95,.095,.087,.47)
    }
    for(const y of [.38,.498])box(g,184,0,y,a*2.145,2.19,.072,.094)
  }
  // Driver's partition, roof cap and folded passenger hood.
  box(g,42,0,2.068,-.182,1.959,.121,1.344)
  box(g,111,0,2.111,-.182,1.803,.091,1.194)
  box(g,42,0,1.983,-.907,1.871,.061,.341).rotation.x=-.34
  box(g,30,0,1.988,-.658,1.756,.042,.06)
  box(g,40,0,1.653,-.658,.039,.84,.065)
  for(let j=0;j<4;j++)box(g,40+j*11,0,1.218+j*.071,1.554+j*.041,1.816-j*.061,.093,.292).rotation.x=-.083
  for(const a of [-1,1]){
    box(g,181,a*.901,1.352,1.338,.05,.058,.57).rotation.x=-.553
    box(g,56,a*.909,1.46,1.63,.119,.165,.085)
  }
  // Clockwork fare box with an upstanding flag.
  box(g,21,.722,1.386,-.761,.332,.317,.127)
  box(g,155,.722,1.401,-.838,.286,.146,.031)
  box(g,36,.846,1.634,-.817,.038,.219,.038)
  box(g,205,.762,1.728,-.817,.204,.13,.032)
}
function build(scene){
  const cab=group(scene)
  cab.name='Courtesy cab 38'
  shadow(cab,0,.026,0,3.59,5.85)
  fixtures(cab,coachwork)
  const wheels=[]
  for(const a of [-1,1]){
    for(const b of [-1,1])wheels.push(wheel(cab,a*.949,tireRadius,b*1.417))
    plaque(cab,'TAXI',a*.943,.732,-.169,.906,.349,true).rotation.y=a*PI/2
    plaque(cab,'38',a*.945,.748,.72,.641,.347).rotation.y=a*PI/2
  }
  const spare=wheel(cab,0,.886,1.916)
  spare.axle.rotation.y=PI/2
  plaque(cab,'TAXI',0,.935,2.058,.81,.347,true)
  plaque(cab,'ILL  38',0,.596,2.066,.694,.203)
  const glass=new T.MeshStandardMaterial({color:0xaaaaaa,transparent:true,opacity:.127,depthWrite:false,roughness:.27})
  box(cab,glass,0,1.604,-.658,1.73,.802,.027)
  box(cab,glass,0,1.604,.339,1.73,.802,.027)
  ring(cab,-.373,1.418,-.363,.194,.023,39).rotation.x=-.67
  const driver=performer(cab,'porter-west',1),rider=performer(cab,'blackie',1)
  driver.place({x:-.373,y:.219,z:.024,noShadow:true})
  rider.place({x:-.354,y:.559,z:.927,noShadow:true})
  driver.root.scale.setScalar(.918)
  rider.root.scale.setScalar(.96)
  // Seat the porter over the front bench. Both hands reach the wheel.
  function pose(frame,turn,d){
    for(const {axle,hub} of wheels){
      if(axle.position.z<0)axle.rotation.y=-turn*.42
      hub.rotation.x=-d/tireRadius
    }
    driver.play('Idle',frame,true)
    driver.head.rotation.y=-turn*.28
    rider.play('Drive',frame,true)
    rider.head.rotation.y=-.58-.43*sin(d*.21)
    for(const side of ['L','R']){
      const sign=side==='L'?1:-1
      driver.joint('Thigh.'+side).rotation.x=-1.427
      driver.joint('Shin.'+side).rotation.x=.878
      driver.joint('Hock.'+side).rotation.x=.545
      driver.joint('Arm.'+side).rotation.x=-1.122+sign*turn*.17
      driver.joint('Forearm.'+side).rotation.x=-.347
      // Settle the passenger's hands on the satchel rather than a second wheel.
      rider.joint('Arm.'+side).rotation.set(-.212,-sign*.078,.025*sign)
      rider.joint('Forearm.'+side).rotation.set(-.886,-sign*.24,-sign*.296)
    }
    driver.joint('Tail0').rotation.x=-1.34
  }
  return {cab,pose}
}
export function taxicab(scene){
  let model,previous
  return (s,cam,obstacles)=>{
    const fare=s.print?.trip
    if(!fare){
      if(model)model.cab.visible=false
      previous=null
      return false
    }
    model??=build(scene)
    const line=route(s,fare,cabTarget(s)),{d}=fare
    const before=line.at(Math.max(0,d-2)),ahead=line.at(Math.min(line.n,d+2))
    const turn=sin(ahead.yaw-before.yaw)
    model.cab.visible=true
    model.cab.position.set(s.x,s.y,s.z)
    model.cab.rotation.y=-s.yaw
    model.pose(s.frame,turn,d)

    // A passing profile at either end settles behind the car at speed.
    // The same street mesh and moving cars shorten this arm on tight bends.
    const profile=1-T.MathUtils.smoothstep(Math.min(d,line.n-d),0,16)
    const heading=Math.atan2(ahead.x-before.x,before.z-ahead.z)
    const angle=.43+.78*profile
    const garage={parked:{...s.loop.garage.parked,selected:s.car}}
    const proxy={...s,car:fare,driving:true,loop:{...s.loop,garage}}
    // Swing around a parked vehicle or post before raising the camera.
    // Ease back toward a profile once the full arm is clear again.
    const resume=previous?.car===fare&&previous.frame<=s.frame
    const dt=resume?s.frame-previous.frame:0
    let offset=angle
    for(let i=0;i<=5;i++){
      offset=angle*(1-i/5)
      proxy.yaw=heading+offset
      if(streetCamera(proxy,obstacles).arm>=6.1)break
    }
    if(resume)offset=T.MathUtils.clamp(offset,previous.offset-.14*dt,previous.offset+.042*dt)
    const yaw=proxy.yaw=heading+offset
    // See the bend before the lens reaches it. A parked car or a post
    // just inside the next corner would otherwise cause a single-frame cut.
    let arm=previous?.car===fare?previous.arm+.48*dt:7.68
    const fixed={...proxy.loop,traffic:[],tram:{x:-400,z:36}}
    for(let k=1;k<=4&&d+k<line.n;k++){
      const p=line.at(d+k)
      const future=streetCamera({...proxy,...p,loop:fixed,yaw:p.yaw+offset},obstacles)
      if(future.arm+k*.58>=arm)continue
      const straight=streetCamera({...proxy,...p,loop:fixed},obstacles)
      arm=Math.min(arm,Math.max(future.arm,straight.arm)+k*.58)
    }
    if(resume)arm=Math.max(arm,previous.arm-.56*dt)
    const view=streetCamera(proxy,obstacles,{car:fare,cut:s.cut,frame:s.frame,arm})
    view.offset=offset
    previous=view
    const open=T.MathUtils.smoothstep(view.arm,3.15,6.15)
    const reach=Math.min(view.arm,cam.aspect<1?7.5:6.36-.85*profile)
    const aim=.035+open*(1-profile)*1.87
    frameStreet(cam,{...view,x:s.x-reach*sin(yaw),z:s.z+reach*cos(yaw),
      y:view.y-open*(.42+profile*.95),tx:s.x+aim*sin(yaw),tz:s.z-aim*cos(yaw),
      ty:1.125,widen:cam.aspect<1?Math.max(view.widen+.46,.56):view.widen})
    return true
  }
}
