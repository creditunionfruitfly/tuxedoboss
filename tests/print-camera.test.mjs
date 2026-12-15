import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Matrix4,Mesh,PlaneGeometry,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {poseLanding} from '../src/projector.js'
import {loadCast} from '../src/cast/library.js'
import {blackie} from '../src/velvet/blackie.js'
import {construct} from '../src/city.js'
import {loadStreetcar} from '../src/loop/scene.js'
import {action,blocks,create,depot,dist,openRoad,pratfall,step,target,tower,use,wrap} from '../src/sim.js'
import {openDesk,printCard,printChoice} from '../src/print/desk.js'
import {curb,settle} from '../src/loop/motor.js'
import {placeById} from '../src/loop/grid.js'
import {streetCamera,cameraGrid,frameStreet} from '../src/loop/camera.js'
import {address} from '../src/loop/scene.js'
import {washington} from '../src/hat/district.js'
import {sweep} from '../src/hat/camera.js'

// Instantiate the actual doorway fixtures. Only the lettering texture needs a DOM.
function obstacles(door){
  const stage=new Group(),boxes=[]
  function sign(parent,label,x,y,z,yaw,w,h){
    const panel=new Mesh(new PlaneGeometry(w,h))
    panel.position.set(x,y,z);panel.rotation.y=yaw
    parent.add(panel)
  }
  if(door.id==='finch')washington(stage,sign,255)
  else address(stage,sign,door)
  stage.updateMatrixWorld(true)
  stage.traverse(o=>{
    if(!o.isMesh)return
    o.geometry.computeBoundingBox()
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      const matrix=new Matrix4()
      if(o.isInstancedMesh)o.getMatrixAt(i,matrix)
      const {min,max}=new Box3().copy(o.geometry.boundingBox).applyMatrix4(matrix.premultiply(o.matrixWorld))
      const x=(min.x+max.x)/2,z=(min.z+max.z)/2
      if(Math.hypot(door.x-x,door.z-z)>4||max.y<.35)continue
      boxes.push({x,y:(min.y+max.y)/2,z,w:max.x-min.x,h:max.y-min.y,d:max.z-min.z})
    }
  })
  assert.ok(boxes.length>20&&boxes.some(b=>b.y>3)&&boxes.some(b=>b.w>1.5&&b.d>1.5))
  const grid=cameraGrid()
  grid.add(stage)
  return {boxes,grid}
}
function streetLenses(){
  return [new PerspectiveCamera(61,1324/780,.07,300),new PerspectiveCamera(76,390/844,.07,300)]
}
function checkBlackie(cam,x,z,yaw,limitX,tag){
  for(const [across,y] of [[0,.06],[-.31,1.05],[.31,1.05],[0,2.02]]){
    const p=new Vector3(x+across*Math.cos(yaw),y,z+across*Math.sin(yaw)).project(cam)
    assert.ok(Math.abs(p.y)<.93&&Math.abs(p.x)<limitX&&Math.abs(p.z)<1,'cropped at '+tag)
  }
}
for(const [id,nx,nz] of [['finch',1,0],['hotel',-1,0],['flats',0,-1]]){
  test(id+' · sweep both sides of the doorway and the recalled-car approach under all camera headings',()=>{
    const door=placeById(id),{boxes,grid}=obstacles(door)
    const cameras=streetLenses()
    let poses=0
    for(const driving of [false,true]){
      for(const along of [-6,-4,-2,-1.6,0,1.6,2,4,6]){
        for(const away of [-.97,-.89,-.82,-.55,0,.65,1.25,2.5,4,6,8]){
          const x=door.x+nx*away-nz*along,z=door.z+nz*away+nx*along
          if(!openRoad(x,z,driving?1.95:.46))continue
          for(let j=0;j<72;j++){
            const yaw=j*Math.PI/36
            const v=streetCamera({x,y:0,z,yaw,driving,roof:null},grid)
            assert.ok([v.x,v.y,v.z,v.tx,v.ty,v.tz].every(Number.isFinite))
            const aim={x:x-v.x,y:(driving?1.34:1.18)-v.y,z:z-v.z}
            for(const b of boxes){
              // Near-plane clearance and an unobstructed segment to the actor.
              if(sweep(v,{x:0,y:0,z:0},b,.23)!==1||sweep(v,aim,b,.015)!==1)
                assert.fail(JSON.stringify({id,driving,along,away,j,v,b}))
            }
            if(!driving&&away<0){
              assert.equal(v.hide,false)
              for(const cam of cameras){
                frameStreet(cam,v);cam.updateMatrixWorld()
                checkBlackie(cam,x,z,yaw,.95,[id,along,away,j])
              }
            }
            poses++
          }
        }
      }
    }
    assert.ok(poses>7500)
  })
}

