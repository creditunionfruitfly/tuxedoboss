// Silent intertitles share a proscenium with the live cast. The stage never writes
// inventory or runs the simulation, even while the ledger clock is running.
import * as T from 'three'
import {box,drum} from '../actors.js'
import {performer} from './library.js'
import {tin} from './street.js'
import {service} from '../velvet/state.js'

export const storyPanels=new Set(['brief','ledger','alma','pact','final','end'])

function group(parent){
  const g=new T.Group()
  parent.add(g)
  return g
}
function ring(parent,x,y,z,r,w,gray){
  const g=new T.Mesh(new T.TorusGeometry(r,w,6,72),new T.MeshStandardMaterial({
    color:gray*0x010101,roughness:.38,metalness:.22}))
  g.position.set(x,y,z)
  parent.add(g)
  return g
}

function scenery(stage){
  box(stage,53,0,-.052,0,20,.1,20)
  box(stage,26,0,1.9,-2.36,18,4.3,.18)
  for(let i=-9;i<=9;i++){
    const angle=i*.162
    box(stage,i%2?107:75,1.84*Math.sin(angle),.58+1.84*Math.cos(angle),-2.248,
      .039,2.67,.028).rotation.z=-angle
  }
  for(const r of [1.45,1.51,2.09,2.14,2.76])ring(stage,0,.58,-2.155,r,.018,173)
  drum(stage,45,0,.58,-2.193,1.437,.086).rotation.x=Math.PI/2
  for(const side of [-1,1]){
    for(let j=0;j<12;j++){
      drum(stage,30+j%2*16,side*(2.44+j*.197),1.9,-1.86,.151,3.98)
    }
    for(let j=0;j<3;j++){
      const x=side*(1.79+.135*j)
      box(stage,116,x,1.03,-2.09,.05,2.1,.08)
      drum(stage,224,x,1.83-.124*j,-2.05,.042,.496)
    }
  }
  for(let i=-10;i<=10;i++)box(stage,78,i*.43,.001,0,.007,.004,10)
}

// Three musicians, each with their own instrument and matching action.
function pit(parent){
  const band=group(parent)
  const keys=performer(band,'keys'),bass=performer(band,'bass'),brass=performer(band,'brass')
  const piano=group(band)
  piano.position.set(-1.25,0,.41)
  box(piano,29,0,.61,0,1,.81,.31)
  for(let i=0;i<17;i++){
    box(piano,215,(i-8)*.053,1.015,0,.05,.045,.265)
    if(![2,6].includes(i%7))box(piano,17,(i-7.5)*.053,1.056,-.052,.036,.055,.13)
  }
  for(const d of [-1,1])box(piano,70,d*.419,.36,0,.081,.71,.16)
  const fiddle=group(band)
  fiddle.position.set(1.19,0,.23)
  for(const [y,r] of [[.45,.291],[.799,.206]]){
    drum(fiddle,85,0,y,0,r,.179).rotation.x=Math.PI/2
    ring(fiddle,0,y,.095,r*.95,.014,170)
  }
  box(fiddle,28,0,1.235,0,.074,1.02,.083)
  for(let i=-1;i<=1;i++)box(fiddle,186,.016*i,1.023,.11,.006,1.31,.021)
  const bell=group(band)
  bell.position.set(-.21,1.508,-.23)
  bell.rotation.y=-.41
  drum(bell,172,0,0,.14,.039,.312).rotation.x=Math.PI/2
  drum(bell,194,0,0,.32,.124,.08).rotation.x=Math.PI/2
  drum(bell,31,0,0,.363,.103,.01).rotation.x=Math.PI/2
  return {band,play(t){
    keys.pose({x:-1.25,z:0,face:.09,take:'Stride',loop:true},t)
    bass.pose({x:1.23,z:-.18,face:-.17,take:'Pluck',loop:true},t)
    brass.pose({x:-.12,z:-.56,face:-.41,take:'Play',loop:true},t)
    bell.position.y=1.508+.022*Math.sin(t*Math.PI/24)
  }}
}

