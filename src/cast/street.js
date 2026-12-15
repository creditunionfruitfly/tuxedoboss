import * as T from 'three'
import {performer} from './library.js'
import {dist,venues,tower,depot} from '../sim.js'
import {box,drum} from '../actors.js'

const posts=['state','wabash','washington','clark']
// Rest lengths follow the four individual trouser cuts in wardrobe.py.
const stepScale=[1.25,1.06,1.38,1.12]

export function rivalTake(r,frame,scale=1){
  if(!r.down){
    if(!r.travel)return ['Idle',frame,true]
    return r.chase?['Pursue',r.walk*18/(1.47*scale),true]:['Patrol',r.walk*28/(1.15*scale),true]
  }
  if(r.down<=16)return ['Rise',16-r.down]
  const t=frame-r.fell
  return t<18?[r.fall,t]:['Down',t-18,true]
}

const lerp=T.MathUtils.lerp
// Rehearsed routes use the same reservation clock and actual ladder as delivery.
// The runner never controls the payment. Leaving the view cannot lose an order.
export function newsRoute(crew){
  const {duration,time,to}=crew,t=duration-time
  const roof=to===1
  const end=venues[to],x=roof?18:3.3,z=roof?tower.ladder.z:end.z
  const bend=roof?262:103,arrive=roof?306:duration-24
  if(t<24)return {...depot,face:0,take:'Accept',tick:t}
  if(t<bend){
    const d=(t-24)/(bend-24)*(x-depot.x)
    return {x:depot.x+d,z:3,face:Math.PI/2,take:'Run',tick:d/(2.36*.88)*16,loop:true}
  }
  if(t<arrive){
    const d=(z-3)*(t-bend)/(arrive-bend)
    return {x,z:3+d,face:roof?0:Math.PI,take:'Carry',tick:Math.abs(d)*24/(1.71*.88),loop:true}
  }
  if(roof&&t<518){
    const y=tower.h*(t-arrive)/(518-arrive)
    return {x,z,y,face:0,take:'LadderUp',tick:y/.85*16,loop:true,climb:true}
  }
  if(roof&&time>24){
    const walk=lerp(tower.landing.z,end.z,(t-518)/(duration-542))
    return {x,z:walk,y:tower.h,face:0,take:'Run',tick:(walk-tower.landing.z)/(2.36*.88)*16,loop:true}
  }
  return {x:end.x,y:roof?tower.h:0,z:end.z,face:roof?0:Math.PI/2,take:'Deliver',tick:24-time}
}

export function tin(parent){
  const o=new T.Group()
  drum(o,171,0,0,0,.082,.196)
  drum(o,37,0,0,0,.084,.117)
  for(const s of [-1,1]){
    drum(o,237,0,s*.098,0,.091,.012)
    box(o,235,0,0,.084*s,.052,.052,.006).rotation.z=Math.PI/4
  }
  parent.add(o)
  return o
}

export function streetCast(scene){
  const rivals=posts.map(name=>performer(scene,name,2))
  const pip=performer(scene,'pip',1),host=performer(scene,'roof-host',1)
  const can=tin(scene)
  return (s,frame,hero)=>{
    for(let i=0;i<rivals.length;i++){
      const r=s.rivals[i],actor=rivals[i],d=dist(r,s)
      actor.root.visible=d<43&&s.y<10
      if(!actor.root.visible)continue
      actor.lod(d<4?0:d<12?1:2)
      actor.place({...r,face:r.face||0})
      actor.play(...rivalTake(r,frame,stepScale[i]))
    }
    const cue=s.performance,t=frame-(cue?.start??-100)
    const answer=t<24&&['Quiet','Copy'].includes(cue?.name)
    const restock=t<27&&cue?.name==='Collect'
    const news=s.crew?newsRoute(s.crew):{...depot,
      face:restock?Math.atan2(s.x-depot.x,s.z-depot.z):1.24,
      take:answer?cue.name:restock?'Deliver':'Read',tick:answer||restock?t:frame,loop:true}
    const range=dist(news,s)
    pip.root.visible=range<30&&Math.abs(s.y-(news.y||0))<14
    if(pip.root.visible){
      pip.lod(range<5?0:range<12?1:2)
      pip.pose(news,frame)
    }
    const roof=s.roof===tower.i
    host.root.visible=roof
    const served=roof&&['RoofDrop','NightDrop'].includes(cue?.name)&&t<27
    const hired=roof&&news.take==='Deliver'&&s.crew?.to===1
    if(roof){
      const target=hired?news:s
      const x=venues[1].x+1.13,z=venues[1].z+.74
      host.place({x,y:tower.h,z,face:Math.atan2(target.x-x,target.z-z)})
      if(served||hired)host.play('Receive',served?t:news.tick)
      else if(s.orders[1]&&frame%144<18)host.play('Tip',frame%144)
      else host.play('Idle',frame,true)
      if(served&&!s.travel)hero.root.rotation.y=Math.atan2(x-s.x,z-s.z)
    }
    can.visible=!!(served||hired||(cue?.name==='Collect'||cue?.name==='NightDrop')&&!s.room&&t<27)
    if(can.visible){
      const from=hired?pip:hero,to=roof?host:pip
      const a=from.joint('Hand.R').getWorldPosition(new T.Vector3())
      const b=to.joint(restock?'Hand.R':'Hand.L').getWorldPosition(new T.Vector3())
      const u=T.MathUtils.smoothstep(hired?news.tick:t,4,21)
      if(!roof&&cue.name==='NightDrop')b.set(30.55,1.17,-16)
      can.position.lerpVectors(a,b,cue?.name==='Collect'?1-u:u)
      can.position.y+=.09+.35*Math.sin(u*Math.PI)
    }
  }
}
