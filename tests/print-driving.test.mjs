import test from 'node:test'
import {sign,windowTurn} from './print-motor.mjs'
import assert from 'node:assert/strict'
import {Box3,Matrix4,PerspectiveCamera,Raycaster,Scene,Vector3} from 'three'
import {sedan} from '../src/actors.js'
import {loadCast} from '../src/cast/library.js'
import {blackie} from '../src/velvet/blackie.js'
import {poseLanding} from '../src/projector.js'
import {construct} from '../src/city.js'
import {loadStreetcar} from '../src/loop/scene.js'
import {frameStreet,streetCamera} from '../src/loop/camera.js'
import {sweep} from '../src/hat/camera.js'
import {action,blocks,create,dist,openRoad,pratfall,step,target,use} from '../src/sim.js'
import {placeById} from '../src/loop/grid.js'
import {select,settle} from '../src/loop/motor.js'
import {openDesk,printChoice} from '../src/print/desk.js'

// Inspect the drawn meshes independently of the camera collision model. Stub
// the canvas paint, retaining the real sign planes and every instanced fixture.
async function washington(t){
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},fillText(){}
  })})}
  t.after(()=>{delete globalThis.document})
  await loadStreetcar()
  const scene=new Scene()
  const {animate,obstacles}=construct(scene),boxes=[]
  animate(0,create())
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{
    if(!o.isInstancedMesh)return
    o.geometry.computeBoundingBox()
    const m=new Matrix4(),box=new Box3()
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m)
      const {min,max}=box.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld))
      if(min.y>6||max.y<.5||min.z>13||max.z< -13||min.x>13||max.x< -23)continue
      boxes.push({x:(max.x+min.x)/2,y:(max.y+min.y)/2,z:(max.z+min.z)/2,
        w:max.x-min.x,h:max.y-min.y,d:max.z-min.z})
    }
  })
  assert.ok(boxes.some(b=>Math.abs(b.z+4.34)<.001&&b.w>4&&b.d===0),'Motor Works lettering')
  return {scene,obstacles,boxes,animate}
}

function checkFrame(s,world,cameras,previous){
  const v=streetCamera(s,world.obstacles,previous)
  const center={x:s.x-v.x,y:1.34-v.y,z:s.z-v.z}
  const tag='frame '+s.frame+' at '+s.x+', '+s.z
  assert.ok(Math.hypot(center.x,center.y,center.z)>3.8,'camera in the car, '+tag)
  for(const b of world.boxes){
    if(sweep(v,{x:0,y:0,z:0},b,.23)<1||sweep(v,center,b,.02)<1)
      assert.fail('camera or sightline intersects '+JSON.stringify(b)+' at '+tag)
  }
  // With the back wheels under the canopy, test visible rays beginning
  // on the near plane as well as the central ray from the camera itself.
  const eye=new Vector3(v.x,v.y,v.z)
  const gaze=new Vector3(v.tx,v.ty,v.tz).sub(eye).normalize()
  // An edge-on sign can obscure half the car without touching its centre.
  for(const [x,z] of [[0,-1.25],[0,0],[0,1.25],[-.86,0],[.86,0]]){
    const body=new Vector3(x,z===0?1.93:1.26,z).applyAxisAngle(cameras[0].up,-s.yaw)
    body.add(new Vector3(s.x,0,s.z))
    const ray=body.clone().sub(eye)
    const start=eye.clone().addScaledVector(ray,v.near/ray.dot(gaze))
    const delta=body.sub(start)
    for(const b of world.boxes){
      if(sweep(start,delta,b,.005)<1)assert.fail('blocked body at '+[x,z]+' '+JSON.stringify(b)+' '+tag)
    }
  }
  // Project both bumpers, the cabin and the high rear corners of the van.
  // Test against the live projection matrix, including near-plane changes.
  for(const cam of cameras){
    frameStreet(cam,v)
    cam.updateMatrixWorld()
    for(const [y,z] of [[.39,2.04],[.39,-2.04],[1.93,0],[2.52,2.16]]){
      for(const x of [-1.03,1.03]){
        const p=new Vector3(x,y,z).applyAxisAngle(cam.up,-s.yaw).add(new Vector3(s.x,0,s.z))
        p.project(cam)
        assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1,'car cropped, '+tag)
      }
    }
  }
  return v
}

