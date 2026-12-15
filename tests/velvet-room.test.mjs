import test from 'node:test'
import assert from 'node:assert/strict'
import {loadCast} from '../src/cast/library.js'
import {Scene} from 'three'
import {spawn,exit,counter,pivot,landing,solids,walkable,buildRoom} from '../src/velvet/room.js'

await loadCast()

test('Velvet Paw · spawn, landing and exit are clear of walls and closed furniture',()=>{
  for(const p of [spawn,exit,landing,counter])assert.ok(walkable(p.x,p.z))
  assert.ok(Math.hypot(spawn.x-exit.x,spawn.z-exit.z)<1.15)
  assert.equal(walkable(pivot.x,pivot.z),false)
  for(const {x,z,w,d} of solids){
    assert.ok(w>0&&d>0)
    assert.equal(walkable(x,z),false)
  }
  for(const [x,z] of [[0,-2.59],[0,.91],[2.21,0],[3.39,0],[5.09,4],[0,4.59],[NaN,0]]){
    assert.equal(walkable(x,z),false)
    assert.equal(walkable(-x,z),false)
  }
})
test('Velvet Paw · walk each 1.1 m bypass strip from threshold to Alma and back',()=>{
  for(const side of [-1,1]){
    for(let x=0;x<=320;x++){
      assert.ok(walkable(side*x/100,spawn.z))
      assert.ok(walkable(side*x/100,counter.z))
    }
    for(let x=225;x<=335;x+=5){
      for(let z=-240;z<=350;z+=5)assert.ok(walkable(side*x/100,z/100))
    }
  }
})

test('Velvet Paw · stage supplies one reusable cast and two independent hat pivots',t=>{
  // Exercise the geometry without opening a browser. Maestro verifies the painted surfaces.
  const noop=()=>{}
  const ctx={
    scale:noop,translate:noop,rotate:noop,save:noop,restore:noop,
    fillRect:noop,strokeRect:noop,beginPath:noop,moveTo:noop,lineTo:noop,
    arc:noop,roundRect:noop,fill:noop,stroke:noop,fillText:noop,
    createRadialGradient:()=>({addColorStop:noop})
  }
  let canvases=0
  globalThis.document={createElement(tag){
    assert.equal(tag,'canvas')
    canvases++
    return {getContext:()=>ctx}
  }}
  t.after(()=>{delete globalThis.document})
  const scene=new Scene()
  const {rack,hats,guards,alma,tin,slip}=buildRoom(scene)
  assert.equal(hats.length,2)
  assert.equal(guards.length,2)
  assert.deepEqual(alma.root.position.toArray(),[0,0,-3.95])
  for(const item of [tin,slip]){
    assert.equal(item.parent,scene)
    assert.equal(item.visible,false)
  }
  assert.equal(canvases,4)
  const count=scene.children.length
  for(let visit=0;visit<20;visit++){
    scene.visible=true
    for(let i=0;i<2;i++){
      const x=(i===0?-1:1)*1.28
      assert.deepEqual(guards[i].root.position.toArray(),[x,0,0])
      assert.deepEqual(hats[i].position.toArray(),[x,1.84,0])
      assert.equal(hats[i].parent,rack)
    }
    rack.rotation.y=Math.PI
    scene.updateMatrixWorld(true)
    assert.ok(Math.abs(hats[0].matrixWorld.elements[12]-1.28)<1e-6)
    assert.ok(Math.abs(hats[1].matrixWorld.elements[12]+1.28)<1e-6)
    rack.rotation.y=0
    scene.visible=false
  }
  assert.equal(canvases,4)
  assert.equal(scene.children.length,count)
})