export function storyStage(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.05,32)
  const lamp=new T.DirectionalLight(0xffffff,2.41)
  lamp.position.set(-2,4,3)
  const edge=new T.PointLight(0xffffff,17,6,1.66)
  edge.position.set(1.24,2.8,-.95)
  const bounce=new T.PointLight(0xffffff,6.4,5.8,1.55)
  bounce.position.set(.17,1.89,1.99)
  const rim=new T.PointLight(0xffffff,8,3.8,1.53)
  rim.position.set(-1.46,2.26,-.71)
  scene.add(new T.HemisphereLight(0xffffff,0x999999,1.28),lamp,edge,bounce,rim)
  scene.background=new T.Color(0x171717)
  scenery(scene)
  const cast=new Map()
  for(const name of ['blackie','the-boss','pip','alma'])cast.set(name,performer(scene,name,0))
  const seat=group(scene)
  seat.position.set(.399,0,-.14)
  box(seat,38,0,.699,-.402,1.41,1.321,.32)
  box(seat,59,0,.194,-.108,1.42,.234,.616)
  for(const s of [-1,1]){
    box(seat,47,.687*s,.41,0,.208,.59,.875)
    drum(seat,72,.687*s,.699,0,.122,.891).rotation.x=Math.PI/2
    ring(seat,.687*s,.699,.459,.096,.011,171)
  }
  const band=pit(scene)
  const table=group(scene)
  box(table,48,0,.864,0,2.86,.127,.498)
  box(table,134,0,.904,.248,2.88,.032,.013)
  for(const s of [-1,1])drum(table,63,1.07*s,.436,0,.092,.864)
  const paper=group(scene)
  box(paper,220,0,0,0,.55,.019,.334)
  for(let j=0;j<5;j++)box(paper,58,.012,.015,.061-j*.033,.39,.002,.008)
  const jar=group(scene)
  drum(jar,108,0,0,0,.187,.323)
  drum(jar,176,0,.158,0,.209,.037)
  drum(jar,20,0,.181,0,.149,.018)
  for(let i=0;i<5;i++){
    const bill=box(jar,206,(i-2)*.039,.196+Math.sin(i)*.028,0,.068,.129,.017)
    bill.rotation.z=(2-i)*.31
  }
  const hat=group(scene)
  drum(hat,36,0,0,0,.191,.152)
  drum(hat,65,0,.08,0,.282,.033)
  drum(hat,14,0,.101,0,.154,.019)
  const wages=group(scene)
  box(wages,218,0,0,0,.195,.014,.113)
  box(wages,70,0,.008,0,.164,.006,.082)
  drum(wages,191,0,.014,0,.032,.007)
  const pen=group(scene)
  drum(pen,48,0,.103,0,.012,.206)
  drum(pen,203,0,.045,0,.014,.025)
  const phone=group(scene)
  drum(phone,45,0,.87,0,.148,.076)
  drum(phone,176,0,1.018,0,.035,.269)
  drum(phone,61,0,1.163,0,.071,.084)
  drum(phone,164,0,1.184,.059,.072,.075).rotation.x=1.32
  drum(phone,37,0,1.201,.102,.055,.009).rotation.x=1.32
  box(phone,64,0,.401,0,.352,.81,.28)
  box(phone,108,0,.815,0,.388,.028,.298)
  const cans=[tin(scene),tin(scene),tin(scene)]
  function shoot(s,t,aspect){
    for(const actor of cast.values())actor.root.visible=false
    for(const prop of [seat,band.band,table,paper,jar,hat,pen,wages,phone,...cans])prop.visible=false
    const mark=(name,x,z,face,action,time=t,loop=true)=>{
      const actor=cast.get(name)
      actor.root.visible=true
      actor.lod(0)
      actor.pose({x,z,face,take:action,loop},time)
      return actor
    }
    const prop=(object,x,y,z)=>{
      object.visible=true
      object.position.set(x,y,z)
    }
    let width=2.56,height=1.96,focus=1.033
    const beat=t%144
    if(s.mode==='screen'){
      if(!cast.has(s.actor))cast.set(s.actor,performer(scene,s.actor,0))
      const actor=mark(s.actor,0,0,s.angle,s.take,t,false)
      actor.lod(s.detail)
      const center=s.portrait?actor.head.getWorldPosition(new T.Vector3()):new T.Vector3(0,.965,0)
      if(s.portrait)center.y+=.068
      const radius=s.portrait?(s.actor==='the-boss'?.86:.72):2.43
      camera.aspect=aspect
      camera.position.copy(center).add(new T.Vector3(0,radius*.13,1.53*radius/Math.min(1,aspect)))
      camera.lookAt(center)
      camera.updateProjectionMatrix()
      return {stage:scene,lens:camera}
    }
    if(s.mode==='brief'){
      seat.visible=true
      mark('the-boss',.399,-.14,-.442,beat<72?'Loan':'Sit',beat%72)
      mark('blackie',-.701,.205,.605,beat<72?'Accept':'Listen',Math.min(beat%72,48),false)
      prop(table,0,-.048,.77)
      cans.forEach((can,i)=>prop(can,-.36+.212*i,.985,.776))
      width=2.43;focus=1.048
    }else if(s.mode==='alma'){
      const open=service(s)==='open'
      mark('alma',0,0,-.117,open?'Welcome':'Refuse')
      prop(table,0,.11,.46)
      if(open)prop(cans[0],-.378,1.144,.455)
      else prop(paper,.32,1.054,.46)
      width=1.36;height=1.51;focus=1.29
    }else if(s.mode==='ledger'||s.mode==='pact'){
      const pact=s.mode==='pact'
      mark('pip',-.34,.174,.37,pact?'Read':s.choice?(s.choice==='copy'?'Copy':'Quiet'):'Listen')
      mark('blackie',.443,-.005,-.46,pact?'Listen':'Ledger')
      prop(table,0,-.021,.731)
      prop(paper,.043,.924,.713)
      width=1.92;height=1.78
    }else if(s.mode==='final'){
      mark('blackie',-.78,.191,.94,beat<26?'Knock':'Offer',beat<26?beat:beat-26)
      mark('the-boss',.392,-.186,-.37,beat<60?'Demand':beat<108?'Sneer':'Order',beat<60?beat:beat-60)
      mark('pip',-.257,-.998,.09,'Wait')
      prop(phone,-.555,.004,-.758)
      prop(table,0,.008,.718)
      prop(cans[0],-.392,1.045,.722)
      width=2.78
    }else if(s.ending==='chorus'){
      band.band.visible=true
      band.play(t)
      mark('alma',-.579,.576,-.66,'Conduct')
      const payer=mark('blackie',-1.406,.902,.67,'PayBand')
      const cash=payer.joint('Hand.R').getWorldPosition(new T.Vector3())
      prop(cans[0],cash.x,cash.y+.042,cash.z+.079)
      mark('the-boss',.578,.86,-.185,'Jar')
      prop(jar,.487,1.052+.07*Math.sin(t*Math.PI/36),1.41)
      width=3.99;height=2.42;focus=.953
    }else if(s.ending==='press'){
      mark('pip',-.198,.129,.115,'Print')
      mark('blackie',-.946,-.207,.467,'BuyPress')
      const entrance=Math.min(t,32)
      mark('the-boss',.89+(32-entrance)*.012,-.256-(32-entrance)*.017,-.48,
        t<32?'Walk':'Apply',t<32?t:t-32)
      prop(table,0,-.02,.749)
      prop(paper,-.354+.25*Math.sin(t*Math.PI/36),.923,.718)
      width=3.36
    }else{
      seat.visible=true
      const patron=mark('the-boss',.399,-.108,-.181,'Sign')
      const runner=mark('blackie',-.695,.102,.347,'Promote')
      prop(table,0,0,.589)
      prop(paper,.116,.943,.508)
      const signing=patron.joint('Hand.R').getWorldPosition(new T.Vector3())
      prop(pen,signing.x-.012,Math.max(.954,signing.y-.088),signing.z+.107)
      pen.rotation.set(-.164,.08,.38)
      prop(hat,-.559,.081,.88)
      const pay=t%72
      if(pay<61){
        const cash=runner.joint('Hand.R').getWorldPosition(new T.Vector3())
        const drop=T.MathUtils.smoothstep(pay,21,34)
        cash.lerp(new T.Vector3(-.559,.201,.88),drop)
        prop(wages,cash.x,cash.y,cash.z+.042*(1-drop))
        wages.rotation.set(.36*(1-drop),.18,Math.sin(2*Math.PI*drop)*.62)
      }
      width=2.69;focus=.893;height=2.18
    }
    camera.aspect=aspect
    camera.position.set(0,focus+.43,Math.max(height,width/aspect)*1.50+.439)
    camera.lookAt(0,focus,0)
    camera.updateProjectionMatrix()
    return {stage:scene,lens:camera}
  }
  return shoot
}