function buyCoupe(){
  const s=create()
  s.mode='play'
  openDesk(s)
  for(const id of ['news','quiet','back'])assert.ok(printChoice(s,id,s.print.serial))
  assert.ok(settle(s,'buy','coupe',0,openRoad))
  step(s);use(s)
  assert.ok(s.driving)
  return s
}

function driveKeys(s,sequence,drive){
  for(const [keys,n] of sequence){
    if(keys==='Space')pratfall(s)
    else drive(n,{forward:keys.includes('W')?1:keys.includes('S')?-1:0,
      turn:keys.includes('A')?-1:keys.includes('D')?1:0})
  }
}

test('State → Washington · drive to the print window, reverse under Motor Works and pull away',async t=>{
  const world=await washington(t)
  const cameras=[new PerspectiveCamera(61,1280/720,.07,300),new PerspectiveCamera(76,390/844,.07,300)]
  // Same drag distances and controls as the browser route, then vary the last turn.
  for(const turn of [206,188,198,212,220,'keyboard']){
    const s=buyCoupe()
    let prev
    function drive(n,input){
      for(let i=0;i<n;i++){
        step(s,input)
        const v=checkFrame(s,world,cameras,prev)
        if(prev&&input.forward===-1)
          assert.ok(Math.hypot(v.x-prev.x,v.y-prev.y,v.z-prev.z)<.65,'reverse camera jump at tick '+s.frame)
        prev=v
      }
    }
    if(turn==='keyboard'){
      // Back off the curb, brake, arc past the sedan and coast into the turn.
      driveKeys(s,windowTurn,drive)
    }else{
      drive(1,{look:-187*.008})
      drive(24,{forward:1})
      pratfall(s)
      drive(1,{look:-turn*.008})
      drive(9,{forward:1})
    }
    assert.ok(s.x< -10&&s.x> -12&&s.z>3.8&&s.speed<0,'bounced off print window')
    drive(30,{forward:-1})
    assert.ok(s.z< -3.9,'reversed up to Motor Works')
    const exit=structuredClone(s)
    use(exit)
    assert.ok(!exit.driving)
    // A wall can require a wider walking view too. Switching directly from
    // a compressed driving shot must match a fresh on-foot projection.
    const foot=streetCamera(exit,world.obstacles)
    assert.equal(foot.hide,false)
    for(const cam of cameras){
      const fresh=new PerspectiveCamera(cam.fov,cam.aspect,.07,300)
      frameStreet(fresh,foot)
      frameStreet(cam,foot)
      assert.equal(cam.near,.07)
      assert.deepEqual(cam.projectionMatrix,fresh.projectionMatrix)
      frameStreet(cam,streetCamera({...exit,x:0,z:0,yaw:0},world.obstacles))
      assert.deepEqual([cam.near,cam.zoom],[.07,1])
    }
    drive(19,{forward:1})
    assert.ok(s.z>2,'pulled clear again')
  }
})

test('eastbound beside Motor Works · clear both sign faces and ease out past the canopy',async t=>{
  const world=await washington(t),s=buyCoupe()
  const cameras=[new PerspectiveCamera(61,1324/780,.07,300),new PerspectiveCamera(76,390/844,.07,300)]
  let previous
  function drive(n,input){
    for(let i=0;i<n;i++){
      step(s,input)
      const view=checkFrame(s,world,cameras,previous)
      if(previous&&input.forward===-1){
        const travel=Math.hypot(view.x-previous.x,view.y-previous.y,view.z-previous.z)
        assert.ok(travel<.95,'jump of '+travel+' m on tick '+s.frame)
      }
      previous=view
    }
  }
  drive(1,{look:-187*.008})
  drive(20,{forward:1});pratfall(s)
  drive(1,{look:187*.008})
  drive(16,{forward:1});pratfall(s)
  drive(1,{look:199*.008})
  drive(2,{forward:1})
  const hotel=placeById('hotel')
  assert.equal(Math.round(Math.hypot(s.x-hotel.x,s.z-hotel.z)),202)
  assert.ok(s.x< -7&&s.x> -7.1&&s.z< -4&&Math.sin(s.yaw)>.99)
  drive(5,{forward:1})
  drive(50,{forward:-1})
  assert.ok(s.x< -19)
  assert.ok(Math.hypot(previous.x-s.x,previous.z-s.z)>7,'normal chase restored')
})