test('turning in place at each street exit keeps Blackie in frame before the first step',()=>{
  const cameras=streetLenses()
  for(const id of ['hotel','finch','flats']){
    const door=placeById(id),{grid}=obstacles(door)
    const parked=curb({...create(),x:door.x,z:door.z},openRoad)
    assert.equal(Math.round(Math.hypot(parked.x-door.x,parked.z-door.z)),8)
    let previous
    for(let n=0;n<=67;n++){
      const s={x:door.x,y:0,z:door.z,yaw:Math.PI+.094*n,roof:null}
      const v=streetCamera(s,grid)
      assert.ok(!v.hide,id+' hidden after '+n+' right ticks')
      if(previous){
        const delta=Math.hypot(v.x-previous.x,v.y-previous.y,v.z-previous.z)
        assert.ok(delta<.8,id+' camera jumped '+delta+' m at '+n+' ticks')
      }
      previous=v
      for(const cam of cameras){
        frameStreet(cam,v);cam.updateMatrixWorld()
        // The recalled car is directly ahead at the tightest part of the
        // turn. Include the top of the bobbing diamond above its roof.
        const heading=Math.atan2(parked.x-s.x,s.z-parked.z)
        if(Math.cos(s.yaw-heading)>.998){
          const marker=new Vector3(parked.x,2.45+.19+.35,parked.z).project(cam)
          assert.ok(Math.abs(marker.y)<.96,id+' marker cropped at '+n+' ticks')
        }
        checkBlackie(cam,s.x,s.z,s.yaw,.7,[id,n])
      }
    }
  }
})

async function streetSet(t){
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},fillText(){}
  })})}
  t.after(()=>{delete globalThis.document})
  await loadStreetcar()
  const scene=new Group()
  return {scene,...construct(scene)}
}

test('all sixteen fire escapes · show Blackie on the landing tick, at rest and walking away',async t=>{
  const cameras=streetLenses()
  const {scene,animate,obstacles}=await streetSet(t)
  for(const b of blocks){
    const s=Object.assign(create(),b.ladder,{mode:'play'})
    for(const prompt of ['Climb up','Climb down']){
      assert.equal(action(s),prompt)
      use(s)
      const ticks=s.climb.frames
      for(let n=0;n<ticks;n++)step(s)
      if(b===tower&&s.roof===b.i)step(s) // High Hat prevents a second Use on the same tick.
    }
    assert.equal(s.roof,null)
    assert.equal(action(s),'Climb up')
    animate(s.frame,s)
    scene.updateMatrixWorld(true)
    let previous
    function check(atFoot){
      const v=streetCamera(s,obstacles,previous)
      const tag=b.h+' m, tick '+s.frame
      assert.equal(v.hide,false,tag)
      for(const cam of cameras){
        frameStreet(cam,v);cam.updateMatrixWorld()
        checkBlackie(cam,s.x,s.z,s.yaw,.95,tag)
        if(atFoot){
          // A cap alone in a vertical shot isn't a visible silhouette.
          const top=new Vector3(s.x,2.02,s.z).project(cam)
          const feet=new Vector3(s.x,.06,s.z).project(cam)
          assert.ok(top.y-feet.y>.48&&feet.y>-.52,'hidden by ladder or prompt at '+tag)
        }
      }
      if(previous){
        const pan=wrap(Math.atan2(v.tx-v.x,v.z-v.tz)-Math.atan2(previous.tx-previous.x,previous.z-previous.tz))
        assert.ok(Math.abs(pan)<.16,'abrupt turn at '+tag)
      }
      previous=v
    }
    check(true) // No movement or warm-up frame after the descent.
    // Verify the actual meshes too. A clear projection alone can put a
    // ladder rung or a sign between the lens and the actor.
    const eye=new Vector3(previous.x,previous.y,previous.z)
    for(const y of [.23,1.05,1.91]){
      const ray=new Vector3(s.x,y,s.z).sub(eye)
      const cast=new Raycaster(eye,ray.clone().normalize(),.07,ray.length()-.04)
      assert.equal(cast.intersectObject(scene).length,0,'obstructed at '+b.h+' m, height '+y)
    }
    for(let n=0;n<96;n++){step(s);check(true)}
    for(const turn of [1,-1])for(let n=0;n<67;n++){step(s,{turn});check(true)}
    for(let n=0;n<3;n++){step(s,{forward:-1});check(true)}
    assert.equal(action(s),'Climb up')
    for(let n=0;n<24;n++){step(s,{forward:1});check(false)}
    const normal=streetCamera(s,obstacles)
    assert.deepEqual([previous.x,previous.z,previous.tx,previous.tz],[normal.x,normal.z,normal.tx,normal.tz])
    // Passing the ladder on foot must not trigger another landing shot.
    const walk={...s,...b.ladder,frame:s.frame+1}
    assert.equal(streetCamera(walk,obstacles,previous).landing,null)
  }
})

