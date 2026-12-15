import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,PerspectiveCamera,Scene,Vector3} from 'three'
import {create,step,openRoad} from '../src/sim.js'
import {streetCamera,frameStreet} from '../src/loop/camera.js'
import {construct} from '../src/city.js'
import {loadStreetcar} from '../src/loop/scene.js'
import {loadCast} from '../src/cast/library.js'
import {ramps,lower,connections,site,roadHeight} from '../src/river/district.js'
import {sweep} from '../src/hat/camera.js'

// Keep the real bridge masonry, wall openings, overhangs and support beams.
// Only lettering and paint are stubbed, as in the original street lens tests.
async function world(t){
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},fillText(){},scale(){}
  })})}
  t.after(()=>{delete globalThis.document})
  await Promise.all([loadStreetcar(),loadCast()])
  const scene=new Scene(),{animate,obstacles}=construct(scene)
  animate(0,{...create(),x:0,z:-108,y:lower})
  scene.updateMatrixWorld(true)
  const boxes=[]
  scene.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh)return
    o.geometry.computeBoundingBox()
    const m=new Matrix4(),box=new Box3()
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      if(o.isInstancedMesh)o.getMatrixAt(i,m)
      else m.identity()
      const {min,max}=box.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld))
      if(max.y<=lower+.16||min.y>5.4||max.z< -115||min.z> -72)continue
      // A bounding box around a sloping roadway includes all the air above it.
      // Check that surface independently by sampling its signed height.
      if(min.y<lower&&max.z-min.z>24&&max.y<.1)continue
      boxes.push({x:(max.x+min.x)/2,y:(max.y+min.y)/2,z:(max.z+min.z)/2,
        w:max.x-min.x,h:max.y-min.y,d:max.z-min.z})
    }
  })
  assert.ok(boxes.some(b=>b.w>250&&b.z===-108&&b.y> -1),'upper slab')
  assert.ok(boxes.some(b=>b.z===-102&&b.w===12&&b.y<0),'ramp lintel')
  return {obstacles,boxes,animate}
}

const cameras=[new PerspectiveCamera(61,1280/720,.07,300),new PerspectiveCamera(76,390/844,.07,300)]
function check(s,obstacles,boxes,previous){
  const v=streetCamera(s,obstacles,previous)
  const tag=[s.driving?'car':'foot',s.x,s.y,s.z,s.yaw].join(' ')
  assert.ok(!v.hide&&v.y>roadHeight(v.x,v.z,lower)+.35,tag)
  if(v.z<=-102)assert.ok(v.y< -1.2,tag)
  const line={x:s.x-v.x,y:s.y+(s.driving?1.44:1.27)-v.y,z:s.z-v.z}
  for(const b of boxes)if(sweep(v,line,b,.024)<1)assert.fail(tag+' occluded by '+JSON.stringify(b))
  for(const cam of cameras){
    frameStreet(cam,v)
    cam.updateMatrixWorld()
    // Use the panel van envelope, including its tallest rear corners.
    const dx=s.driving?1.1:.24,dz=s.driving?2.18:.16
    for(const x of [-dx,dx])for(const z of [-dz,dz])for(const y of s.driving?[.36,2.52]:[.05,1.78]){
      const p=new Vector3(x,y,z).applyAxisAngle(cam.up,-s.yaw).add(new Vector3(s.x,s.y,s.z)).project(cam)
      assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1,tag+' cropped')
    }
  }
  return v
}

test('Lower Wacker · both lenses clear the ceiling, piers, doors and ramp mouths at 72 headings',async t=>{
  const {boxes,obstacles}=await world(t)
  const s=create()
  for(const driving of [false,true]){
    s.driving=driving
    const r=driving?1.95:.46
    const points=ramps.flatMap(x=>[-6+r,0,6-r].flatMap(dx=>
      [-78.1,-79,-82,-90,-95,-99,-101.5,-102,-103,-105,-108].map(z=>[x+dx,z])))
    for(const x of [-205,-182,-122,-115,-108,-92,-37,-8,0,52,72,
      ...connections.map(p=>p.x),...['pressman','payroll','coal'].map(id=>site(id).x)])
      for(const z of [-113.6+r,-111,-108,-105,-102.55-r,-102-r])points.push([x,z])
    for(const [x,z] of points){
      const y=roadHeight(x,z,lower)
      if(!openRoad(x,z,r,y))continue
      const near=boxes.filter(b=>Math.abs(b.x-x)<9+b.w/2&&Math.abs(b.z-z)<9+b.d/2)
      for(let i=0;i<72;i++){
        Object.assign(s,{x,z,y,yaw:i*Math.PI/36})
        check(s,obstacles,near)
      }
    }
  }
})

test('Move both ways through each portal and return to the normal street lens',async t=>{
  const {boxes,obstacles}=await world(t)
  for(const x of ramps)for(const driving of [false,true])for(const up of [false,true]){
    const s=create(),yaw=up?Math.PI:0,z=up?-109:-73
    Object.assign(s,{mode:'play',driving,x,z,yaw,y:up?lower:0})
    if(driving)Object.assign(s.car,{x,z,yaw,y:s.y})
    let previous
    const near=boxes.filter(b=>Math.abs(b.x-x)<9+b.w/2)
    for(let i=0;i<220&&(up?s.z< -75:s.z> -108);i++){
      step(s,{forward:1})
      const v=check(s,obstacles,near,previous)
      if(previous)assert.ok(Math.abs(previous.y-v.y)<.42,'lens jumped at '+s.z)
      previous=v
    }
    assert.ok(up?s.z>=-75:s.z<=-108)
    assert.equal(s.y,up?0:lower)
    if(up)assert.ok(!previous.fit)
  }
})