test('Motor Works · keyboard turn to the 202 m sign angle, then reverse west to Dearborn',async t=>{
  const world=await washington(t),s=buyCoupe()
  const lenses=[new PerspectiveCamera(61,1324/780,.07,300),new PerspectiveCamera(76,390/844,.07,300)]
  let previous
  function drive(n,input){
    for(let i=0;i<n;i++){
      step(s,input)
      previous=checkFrame(s,world,lenses,previous)
    }
  }
  driveKeys(s,sign,drive)
  const hotel=placeById('hotel')
  assert.equal(s.toast,'Mind the paint!')
  assert.equal(Math.round(Math.hypot(s.x-hotel.x,s.z-hotel.z)),202)
  // The compass rounds to whole metres. The old side panel fills the
  // left half of the frame only over a much narrower range of poses.
  assert.ok(Math.hypot(s.x+7.161,s.z+3.935)<.01&&Math.abs(s.yaw-1.609)<.001)
  pratfall(s)
  drive(50,{forward:-1})
  assert.ok(s.x< -22&&previous.arm>7,'chase view did not return near Dearborn')
})

test('Print Room · get out, turn beside the parked coupé, hold facing west and board again',async t=>{
  const world=await washington(t),s=buyCoupe()
  const lenses=[new PerspectiveCamera(61,1288/764,.07,300),new PerspectiveCamera(76,390/844,.07,300)]
  let view
  driveKeys(s,windowTurn,(n,input)=>{
    for(let i=0;i<n;i++){
      step(s,input)
      view=streetCamera(s,world.obstacles,view)
    }
  })
  pratfall(s)
  assert.ok(s.z>3.9&&s.x< -10&&s.toast==='Mind the paint!')
  const car=sedan(new Scene(),'coupe')
  car.position.set(s.car.x,0,s.car.z)
  car.rotation.y=-s.car.yaw
  car.updateMatrixWorld(true)
  use(s)
  const {x,z}=s
  // The roof can cover Blackie even with his mesh visible and entirely
  // inside the frustum. Test each sightline against the drawn car.
  for(let i=0;i<18;i++){step(s);view=streetCamera(s,world.obstacles,view)}
  const heights=new Map()
  function onFoot(n){
    assert.equal(action(s),'Drive Club coupé')
    assert.deepEqual([s.x,s.z],[x,z])
    const last=view
    view=streetCamera(s,world.obstacles,last)
    assert.ok(!view.hide)
    const eye=new Vector3(view.x,view.y,view.z)
    assert.ok(eye.distanceTo(last)<.8,'jump during turn at '+n)
    const samples=[[0,1.91],[0,.19],[-.31,1.15],[.31,1.15]].map(([a,y])=>
      new Vector3(x+a*Math.cos(s.yaw),y,z+a*Math.sin(s.yaw)))
    for(const point of samples){
      const delta=point.clone().sub(eye)
      const ray=new Raycaster(eye,delta.clone().normalize(),.07,delta.length())
      assert.equal(ray.intersectObject(car).length,0,'parked car at '+n+' ticks, height '+point.y)
    }
    for(const cam of lenses){
      frameStreet(cam,view);cam.updateMatrixWorld()
      const projected=samples.map(p=>p.clone().project(cam))
      for(const p of projected)
        assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1,'cropped at '+n)
      const [head,feet]=projected,height=(head.y-feet.y)/2
      assert.ok(height>.22&&Math.abs(height-(heights.get(cam)??height))<.05,'zoom at '+n)
      heights.set(cam,height)
    }
  }
  for(let n=1;n<=19;n++){step(s,{turn:1});onFoot(n)}
  assert.ok(Math.abs(s.yaw+1.37)<.01)
  for(let n=1;n<=48;n++){step(s);onFoot('idle '+n)}
  const walk=structuredClone(s)
  // Continue the turn with a different title selected. The parked
  // coupé remains an obstacle and E still boards the nearest vehicle.
  assert.ok(select(s,'boss'))
  for(let n=20;n<=86;n++){step(s,{turn:1});onFoot(n)}
  use(s)
  assert.equal(action(s),'Leave Club coupé')
  for(let n=0;n<=30;n++){
    if(n)step(s,{forward:-1})
    view=checkFrame(s,world,lenses,view)
  }
  assert.ok(s.z< -3.9)
  for(let n=0;n<30;n++)step(walk,{forward:1})
  assert.ok(streetCamera(walk,world.obstacles).arm>3.8,'walking view did not recover')
})

