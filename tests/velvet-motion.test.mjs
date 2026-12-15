import test from 'node:test'
import assert from 'node:assert/strict'
import {loadCast,performer} from '../src/cast/library.js'
import {Box3,Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {blackie} from '../src/velvet/blackie.js'
import {spawn,counter,landing,exit} from '../src/velvet/room.js'
import {begin,enter,leave,receipt,updateAct,velvetState} from '../src/velvet/state.js'
import {frameRoom,poseRoom} from '../src/velvet/motion.js'

await loadCast()

function cast(test){
  // Only the contact shadow needs canvas. Exercise each actual performance rig.
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  test.after(()=>{delete globalThis.document})
  const scene=new Scene(),actor=name=>performer(scene,name,1)
  const hero=blackie(scene,8),rack=new Group()
  const hats=[-1,1].map(side=>{
    const h=new Group()
    h.position.set(1.28*side,1.84,0)
    rack.add(h)
    return h
  })
  const set={rack,hats,guards:[actor('porter-west'),actor('porter-east')],alma:actor('alma'),tin:new Group(),slip:new Group()}
  const s={...velvetState(),mode:'play',roof:null,frame:0,orders:[false,false],stock:3,pts:0}
  enter(s,spawn)
  const sample=()=>{
    const before=structuredClone(s)
    hero.pose(s,s.frame)
    poseRoom(set,hero,s)
    assert.deepEqual(s,before)
  }
  const tick=(hooks={})=>{s.frame++;updateAct(s,hooks);sample()}
  return {s,hero,set,tick,sample}
}
const world=node=>node.getWorldPosition(new Vector3())

test('half-turn clears the crouch and plants both paws through contact and recovery',t=>{
  const {s,hero,set,tick,sample}=cast(t)
  Object.assign(s,landing)
  begin(s,'spin')
  sample()
  const feet=hero.feet.map(world)
  const waist=hero.body.position.clone()
  for(let frame=1;frame<=36;frame++){
    tick()
    for(let i=0;i<2;i++)assert.ok(world(hero.feet[i]).distanceTo(feet[i])<1e-6)
    if(frame===11){
      const hat=world(set.hats[0])
      assert.ok(Math.abs(hat.z-landing.z)<.04)
      hero.root.updateMatrixWorld(true)
      const bounds=new Box3().setFromObject(hero.levels[1],true)
      assert.ok(bounds.max.y>1&&bounds.max.y<hat.y-.1)
    }
    if(frame===16){
      assert.equal(s.events.at(-1).type,'contact')
      assert.equal(world(set.hats[0]).x,1.28)
      assert.equal(world(set.hats[0]).y,1.84)
    }
  }
  assert.equal(s.act,null)
  assert.equal(set.rack.rotation.y,Math.PI)
  assert.ok(Math.abs(hero.body.rotation.x)<1e-7)
  assert.ok(hero.body.position.distanceTo(waist)<1e-6)
  leave(s,{x:3.3,z:-29.5});enter(s,spawn);sample()
  assert.equal(set.rack.rotation.y,0)
})

test('both tip sequences, interruption and blocked landing are reversible without moving Blackie',t=>{
  const {s,hero,set,tick,sample}=cast(t)
  for(const side of [-1,1]){
    Object.assign(s,{x:side*2.8,z:0})
    begin(s,'spin',side===1)
    if(side===1){tick();tick({interrupt:true})}
    assert.equal(s.act.kind,'bypass')
    const first=side<0?0:1
    for(let f=1;f<=18;f++){
      tick()
      if(f===4)assert.ok(set.hats[first].rotation.x>.4&&set.hats[1-first].rotation.x===0)
      if(f===9)assert.ok(set.hats[1-first].rotation.x>.4)
      assert.equal(set.rack.rotation.y,0)
      assert.equal(hero.root.position.x,s.x)
      assert.ok(Math.abs(hero.legs[0].parent.rotation.x)<1e-7)
    }
    assert.ok(set.hats.every(h=>!h.rotation.x&&h.position.y===1.84))
    leave(s,{x:3.3,z:-29.5});enter(s,spawn);sample()
  }
})

test('tin precedes the confirmed receipt, refusal leaves no slip, repeating a frame does no work',t=>{
  const {s,set,tick,sample}=cast(t)
  for(const accepted of [false,true]){
    Object.assign(s,counter)
    begin(s,'trade')
    const pay=()=>{
      if(!accepted)return false
      s.orders[0]=true;s.stock--
      return receipt(s,'Blackie')
    }
    for(let f=1;f<=30;f++){
      tick({pay})
      const {tin,slip}=set
      assert.equal(tin.visible,f<14)
      assert.equal(slip.visible,accepted&&f>=14&&f<30)
      if(f===5)assert.ok(Math.abs(tin.position.y-.16-1.05)<1e-6)
      if(f===13)assert.ok(tin.position.z<-3.4)
      if(accepted&&f===24)assert.ok(slip.position.z>-3)
      const snapshot=[tin.position.clone(),slip.position.clone()]
      sample()
      assert.deepEqual([tin.position,slip.position],snapshot)
    }
  }
  assert.equal(s.events.filter(e=>e.type==='receipt').length,1)
})

test('one fixed camera covers exit, bar, aisles, porters and the lifted rack at four aspect ratios',()=>{
  for(const aspect of [1280/720,390/844,844/390,320/568]){
    const camera=new PerspectiveCamera()
    frameRoom(camera,aspect,{act:null})
    camera.updateMatrixWorld()
    assert.ok(camera.near>=.05&&camera.position.z>5)
    const first=camera.matrixWorld.clone()
    for(const p of [exit,spawn,counter,{x:0,z:-3.95},{x:1.28,z:0},{x:2.8,z:0},
      {x:3.2,z:3.5},{x:3.2,z:-2.4},{x:5.08,z:4.58}]){
      for(const side of [-1,1])for(const y of [0,p.z===0?2.74:2.1]){
        const v=new Vector3(p.x*side,y,p.z).project(camera)
        assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<1)
      }
    }
    frameRoom(camera,aspect,{act:{kind:'spin',t:11}})
    camera.updateMatrixWorld()
    assert.deepEqual(camera.matrixWorld,first)
  }
})
