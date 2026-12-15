import * as T from 'three'
import {box,drum} from '../actors.js'
import {blackie} from '../velvet/blackie.js'
import {group,fixtures,hall,cargo,plaque} from './scenery.js'
import {inside} from '../print/homes.js'
import {printSet} from '../print/stage.js'
import {aboard,levels} from './lift.js'

// A cutaway lens always looks north. The foreground wall is absent, and the
// camera follows the occupied flight while the flights above it are cut away.
export function frameHall(cam,aspect,type='hall',y=0){
  const room=type==='hall'
  const h=Math.max(room?12.9:7.8,(room?14.8:12.8)/aspect)
  cam.top=h/2;cam.bottom=-h/2;cam.left=-h/2*aspect;cam.right=h/2*aspect
  const focus=room?2.04:y+1.02
  cam.position.set(0,focus+(room?17.3:4.1),21)
  cam.lookAt(0,focus,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
export function stairPose(c){
  const up=c.to>c.from
  const tick=up?c.t:c.n-c.t
  const k=Math.min(3,Math.floor(tick/36)),u=(tick-k*36)/36
  const sign=k%2?-1:1,dir=up?sign:-sign
  return {x:sign*(u*2-1)*3.34,y:Math.min(c.to,c.from)*14+3.5*(k+u),z:.18,
    face:dir*Math.PI/2,take:'Walk',tick:(c.t*6.68/36)/1.71*24,loop:true,flight:k}
}
function stairs(parent){
  const stage=group(parent),steps=[]
  fixtures(stage,g=>{
    box(g,111,0,21,-2.12,13,54,.32)
    for(let i=-1;i<14;i++){
      const y=i*3.5
      box(g,113,0,y,-1.86,13,.075,.19)
      for(const side of [-1,1]){
        box(g,23,3.58*side,y+1.69,-1.84,1.92,2.86,.22)
        box(g,156,3.58*side,y+1.69,-1.69,1.64,2.51,.03)
        for(let j=-1;j<=1;j++)box(g,50,3.58*side,y+1.69+j*.59,-1.61,1.72,.066,.061)
        box(g,41,3.58*side,y+1.69,-1.6,.061,2.52,.09)
        box(g,34,5.41*side,y+1.73,-1.86,.239,3.59,.31)
        drum(g,172,5.35*side,y+1.73,-1.58,.049,3.59)
      }
    }
  })
  for(let i=0;i<12;i++){
    const step=group(stage,0,i*3.5,0)
    const d=i%2?-1:1
    steps.push(step)
    fixtures(step,g=>{
      box(g,101,-d*4.07,-.145,0,1.49,.29,2.6)
      for(let j=0;j<20;j++){
        const x=d*(-3.34+.334*(j+.5)),y=.175*j
        box(g,54,x,y-.095,0,.338,.218,2.27)
        box(g,193,x,y+.019,0,.343,.045,2.35)
        if(j%2===0)drum(g,158,x,y+.51,-1,.035,1.04)
      }
      for(const z of [-1,1.1])box(g,28,0,1.45,z,7.57,.221,.13).rotation.z=d*.483
      box(g,220,0,2.79,-1,7.61,.078,.091).rotation.z=d*.483
      drum(g,127,-d*4.65,.68,1,.059,1.37)
      drum(g,238,-d*4.65,1.44,1,.12,.236)
      box(g,116,d*4.06,3.36,0,1.5,.28,2.58)
    })
    if(i%4===0)plaque(stage,levels[i/4].toUpperCase(),0,i*3.5+2.8,-1.89,4.1,.71,true)
  }
  return {stage,pose(c){
    const mark=stairPose(c)
    const current=Math.min(c.to,c.from)*4+mark.flight
    steps.forEach((g,i)=>{g.visible=i<=current&&i>=current-2})
    return mark
  }}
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
  return (s,aspect)=>{
    const h=s.high,car=h.lift
    const type=h.stairs?'stairs':aboard(car)?'lift':'hall'
    const id=inside(s)?(s.room==='press'?'press':s.print.lease.id):type==='hall'?s.room+h.floor:type
    if(!sets.has(id))sets.set(id,inside(s)?printSet(scene,id):type==='stairs'?stairs(scene):type==='lift'?shaft(scene):hall(scene,s.room,h.floor))
    const set=sets.get(id)
    for(const v of sets.values())v.stage.visible=v===set
    bulbs.forEach(l=>{l.position.y=type==='hall'?3.63:s.y+3.34})
    if(type==='stairs'){
      const mark=set.pose(h.stairs)
      actor.place(mark);actor.play(mark.take,mark.tick,true)
    }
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
    frameHall(lens,aspect,type,s.y)
    return {stage:scene,lens}
  }
}
