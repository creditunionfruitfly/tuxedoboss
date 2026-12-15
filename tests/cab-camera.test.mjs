import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,Vector3} from 'three'
import {loadCast} from '../src/cast/library.js'
import {create,step} from '../src/sim.js'
import {startPrint,openDesk,printChoice} from '../src/print/desk.js'
import {taxicab} from '../src/print/cab-stage.js'
import {loadStreetcar} from '../src/loop/scene.js'
import {construct} from '../src/city.js'
import {trip,lease} from '../src/print/homes.js'

test('Cab 38 · both lenses hold the riders, bumpers and canopy through traffic and bends',async t=>{
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},fillText(){},scale(){}
  })})}
  t.after(()=>{delete globalThis.document})
  await Promise.all([loadCast(),loadStreetcar()])
  const scene=new Scene(),{animate,obstacles}=construct(scene)
  const wide=new PerspectiveCamera(61,1280/720,.07,300),phone=new PerspectiveCamera(76,390/844,.07,300)
  const render=taxicab(scene),portrait=taxicab(new Scene())
  const s=create()
  s.cash=45
  startPrint(s)
  openDesk(s)
  for(const id of ['news','copy','rent','offer-0','sign-finch-0','back'])
    assert.ok(printChoice(s,id,s.print.serial))
  const bounds=[[-.63,2.43,.89],[-.26,2.43,.89]]
  for(const side of [-1,1]){
    for(const z of [-1.025,.44])bounds.push([side*.95,2.15,z])
    for(const z of [-2.19,2.19])for(const y of [.4,1.18])bounds.push([side*1.08,y,z])
  }
  for(const to of ['home','stop','home','stop','office']){
    if(to==='home'&&!s.room){
      s.loop.job.end='paper'
      assert.ok(lease(s,'hotel','sign',1))
    }
    assert.ok(trip(s,to))
    let previous
    while(s.print.trip&&s.frame<2000){
      animate(s.frame,s)
      assert.ok(render(s,wide,obstacles)&&portrait(s,phone,obstacles))
      const car=scene.getObjectByName('Courtesy cab 38')
      assert.ok(car.visible)
      car.updateWorldMatrix(true,true)
      if(previous)assert.ok(previous.distanceTo(wide.position)<2,'camera jump at '+s.frame)
      previous=wide.position.clone()
      const local=(actor,joint)=>car.worldToLocal(car.getObjectByName(actor)
        .getObjectByName(joint).getWorldPosition(new Vector3()))
      assert.ok(local('blackie','Head').z>.6)
      assert.ok(local('porter-west','Head').z<.3)
      for(const hand of ['HandL','HandR']){
        const r=local('porter-west',hand).distanceTo(new Vector3(-.373,1.418,-.363))
        assert.ok(Math.abs(r-.194)<.065,'lost steering wheel at '+s.frame)
      }
      for(const cam of [wide,phone]){
        cam.updateMatrixWorld()
        for(const corner of bounds){
          const p=car.localToWorld(new Vector3(...corner)).project(cam)
          assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1,'clip at '+s.frame)
        }
      }
      step(s)
    }
    assert.equal(s.print.trip,null)
    assert.equal(render(s,wide,obstacles),false)
    assert.ok(!scene.getObjectByName('Courtesy cab 38').visible)
  }
  assert.ok(s.frame>1200)
})