test('Dearborn & Washington · walk from the parked coupé, descend 19 m and stand clear of the rungs and prompt',async t=>{
  const {scene,animate,obstacles}=await washington(t),s=buyCoupe()
  await loadCast()
  const hero=blackie(new Scene())
  const lenses=[new PerspectiveCamera(61,1288/764,.07,300),new PerspectiveCamera(76,390/844,.07,300)]
  let view
  function play(n,input){
    for(let i=0;i<n;i++){
      step(s,input)
      view=streetCamera(s,obstacles,view)
    }
  }
  driveKeys(s,windowTurn,play)
  pratfall(s)
  use(s);play(18);play(19,{turn:1});play(48)
  assert.equal(action(s),'Drive Club coupé')
  play(23,{forward:1});play(1)
  assert.equal(action(s),'Climb up')
  use(s);play(57)
  const roof=blocks[s.roof]
  assert.equal(roof.h,19)
  assert.equal(action(s),'Climb down')
  use(s);play(56)
  assert.ok(s.climb)
  for(let n=0;n<=96;n++){
    play(1)
    assert.equal(action(s),'Climb up')
    assert.equal(dist(s,roof.ladder),0)
    assert.equal(Math.round(dist(s,target(s))),41)
    assert.equal(view.hide,false)
    animate(s.frame,s)
    hero.pose(s,s.frame)
    poseLanding(hero,s,view)
    const joints=[hero.head,hero.body,...hero.feet].map(j=>j.getWorldPosition(new Vector3()))
    for(const cam of lenses){
      frameStreet(cam,view);cam.updateMatrixWorld()
      const [head,waist,...feet]=joints.map(p=>p.clone().project(cam))
      for(const point of [head,waist,...feet])assert.ok(Math.abs(point.x)<.9&&Math.abs(point.z)<1)
      assert.ok(head.y>waist.y+.14&&head.y<.8,'cap-only shot at '+n)
      for(const foot of feet){
        assert.ok(waist.y>foot.y+.19&&foot.y>-.52,'feet cropped or behind prompt at '+n)
      }
    }
    if(n===0||n===48||n===96){
      scene.updateMatrixWorld(true)
      const eye=lenses[0].position
      for(const point of joints){
        const delta=point.clone().sub(eye)
        const ray=new Raycaster(eye,delta.clone().normalize(),.07,delta.length())
        assert.equal(ray.intersectObject(scene).length,0,'blocked joint at '+n+' · '+point.toArray())
      }
    }
  }
  play(24,{forward:1})
  assert.equal(view.landing,null)
  hero.pose(s,s.frame)
  poseLanding(hero,s,view)
  assert.equal(hero.root.position.y,0)
})

test('diagonally parked van · keep the normal following distance when walking up to its side',async t=>{
  const {obstacles}=await washington(t)
  const s=Object.assign(create(),{mode:'play',x:0,z:0,yaw:Math.PI/4})
  s.loop.garage.selected='van'
  s.car={x:3*Math.SQRT1_2,z:-3*Math.SQRT1_2,yaw:-Math.PI/4}
  for(let n=0;n<=6;n++){
    if(n)step(s,{forward:1})
    assert.ok(streetCamera(s,obstacles).arm>3.8,'lens pulled in on approach at '+n)
  }
  assert.equal(action(s),'Drive Panel van')
  s.yaw+=Math.PI
  const view=streetCamera(s,obstacles)
  assert.ok(view.arm>0&&view.arm<.4,'shorten toward the van only when facing away')
})

test('Franklin · streamed storefronts add and retire their camera bounds with the meshes',async t=>{
  const {obstacles,animate}=await washington(t)
  const hotel=placeById('hotel'),state=create()
  const count=()=>obstacles.near(hotel).size
  const base=count()
  animate(1,{...state,...hotel})
  const loaded=count()
  assert.ok(loaded>base)
  animate(2,state)
  assert.equal(count(),base)
  animate(3,{...state,...hotel})
  assert.equal(count(),loaded)
})