test('High Hat · Washington landing stays clear before, during and after a doorman collision',async t=>{
  const {scene,animate,obstacles}=await streetSet(t)
  await loadCast()
  const hero=blackie(new Group()),cameras=streetLenses()
  const s=Object.assign(create(),tower.landing,{mode:'play',roof:tower.i,y:tower.h})
  assert.equal(action(s),'Climb down')
  use(s)
  for(let n=s.climb.frames-1;n>0;n--)step(s)
  let view=streetCamera(s,obstacles),fall=0
  for(let n=0;n<=72;n++){
    step(s)
    animate(s.frame,s)
    scene.updateMatrixWorld(true)
    view=streetCamera(s,obstacles,view)
    hero.pose(s,s.frame)
    poseLanding(hero,s,view)
    assert.equal(view.hide,false)
    assert.equal(s.roof,null)
    if(!n||n===72){
      assert.equal(action(s),'Climb up')
      assert.equal(s.stun,0)
    }
    if(s.stun)fall++
    const head=hero.head.getWorldPosition(new Vector3())
    const ray=new Raycaster()
    for(const cam of cameras){
      frameStreet(cam,view);cam.updateMatrixWorld()
      if(!n){
        // The old bright band crossed the frame even before the collision.
        ray.far=1.5
        for(const x of [-.55,0,.55])for(const y of [-.2,0,.2]){
          ray.setFromCamera({x,y},cam)
          assert.equal(ray.intersectObject(scene).length,0,'blocked foreground')
        }
      }
      const p=head.clone().project(cam)
      assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.65&&Math.abs(p.z)<1,'head cropped at '+n)
    }
    if(s.stun){
      const delta=head.clone().sub(cameras[0].position)
      ray.set(cameras[0].position,delta.clone().normalize())
      ray.far=delta.length()
      assert.equal(ray.intersectObject(scene).length,0,'head behind a rung at '+n)
      assert.ok(head.z<tower.ladder.z+.23,'head through a rung at '+n)
    }
  }
  assert.equal(fall,18)
})

