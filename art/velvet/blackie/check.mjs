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
  for(const [strideX,strideZ] of [[0,1],[1,0],[-1,0],[0,-1],[.6,.8]]){
    const anchors=[]
    for(let t=0;t<=240;t++){
      const d=.015*t
      actor.pose({x:-strideX*d,z:-strideZ*d,yaw:0,walk:d*2.45,travel:.05,strideX,strideZ},t)
      const paws=actor.feet.map(p=>p.getWorldPosition(new T.Vector3()))
      assert.ok(paws[0].distanceTo(paws[1])>=.265)
      for(let i=0;i<2;i++){
        if((d/1.56+i*.5)%1>.43){anchors[i]=null;continue}
        anchors[i]??=paws[i].clone()
        drift=Math.max(drift,paws[i].distanceTo(anchors[i]))
      }
    }
  }
  assert.ok(drift<.02)
  console.log({detail,draws,triangles,drift})
}
