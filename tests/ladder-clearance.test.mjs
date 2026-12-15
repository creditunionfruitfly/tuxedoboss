import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Matrix4,PerspectiveCamera,Ray,Vector3} from 'three'
import {blocks,create,tower,step,use} from '../src/sim.js'
import {loadCast} from '../src/cast/library.js'
import {blackie} from '../src/velvet/blackie.js'
import {cargo} from '../src/hat/scenery.js'
import {extensions} from '../src/loop/grid.js'
import {loadStreetcar} from '../src/loop/scene.js'
import {streetCamera,frameStreet} from '../src/loop/camera.js'
import {bankBlocks} from '../src/river/district.js'
import {clearPose} from '../src/river/clearance.js'
import {poseLanding} from '../src/projector.js'
import {construct,sidewalkHeight} from '../src/city.js'

// Only painted surfaces need a canvas. Use the original skinned meshes.
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){},scale(){},strokeRect(){},fillText(){}
})})}
await Promise.all([loadCast(),loadStreetcar()])
const hero=blackie(new Group()),parcel=cargo(hero)
const hatbox=hero.root.children.at(-1)
const point=name=>hero.joint(name).getWorldPosition(new Vector3())
const near=()=>[]
function project(s){
  const view=streetCamera(s,{near})
  hero.pose(s,s.frame)
  poseLanding(hero,s,view)
  clearPose(hero,s,view)
  parcel(true)
  hero.root.updateMatrixWorld(true)
  return view
}

// Include the projected depth of the elevated track, its carriage beams,
// the signs and the parapets. A point inside the frame can still be hidden.
function streetBoxes(){
  const scene=new Group(),boxes=[],m=new Matrix4()
  construct(scene)
  scene.updateMatrixWorld(true)
  scene.traverseVisible(o=>{
    if(!o.isMesh||o.material.transparent)return
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      if(o.isInstancedMesh)o.getMatrixAt(i,m)
      else m.identity()
      boxes.push(o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(o.matrixWorld)))
    }
  })
  return boxes
}

test('all 31 escapes frame the rig up and down and cross the roof sill in both directions',()=>{
  const lenses=[16/9,390/844,844/390,320/568].map(a=>new PerspectiveCamera(a<1?76:61,a,.07,300))
  const boxes=streetBoxes(),ray=new Ray(),hit=new Vector3()
  let ticks=0
  for(const b of blocks)for(const south of [false,true]){
    if(south&&b===tower)continue
    const edge=south?b.fire:b.ladder,landing=south?b.south:b.landing
    const lane=boxes.filter(o=>o.max.x>=edge.x-.4&&o.min.x<=edge.x+.4&&o.min.z<edge.z+4&&o.max.z>edge.z-4)
    const s=Object.assign(create(),edge,{mode:'play'})
    for(const up of [true,false]){
      use(s)
      assert.equal(s.climb.up,up)
      let last
      while(s.climb){
        const {x,y,z,frame,walk}=s
        const view=project(s)
        const tag=[b.i,south?'south':'north',up?'up':'down',s.climb.t].join(' ')
        assert.equal(view.hide,false,tag)
        assert.deepEqual([s.x,s.y,s.z,s.frame,s.walk],[x,y,z,frame,walk])
        const current=hero.root.position.clone()
        if(last)assert.ok(current.distanceTo(last)<.87,'pop at '+tag)
        if(b.h-y<1.33)assert.ok(current.y>=b.h,'sill at '+tag)
        else assert.ok((point('Hat').z-edge.z)*(south?-1:1)<.075,'brim at '+tag)
        if(b.h-y<.01)assert.equal(current.z,landing.z)
        const joints=['Hat','Head','Chest','Pelvis','Hand.L','Hand.R','Foot.L','Foot.R'].map(point)
        const axis=new Vector3(view.tx-view.x,view.ty-view.y,view.tz-view.z).normalize()
        if(view.near>.07){
          const eye=new Vector3(view.x,view.y,view.z)
          const box=new Box3().setFromObject(hatbox)
          const corner=new Vector3(box.min.x,box.max.y,box.min.z)
          assert.ok(corner.sub(eye).dot(axis)>view.near,'cropped parcel '+tag)
        }
        for(const pt of joints){
          ray.origin.set(view.x,view.y,view.z)
          ray.lookAt(pt)
          ray.origin.addScaledVector(ray.direction,(view.near??.07)/ray.direction.dot(axis))
          for(const o of lane){
            if(o.max.y<pt.y||o.min.y>view.y)continue
            if(ray.intersectBox(o,hit))assert.ok(hit.distanceTo(ray.origin)>=pt.distanceTo(ray.origin)-.02,'hidden '+tag)
          }
        }
        for(const lens of lenses){
          frameStreet(lens,view);lens.updateMatrixWorld()
          for(const joint of joints){
            const p=joint.clone().project(lens)
            assert.ok(Math.abs(p.x)<.86&&Math.abs(p.y)<.86&&Math.abs(p.z)<1,'cropped '+tag)
          }
        }
        last=current
        ticks++
        step(s)
      }
      assert.equal(s.roof,up?b.i:null)
      project(s)
      assert.ok(hero.root.position.distanceTo(last)<.87)
      assert.equal(hero.root.position.y,up?b.h:sidewalkHeight)
      if(up&&b===tower)step(s)
    }
  }
  assert.equal(ticks,5832)
})

