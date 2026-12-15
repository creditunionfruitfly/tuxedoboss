import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Scene,Vector3} from 'three'
import {construct} from '../src/city.js'
import {create} from '../src/sim.js'
import {loadCast} from '../src/cast/library.js'
import {bounds} from '../src/loop/grid.js'
import {loadStreetcar} from '../src/loop/scene.js'
import {bankStreets,lower} from '../src/river/district.js'

// Raycast the visible surface of each instance. A distant skyline, a shadow or
// the river below an absent road must never count as pavement.
function perimeter(scene){
  scene.updateMatrixWorld(true)
  const surfaces=[]
  scene.traverseVisible(o=>{
    if(o.isMesh&&!o.isSkinnedMesh&&o.material.visible&&!o.material.transparent)surfaces.push(o)
  })
  return (x,z,y=0,side=0)=>{
    // The quays face the channel, 21 m either side of its centerline.
    const ray=side
      ?new Raycaster(new Vector3(x,y,z),new Vector3(0,0,side),19,22)
      :new Raycaster(new Vector3(x,y+.6,z),new Vector3(0,-1,0),0,1.6)
    assert.ok(ray.intersectObjects(surfaces,false).length,
      `open ${side?'quay face':'surface'} at x=${x} z=${z} y=${y} direction=${side}`)
  }
}

test('street, quay and river surfaces continue past both bridges and all four corners',async t=>{
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},fillText(){},scale(){}
  })})}
  t.after(()=>{delete globalThis.document})
  await Promise.all([loadStreetcar(),loadCast()])
  const scene=new Scene(),{animate}=construct(scene)
  let frame=0
  function visit(x,z){
    animate(frame++,{...create(),x,z})
    return perimeter(scene)
  }
  for(const sign of [1,-1]){
    const edge=sign===1?bounds.right:bounds.left,avenue=edge-6*sign
    const ground=visit(avenue,-72)
    for(const d of [.25,12,55]){
      const x=edge+sign*d
      for(const z of [-72,-78.2,-90,-101.8,-102.2,-108,-113.8])ground(x,z)
      if(d<=12)ground(x,-108,lower)
    }
    const river=visit(avenue,-135)
    for(const d of [12,55,85]){
      const x=edge+sign*d
      for(const z of [-154,-135,-116])river(x,z,-8.52)
      for(const side of [-1,1])river(x,-135,lower-.6,side)
    }
    for(const end of [-1,1]){
      const limit=end===1?bounds.bottom:bankStreets[0]-6
      const corner=visit(avenue,limit-6*end)
      for(const d of [.25,12,55]){
        for(const z of end===1?[0,117,207]:[-156.2,-162,-198,-234])corner(edge+sign*d,z)
        corner(edge+sign*d,limit+end*d)
        corner(avenue,limit+end*d)
        corner(avenue-sign*100,limit+end*d)
      }
    }
    // Return from Van Buren through the old wharf culling threshold.
    const approach=visit(avenue,-18)
    approach(edge+sign*12,-120,-8.52)
    const reloaded=visit(avenue,-72)
    reloaded(edge+sign,-90)
  }
})
