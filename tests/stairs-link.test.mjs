import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Raycaster} from 'three'
import {create,use,step} from '../src/sim.js'
import {capture,restore} from '../src/hat/mark.js'
import {loadCast} from '../src/cast/library.js'
import {linkStage} from '../src/river/link.js'
import {lower,connections} from '../src/river/district.js'
import {tickLink} from '../src/river/rooms.js'

function enter({x,z,id},y){
  const s=Object.assign(create(),{mode:'play',x,z,y})
  use(s)
  assert.equal(s.room,'link')
  assert.equal(s.link.id,id)
  return s
}

test('all eight Wacker connections work from either deck and retain the last movement through a reload',()=>{
  assert.equal(connections.length,8)
  for(const door of connections)for(const y of [lower,0]){
    const forward=y===0?-1:1
    let s=enter(door,y)
    if(door.id==='stairs'){
      for(let n=0;n<48;n++)step(s,{forward})
      assert.equal(s.y,lower/2)
      step(s,{forward:-forward})
      const mark=structuredClone(s.link)
      for(let n=0;n<48;n++)step(s)
      assert.deepEqual(s.link,mark)
      s=restore(capture(s))
      assert.equal(s.link.dir,-forward)
      for(let n=0;n<47;n++)step(s,{forward:-forward})
      assert.equal(s.room,null)
      assert.equal(s.y,y)
      step(s);use(s)
    }
    const ticks=door.id==='stairs'?96:129
    for(let n=0;n<ticks;n++){
      if(n===15||n===69)s=restore(capture(s))
      assert.equal(s.room,'link')
      step(s,{forward})
    }
    assert.equal(s.room,null)
    assert.equal(s.y,y===0?lower:0)
    assert.equal(s.x,door.x)
    assert.equal(s.stock,3)
  }
})

test('a blocked Wacker landing holds on the correct deck and retries cleanly after a save',()=>{
  for(const door of connections.slice(0,2))for(const y of [lower,0]){
    let s=enter(door,y)
    const input={forward:y===0?-1:1,run:true}
    const ticks=door.id==='stairs'?48:129
    for(let i=1;i<ticks;i++)step(s,input)
    const destination=y===0?lower:0
    for(let i=0;i<6;i++){
      tickLink(s,input,(_x,_z,deck)=>{
        assert.equal(deck,destination)
        return false
      })
      assert.ok(s.y===destination)
      assert.equal(s.room,'link')
    }
    s=restore(capture(s))
    step(s,input)
    assert.equal(s.room,null)
    assert.equal(s.y,destination)
    assert.equal(s.x,door.x)
  }
})

// Only lettering and the actor shadow use a canvas. Use the real geometry,
// camera, rig and armature, including the opening and closing freight gate.
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){},scale(){},strokeRect(){},fillText(){}
})})}
test('Wacker cutaway keeps Blackie on the floor and unobstructed at every tick in both directions',async()=>{
  await loadCast()
  const project=linkStage()
  for(const door of connections.slice(0,2))for(const y of [lower,0]){
    const s=enter(door,y)
    const ticks=door.id==='stairs'?96:129
    for(let n=0;n<ticks;n++){
      const mark=capture(s)
      const {stage,lens}=project(s,16/9)
      stage.updateMatrixWorld(true)
      const hero=stage.getObjectByName('blackie')
      const visible=stage.children.filter(o=>o!==hero&&o.visible&&!o.isLight)
      const eye=lens.getWorldDirection(new Vector3()).negate()
      const point=name=>hero.getObjectByName(name).getWorldPosition(new Vector3())
      const tag=door.id+' from '+y+' at '+n
      for(const name of ['Hat','Head','Chest','Pelvis','FootL','FootR']){
        const ray=new Raycaster(point(name),eye,.02,21)
        assert.equal(ray.intersectObjects(visible).length,0,name+' hidden on '+tag)
      }
      const planted=point(Math.round(s.link.t/3)%2?'FootR':'FootL')
      const floor=new Raycaster(planted,new Vector3(0,-1,0),0,.1).intersectObjects(visible)[0]
      assert.ok(floor&&Math.abs(floor.distance-.056)<.001,'paw off tread on '+tag)
      for(const aspect of [16/9,390/844,844/390,320/568]){
        project(s,aspect)
        for(const name of ['Hat','Head','FootL','FootR']){
          const p=point(name).project(lens)
          assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.9&&Math.abs(p.z)<1,name+' clipped on '+tag)
        }
      }
      assert.equal(capture(s),mark)
      step(s,{forward:y===0?-1:1})
    }
  }
})
