import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {loadCast} from '../src/cast/library.js'
import {companyStage} from '../src/river/company.js'
import {businesses} from '../src/river/district.js'
import {riverGag,shopFloor} from '../src/river/rooms.js'
import {beginRiver,storySchedule} from '../src/river/story.js'
import {create} from '../src/sim.js'

// Use the original WebGL geometry, rigs and lights. Only font rasterization
// and contact-shadow paint need a browser.
test('Twenty shop stages keep both doors and the counter visible through the shift and counter trick',async t=>{
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){},scale(){},strokeRect(){},fillText(){}
  })})}
  t.after(()=>{delete globalThis.document})
  await loadCast()
  const draw=companyStage(),shops=businesses.filter(p=>p.inside)
  assert.equal(shops.length,20)
  for(const p of shops){
    const s=Object.assign(create(),{room:'river',mode:'play',shopId:p.id,z:-1.4,free:true})
    beginRiver(s)
    for(const aspect of [1280/720,390/844,844/390,320/568]){
      const {stage,lens}=draw(s,aspect),set=stage.getObjectByName(p.id+' shop')
      set.updateMatrixWorld(true)
      assert.equal(stage.children.filter(o=>o.name.endsWith(' shop')&&o.visible).length,1)
      for(const [x,z] of [[0,3.63],[0,-1.68],[4.6,-2.65],[-5.6,3.91],[5.6,-3.26]]){
        for(const y of [.07,2]){
          const v=new Vector3(x,y,z).project(lens)
          assert.ok(Math.abs(v.x)<.93&&Math.abs(v.y)<.93&&Math.abs(v.z)<1,p.id+' crop')
        }
      }
      if(aspect!==1280/720)continue
      const dir=lens.getWorldDirection(new Vector3()).negate()
      for(const x of [-5.6,-5.3,-4.9,-4.5,-4.2,-3.66,0,3.66,4.2,4.5,4.9,5.3,5.6])
        for(const z of [-3.25,-2.61,-1.621,-1.1,.2,1.5,3.87]){
          if(!shopFloor(x,z))continue
          for(const y of [.96,1.55]){
            const hits=new Raycaster(new Vector3(x,y,z),dir,0,10).intersectObject(set)
            assert.equal(hits.length,0,[p.id,x,y,z].join(' '))
          }
        }
    }
    riverGag(s)
    let rest
    for(const tick of [0,4,10,17,20,29,36,720]){
      s.frame=tick;s.dodge=Math.max(16-tick,0)
      const before=JSON.stringify(s),{stage}=draw(s,16/9)
      const jump=stage.getObjectByName('Flying '+p.kind)
      if(!tick)rest=jump.position.clone()
      if(tick===10)assert.ok(jump.position.y>2.75)
      if(tick>=36)assert.ok(jump.position.equals(rest))
      const scheduled=storySchedule(s,p.id)
      if(scheduled)assert.ok(stage.getObjectByName(scheduled.actor).visible)
      assert.equal(JSON.stringify(s),before)
    }
  }
})