function vertices(check){
  const v=new Vector3()
  hero.levels[0].traverse(o=>{
    if(!o.isSkinnedMesh)return
    o.skeleton.update()
    const {position,skinIndex}=o.geometry.attributes
    for(let i=0;i<position.count;i++){
      o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld)
      check(v,o.skeleton.bones[skinIndex.getX(i)].name)
    }
  })
}

test('coat, knees, face, whiskers and cap clear the actual rung depth and cornice on both sides',()=>{
  // This 19 m building spans a complete 17 m phase cycle of the 425 mm rungs.
  const b=blocks[9]
  for(const south of [false,true]){
    const edge=south?b.fire:b.ladder,s=Object.assign(create(),edge,{mode:'play'})
    for(const up of [true,false]){
      use(s)
      let grip=false,stepOn=false
      while(s.climb){
        project(s)
        vertices((v,part)=>{
          const z=(v.z-edge.z)*(south?-1:1)
          if(z<.2355||v.y>=b.h)return
          assert.ok(z<.305,'skin through the projecting cap at '+s.frame)
          // Fingers close around the bar and the tips of the white shoes
          // rest on it. The rest of the suit must remain on the street side.
          if(/^(Hand|Forearm)/.test(part))grip=true
          else if(part.startsWith('Toes'))stepOn=true
          else assert.fail(part+' inside the ladder at '+s.frame)
        })
        step(s)
      }
      assert.ok(grip&&stepOn)
    }
  }
})

test('running, slipping and spinning at the legal wall limit keep the rig outside the pane and piers',()=>{
  for(const [b,trim] of [[blocks[1],.215],[extensions[0],.16],[bankBlocks[0],.063]]){
    for(const [take,t,yaw] of [['Idle',3,0],['Run',3,Math.PI],['Slip',9,0],['Dodge',7,-.54]]){
      const s=Object.assign(create(),{x:b.x+3,z:b.z-(b.d||24)/2-.46,yaw})
      hero.place(s)
      hero.play(take,t)
      clearPose(hero,s)
      hero.root.updateMatrixWorld(true)
      const skin=new Box3()
      vertices(v=>skin.expandByPoint(v))
      assert.ok(skin.max.z<b.z-(b.d||24)/2-trim,take)
      const before=hero.root.position.clone()
      clearPose(hero,s)
      assert.deepEqual(hero.root.position,before)
    }
  }
})
