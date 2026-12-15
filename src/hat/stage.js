import * as T from 'three'
import {box,drum} from '../actors.js'
import {blackie} from '../velvet/blackie.js'
import {group,fixtures,hall,cargo,plaque,stairDoor,topHat} from './scenery.js'
import {inside} from '../print/homes.js'
import {printSet} from '../print/stage.js'
import {aboard,levels} from './lift.js'
import {well,stairPoint} from './routes.js'

// The lens tracks continuously in height and depth. No flight changes
// visibility or swaps sets as the player rounds the corner.
export function frameHall(cam,aspect,type='hall',y=0,z=0){
  const room=type==='hall',stairs=type==='stairs'
  const h=Math.max(room?12.9:stairs?11.6:7.8,(room?14.8:12.8)/aspect)
  cam.top=h/2;cam.bottom=-h/2;cam.left=-h/2*aspect;cam.right=h/2*aspect
  const focus=room?2.04:y+(stairs?.4:1.02)
  cam.position.set(0,focus+(room?17.3:stairs?3.57:4.1),21+z)
  cam.lookAt(0,focus,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}

// Two-link solve in actor space. Keep the short hock at rest and aim the
// knee forward, so the white socks stay horizontal even on the return trip.
function plant(actor,side,point){
  const joint=name=>actor.joint(name+(side>0?'.L':'.R'))
  const hip=joint('Thigh'),knee=joint('Shin'),hock=joint('Hock'),paw=joint('Foot')
  paw.position.set(side*.023,-.135,.032)
  paw.quaternion.identity();joint('Toes').quaternion.identity()
  const axis=actor.root.worldToLocal(point).sub(paw.position).sub(hip.position).sub(hip.parent.position)
  const a=knee.position.length(),b=hock.position.length(),reach=Math.min(axis.length(),a+b-.00001)
  axis.normalize()
  const along=(reach*reach+a*a-b*b)/(2*reach)
  const bend=new T.Vector3(side*.16,.1,1)
  bend.addScaledVector(axis,-bend.dot(axis)).setLength(Math.sqrt(Math.max(0,a*a-along*along)))
  const pivot=bend.addScaledVector(axis,along)
  hip.quaternion.setFromUnitVectors(knee.position.clone().normalize(),pivot.clone().normalize())
  const shin=new T.Quaternion().setFromUnitVectors(hock.position.clone().normalize(),axis.multiplyScalar(reach).sub(pivot).normalize())
  knee.quaternion.copy(hip.quaternion).invert().multiply(shin)
  hock.quaternion.copy(shin).invert()
}
export function stairPose(actor,c,path=stairPoint,total=12*well.ticks){
  const {q,dir}=c,pace=q/4,n=Math.round(pace),u=pace-n+.5
  const foot=n%2?-1:1
  actor.place({...path(q,dir),noShadow:true})
  actor.play('Walk',dir*pace*12+5,true)
  actor.joint('Pelvis').position.set(0,.67+.054*Math.sin(Math.PI*u),0)
  // Lift the curling tip clear of the uphill nosings on the way down.
  actor.joint('Tail0').rotation.set(.75,0,0)
  actor.joint('Tail1').rotation.set(dir<0?.7:.15,0,0)
  actor.joint('Tail2').rotation.set(dir<0?.48:.1,0,0)
  function contact(i,side){
    const p=path(i*4,dir)
    return new T.Vector3(p.x-side*.14*Math.cos(p.yaw),p.y+.056,p.z-side*.14*Math.sin(p.yaw))
  }
  plant(actor,foot,contact(n,foot))
  // Swing over the next nosing before transferring weight to the other paw.
  const swing=contact(n-1,-foot).lerp(contact(n+1,-foot),u*u*(3-2*u))
  const endpoint=Math.min(q,total-q)
  swing.y+=.188*Math.sin(Math.PI*u)*Math.min(1,endpoint/4)
  plant(actor,-foot,swing)
}
export function stairSet(parent){
  const stage=group(parent)
  const {run,rise,radius}=well
  fixtures(stage,g=>{
    // The north wall has sash windows with a second plane of lights and
    // stepped silhouettes behind the steel mullions.
    box(g,75,0,21,-22,13.7,56,.3)
    for(let i=-1;i<=13;i++){
      const y=3.5*i-.17*(21-2*radius*i)
      box(g,134,0,y,-21.79,13,.07,.12)
      for(const side of [-1,1]){
        const x=side*2.42
        box(g,37,x,y+1.74,-21.72,3.88,2.97,.17)
        box(g,189,x,y+1.74,-21.61,3.62,2.73,.06)
        for(let k=-2;k<=2;k++){
          const top=.75+((i*3+k*side+13)%7)*.143
          box(g,111,x+.63*k,y+.36+top*.5,-21.55,.628,top,.04)
          for(let j=0;j<2;j++)box(g,188,x+.63*k+.11*side,y+top-.18*j,-21.51,.147,.087,.04)
        }
        for(let j=-1;j<=1;j++)box(g,48,x,y+1.74+j*.67,-21.44,3.71,.053,.062)
        for(let j=-1;j<=1;j++)box(g,48,x+j*.91,y+1.74,-21.43,.064,2.8,.09)
        box(g,39,side*5.95,y+1.75,-21.72,.58,3.5,.24)
        for(let j=-1;j<=1;j++)box(g,148,side*5.95+j*.15,y+1.74,-21.55,.045,3.48,.09)
      }
    }
    for(let i=0;i<=12;i++){
      const side=i%2?1:-1,y=i*3.5,z=-2*i*radius
      const x=side*4.33
      // One landing shared by the incoming and departing runs. Its span
      // covers the entire arc, including the outer foot and carried parcel.
      box(g,86,x,y-.15,z,2.32,.256,4*radius)
      box(g,128,x,y-.022,z,2.32,.044,4*radius)
      drum(g,62,side*5.29,y+.57,z,.046,1.14)
      drum(g,208,side*5.29,y+1.2,z,.124,.21)
      if(i%4===0)stairDoor(g,x,y,z-1.48)
      else{
        // A gentleman has left his hat on a light. At each landing nearer
        // Millinery another one appears on the ever more precarious stack.
        const pile=group(g,side*5.29,y+1.32,z)
        pile.rotation.z=side*.12
        for(let k=0;k<i%4;k++)topHat(pile,0,k*.52,0,k%2===0?36:143)
      }
      if(i===12)break
      const lane=z-radius
      for(let j=1;j<20;j++){
        const a=side*(10-j)*run,b=y+j*rise
        box(g,60,a,b-.119,lane,run,.184,1.53)
        box(g,129,a,b-.016,lane,run,.032,1.57)
        box(g,215,a,b-.016,lane+.79,run,.036,.023)
        if(j%2===1)drum(g,96,a,b+.49,lane-.697,.034,.984)
      }
      const slope=-side*Math.atan(rise/run),length=19*Math.hypot(rise,run)
      box(g,32,0,y+1.49,lane+.714,length,.16,.08).rotation.z=slope
      box(g,196,0,y+2.73,lane-.697,length,.054,.085).rotation.z=slope
    }
  })
  for(let i=0;i<4;i++)
    plaque(stage,levels[i].toUpperCase(),-4.33,i*14+2.74,-i*8*radius-1.17,2.26,.52,true)
  return {stage}
}
function shaft(parent){
  const stage=group(parent)
  fixtures(stage,g=>{
    box(g,23,0,21,-2.54,16,56,.22)
    for(const d of [-1,1]){
      for(const x of [2.48,4.8,5.93]){
        box(g,81,x*d,22,-1.52,.17,56,.51)
        box(g,188,x*d,22,-1.235,.051,56,.059)
      }
      for(let k=-2;k<16;k++){
        box(g,79,d*3.65,k*3.5,-1.42,2.36,.13,.24)
        box(g,65,d*3.65,k*3.5+1.75,-1.42,.103,4.21,.32).rotation.z=d*.578
        for(let j=0;j<4;j++)box(g,158,d*5.4,k*3.5+j*.87,-1.89,.42,.05,.26)
      }
      for(const x of [.61,.71,1.84,1.95])drum(g,160,x*d,22,-1.11,.025,56)
    }
    for(let i=0;i<=3;i++){
      for(const d of [-1,1]){
        box(g,155,d*3.71,i*14-.12,0,2.7,.24,2.35)
        box(g,54,d*3.71,i*14+1.61,-1.09,2.52,3.22,.27)
        for(let j=0;j<4;j++)box(g,214,d*3.71,i*14+2.13+j*.173,-.85,1.91,.077,.087)
      }
    }
  })
  for(let i=0;i<4;i++){
    plaque(stage,['L','1','2','R'][i],-3.7,i*14+1.2,-.86,1.37,1.29,true)
    plaque(stage,i*14+' M',3.7,i*14+1.2,-.86,1.76,.83)
  }
  const cab=group(stage)
  fixtures(cab,g=>{
    box(g,98,0,-.166,0,4.48,.32,3.01)
    box(g,32,0,1.61,-1.27,4.39,3.24,.23)
    box(g,128,0,3.21,0,4.52,.24,3.09)
    for(let i=-10;i<=10;i++)box(g,i%2?81:59,i*.195,1.41,-1.073,.121,2.82,.09)
    for(const d of [-1,1]){
      box(g,66,d*2.084,1.5,.54,.22,3.28,1.87)
      box(g,199,d*2.084,1.5,1.49,.077,3.28,.17)
      for(let j=0;j<5;j++)box(g,219,d*(.13+j*.227),-.127,1.53,.128,.26,.035).rotation.z=.52
      drum(g,242,d*1.4,2.79,-.06,.177,.313)
      drum(g,37,d*1.4,3.04,-.06,.232,.162)
    }
    box(g,227,0,1.02,-.87,4.09,.067,.071)
  })
  plaque(cab,'FREIGHT   •   02',0,2.46,-.948,2.35,.57)
  const gate=group(cab,0,0,1.59)
  fixtures(gate,g=>{
    for(let i=0;i<11;i++)box(g,115,-1.82+i*.367,1.4,0,.032,3.01,.087)
  })
  return {stage,pose(car){
    cab.position.y=car.y
    const trip=car.current
    const closed=trip.phase==='ride'?1:trip.phase==='load'?trip.t/trip.n:1-trip.t/trip.n
    gate.scale.x=.04+closed*.96
    gate.position.x=-1.89*(1-closed)
  }}
}
export function highStage(){
  const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.08,95)
  scene.background=new T.Color(0x0b0b0b)
  scene.add(new T.HemisphereLight(0xffffff,0x777777,1.38))
  const key=new T.DirectionalLight(0xffffff,1.62)
  key.position.set(-3,6,4);scene.add(key)
  const bulbs=[-4,0,4].map(x=>{
    const l=new T.PointLight(0xffffff,24,8,1.8);l.position.set(x,3.63,-2.3);scene.add(l);return l
  })
  const follow=new T.PointLight(0xffffff,13,5.8,1.65)
  scene.add(follow)
  const actor=blackie(scene,8),parcel=cargo(actor)
  const sets=new Map()
  let inWell=false
  return (s,aspect)=>{
    const h=s.high,car=h.lift
    const type=h.stairs?'stairs':aboard(car)?'lift':'hall'
    const id=inside(s)?(s.room==='press'?'press':s.print.lease.id):type==='hall'?s.room+h.floor:type
    if(!sets.has(id))sets.set(id,inside(s)?printSet(scene,id):type==='stairs'?stairSet(scene):type==='lift'?shaft(scene):hall(scene,s.room,h.floor))
    const set=sets.get(id)
    for(const v of sets.values())v.stage.visible=v===set
    bulbs.forEach(l=>{l.position.y=type==='hall'?3.63:s.y+3.34;l.position.z=h.stairs?s.z+1.7:-2.3})
    // Leave the adjusted walk cycle before sampling the first indoor stride.
    // The mixer otherwise skips values that match its last authored frame.
    if(inWell&&type!=='stairs')actor.play('Idle',0)
    inWell=type==='stairs'
    if(inWell)stairPose(actor,h.stairs)
    else if(type==='lift'){
      set.pose(car)
      actor.pose({x:0,y:car.y,z:0,face:0},s.frame)
    }else{
      set.pose(s)
      actor.pose({...s,y:0},s.frame)
      if(h.joke)actor.play('Duck',h.joke)
    }
    const pos=actor.root.position
    follow.position.set(pos.x+1.32,pos.y+2.56,pos.z+1.49)
    parcel(h.box==='carry'||!!s.print?.parcel)
    frameHall(lens,aspect,type,s.y,h.stairs?s.z:0)
    return {stage:scene,lens}
  }
}
