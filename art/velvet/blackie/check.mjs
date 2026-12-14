// The only canvas operation in the rig is the stock contact shadow.
import assert from 'node:assert/strict'
import * as T from 'three'
import {blackie} from '../../../src/velvet/blackie.js'
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})}
for(const detail of [12,8]){
  const scene=new T.Scene(),actor=blackie(scene,detail)
  let draws=0,triangles=0
  scene.traverse(o=>{
    if(!o.isMesh)return
    draws++
    triangles+=o.geometry.index.count/3
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  })
  assert.ok(triangles<25000)
  let drift=0
  for(const [strideX,strideZ] of [[0,1],[1,0],[0,-1]]){
    const anchor=new T.Vector3()
    for(let t=0;t<=12;t++){
      const d=.05*t
      actor.pose({x:-strideX*d,z:-strideZ*d,yaw:0,walk:d*2.45,travel:.05,strideX,strideZ},t)
      const paw=actor.feet[0].getWorldPosition(new T.Vector3())
      if(!t)anchor.copy(paw)
      drift=Math.max(drift,paw.distanceTo(anchor))
    }
  }
  assert.ok(drift<.02)
  console.log({detail,draws,triangles,drift})
}