test('Finch at night · Rooms to Let, turn toward the Blind Canary, hold, re-enter or walk away',async t=>{
  const {scene,animate,obstacles}=await streetSet(t)
  const s=Object.assign(create(),{mode:'play',free:true,orders:[true,true],choice:'copy',ending:'press',cash:3})
  const pick=id=>assert.ok(printChoice(s,id,s.print.serial),id)
  openDesk(s)
  for(const id of ['rent','offer-0','sign-finch-0','taxi-home'])pick(id)
  for(let n=0;n<78;n++)step(s)
  assert.equal(s.room,'home')
  for(let n=0;n<5;n++)step(s,{forward:-1})
  use(s)
  for(let n=0;n<4;n++)step(s)
  const {x,z}=placeById('finch')
  assert.deepEqual([s.room,s.x,s.z,s.stock,s.cash],[null,x,z,3,2])
  animate(s.frame,s)
  let view=streetCamera(s,obstacles)
  openDesk(s)
  pick('rent');pick('list')
  assert.equal(printCard(s).title,'Rooms to let')
  pick('back')
  step(s)
  const lenses=streetLenses()
  // The 86-test build hid Blackie at 40 ticks. At 42 the Chicago sign
  // is on the left and the Blind Canary is on the right. No walking.
  for(let n=1;n<=42+48;n++){
    step(s,n<=42?{turn:1}:{})
    assert.equal(action(s),'Enter Finch apartment')
    assert.deepEqual([s.x,s.z,s.loop.pin],[x,z,''])
    view=streetCamera(s,obstacles,view)
    assert.equal(view.hide,false,'Blackie hidden on tick '+n)
    for(const cam of lenses){
      frameStreet(cam,view);cam.updateMatrixWorld()
      checkBlackie(cam,x,z,s.yaw,.95,n)
    }
    if(n===42||n===90){
      animate(s.frame,s)
      scene.updateMatrixWorld(true)
      const eye=lenses[0].position
      for(const y of [.23,1.05,1.91]){
        const d=new Vector3(x,y,z).sub(eye)
        const cast=new Raycaster(eye,d.clone().normalize(),.07,d.length()-.04)
        assert.equal(cast.intersectObject(scene).length,0,'occluded at '+y+' m')
      }
    }
  }
  // Check both choices from the same motionless frame.
  const tenant=structuredClone(s)
  use(tenant)
  assert.equal(tenant.room,'home')
  assert.equal(tenant.print.lease.key,1)

  // Three walking ticks, a half-second stop, then continue. The old
  // camera brought Blackie back at nearly full screen height on step four.
  const heights=new Map()
  for(let n=0;n<=42;n++){
    if(n)step(s,n<=3||n>15?{forward:1}:{})
    view=streetCamera(s,obstacles,view)
    assert.equal(view.hide,false,'hidden walking away from Finch at '+n)
    for(const cam of lenses){
      frameStreet(cam,view);cam.updateMatrixWorld()
      checkBlackie(cam,s.x,s.z,s.yaw,.95,n)
      const top=new Vector3(s.x,2.02,s.z).project(cam)
      const feet=new Vector3(s.x,.06,s.z).project(cam)
      const height=(top.y-feet.y)/2
      assert.ok(height>.2&&height<.6,'unexpected size '+height+' at '+n)
      if(n)assert.ok(Math.abs(height-heights.get(cam))<.04,'abrupt zoom at '+n)
      heights.set(cam,height)
    }
  }
  assert.ok(view.arm>3.8,'walking camera never recovered')
})

test('Print Room window · leave the coupé, turn left at the glass and stay still facing Motor Works',async t=>{
  const {scene,animate,obstacles}=await streetSet(t)
  await loadCast()
  const hero=blackie(new Group()),lenses=streetLenses()
  const s=Object.assign(create(),depot,{mode:'play',free:true,cash:6,yaw:Math.PI})
  let view
  function run(n,input){
    for(let i=0;i<n;i++){
      step(s,input)
      animate(s.frame,s)
      view=streetCamera(s,obstacles,view)
    }
  }
  run(26,{side:1})
  assert.ok(settle(s,'buy','coupe',0,openRoad))
  run(4);run(23,{forward:-1})
  assert.equal(action(s),'Drive Club coupé')
  use(s);run(18)
  run(2,{look:196*.008});run(19,{forward:-1});pratfall(s)
  assert.ok(s.driving&&s.x< -14&&s.z< -3)
  use(s);run(3)
  assert.equal(s.driving,false)
  step(s,{look:197*.008})
  run(29,{side:-1});run(27,{forward:1})
  const {x,z}=s
  assert.ok(x< -8.8&&x> -9&&z>5.4,'against the Print Room glass')
  assert.equal(Math.round(dist(s,target(s))),37)
  // Turn through north, release A looking down Washington, wait two
  // seconds, then walk. The prompt was empty even when Blackie was hidden.
  for(let n=0;n<=120;n++){
    if(n)run(1,n<=46?{turn:-1}:n<=94?{}:{forward:1})
    if(n<=94)assert.deepEqual([s.x,s.z,action(s)],[x,z,''])
    assert.equal(view.hide,false,'hidden at tick '+n)
    hero.pose(s,s.frame)
    const head=hero.head.getWorldPosition(new Vector3())
    for(const cam of lenses){
      frameStreet(cam,view);cam.updateMatrixWorld()
      checkBlackie(cam,s.x,s.z,s.yaw,.95,n)
      const p=head.clone().project(cam)
      assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.75&&Math.abs(p.z)<1,'head cropped at '+n)
    }
    if(n===46||n===47||n===94){
      assert.ok(Math.abs(s.yaw+1.18)<.01)
      scene.updateMatrixWorld(true)
      const eye=lenses[0].position,d=head.sub(eye)
      const ray=new Raycaster(eye,d.clone().normalize(),lenses[0].near,d.length())
      assert.equal(ray.intersectObject(scene).length,0,'head behind glass or trim at '+n)
    }
  }
  assert.ok(view.arm>3.8,'walking camera never recovered')
})
