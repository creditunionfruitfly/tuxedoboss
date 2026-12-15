// The only canvas operation in the rig is the stock contact shadow.
import assert from 'node:assert/strict'
import * as T from 'three'
import {loadCast} from '../../../src/cast/library.js'
import {blackie} from '../../../src/velvet/blackie.js'
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})}
await loadCast()
for(const [level,limit] of [65000,25000,8000].entries()){
  const scene=new T.Scene(),actor=blackie(scene)
  actor.lod(level)
  let draws=0,triangles=0
  scene.traverseVisible(o=>{
    if(!o.isMesh)return
    draws++
    triangles+=o.geometry.index.count/3
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  })
  assert.ok(triangles<limit)
  let drift=0
  for(const [strideX,strideZ,length,travel=.05] of [[0,1,1.71],[1,0,1.04],[-1,0,1.04],[0,-1,1.34],[.6,.8,1.71],[0,1,2.36,.35]]){
    const anchors=[]
    for(let t=0;t<=240;t++){
      const d=.015*t
      actor.pose({x:-strideX*d,z:-strideZ*d,yaw:0,walk:d*2.45,travel,strideX,strideZ},t)
      const paws=actor.feet.map(p=>p.getWorldPosition(new T.Vector3()))
      assert.ok(paws[0].distanceTo(paws[1])>=.265)
      for(let i=0;i<2;i++){
        if((d/length+(1-i)*.5)%1>(travel>.27?.31:strideZ===0?.27:.43)){anchors[i]=null;continue}
        anchors[i]??=paws[i].clone()
        drift=Math.max(drift,paws[i].distanceTo(anchors[i]))
      }
    }
  }
  console.log({level,draws,triangles,drift})
  assert.ok(drift<.02)
}
