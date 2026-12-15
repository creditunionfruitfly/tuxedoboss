import test from 'node:test'
import assert from 'node:assert/strict'
import {OrthographicCamera,PerspectiveCamera,Vector3} from 'three'
import {create,step,advance,use,action,choose,pratfall,dispatch,openRoad,tower,target,dist} from '../src/sim.js'
import {doors,stalls,enterHall,locate,terrace,parcel,routeStatus,well,stairPoint,startEscape,stepEscape} from '../src/hat/routes.js'
import {request,liftState,cancel,moveLift,aboard} from '../src/hat/lift.js'
import {routeCard,afterword} from '../src/hat/story.js'
import {capture,restore} from '../src/hat/mark.js'
import {frameHall} from '../src/hat/stage.js'
import {roofCamera,roofClear,roofBoxes,sweep} from '../src/hat/camera.js'

const start=()=>Object.assign(create(),{mode:'play'})
function run(s,n,input){for(let i=0;i<n;i++)step(s,input)}
function walk(s,p){
  for(const key of ['x','z']){
    for(let i=0;i<100&&Math.abs(s[key]-p[key])>.12;i++){
      const sign=Math.sign(p[key]-s[key])
      step(s,key==='x'?{turn:sign}:{forward:-sign})
    }
  }
  assert.ok(dist(s,p)<.18,'walk to '+p.name+' from '+s.x+','+s.z)
}
function select(s,id){
  step(s);use(s)
  assert.equal(s.mode,'route')
  assert.ok(routeCard(s).buttons.some(b=>b[0]===id),id)
  choose(s,id)
  assert.equal(s.mode,'play')
}
function landing(s,i){
  assert.equal(s.room,'hat')
  assert.equal(s.y,i*14)
  assert.equal(s.high.floor,i)
  assert.equal(s.high.stairs,null)
  assert.equal(s.climb,null)
  assert.equal(s.high.lift.waiting,0)
}
function replay(s,seconds,input){
  const raw=capture(s)
  run(s,24*seconds,input)
  for(const hz of [24,30,60,90,120,144]){
    const copy=restore(raw),clock={}
    assert.ok(copy)
    for(let i=0;i<=hz*seconds;i++)advance(clock,i*1000/hz,()=>step(copy,input))
    assert.equal(capture(copy),capture(s),'resume at '+hz+' Hz')
  }
}
function takeStairs(s,to){
  const from=s.high.floor
  step(s);use(s);use(s)
  assert.equal(s.mode,'play')
  assert.equal(s.high.stairs.q,from*4*well.ticks)
  run(s,Math.abs(to-from)*4*well.ticks,{forward:Math.sign(to-from)})
  assert.match(action(s),/^Enter /)
  use(s);use(s)
  landing(s,to)
}

test('normal Reel I start to every floor by stairs in both directions, two street doors, no lift',()=>{
  const s=start()
  run(s,43,{side:1});pratfall(s);run(s,20,{side:1})
  run(s,7,{forward:-1});assert.equal(action(s),'Enter High Hat lobby')
  use(s);landing(s,0)
  walk(s,stalls[0])
  for(const i of [1,2,3,2,1,0]){
    takeStairs(s,i)
    if(i===3){
      walk(s,stalls[5]);use(s);assert.equal(s.roof,10)
      step(s);use(s);landing(s,3);walk(s,stalls[0])
    }
  }
  for(const [index,door] of [[4,doors[1]],[5,doors[0]]]){
    walk(s,stalls[index]);use(s)
    assert.equal(s.room,null)
    assert.ok(openRoad(s.x,s.z))
    assert.equal(locate(s),door)
    step(s);use(s);landing(s,0)
  }
  assert.deepEqual(s.high.lift,liftState())
  assert.equal(s.stock,3)
})

test('escape reaches both intermediate stops and both terminals independently of the lift and stairs',()=>{
  const s=start()
  Object.assign(s,{x:doors[0].x,z:doors[0].z});use(s);walk(s,stalls[2])
  for(const i of [1,2,3]){
    select(s,'to'+i);run(s,42)
    if(i<3)landing(s,i)
  }
  assert.equal(s.roof,10);assert.equal(action(s),'Climb down')
  step(s);use(s);run(s,20);use(s);use(s)
  assert.equal(target(s).name,'Mail room')
  run(s,22);landing(s,2)
  select(s,'to1');run(s,42);landing(s,1)
  select(s,'to0');run(s,42)
  assert.equal(s.room,null);assert.equal(s.y,0)
  assert.equal(action(s),'Climb up')
  step(s);use(s);run(s,51);use(s);run(s,33);landing(s,2)
  assert.deepEqual(s.high.lift,liftState())
})

test('an occupied Washington curb holds the last rung, survives a save and allows either return',()=>{
  const s=start();startEscape(s,1,0)
  for(let i=0;i<60;i++){
    s.frame++
    stepEscape(s,()=>false)
    assert.ok(s.y>0&&s.climb.t<s.climb.frames)
  }
  const wait=restore(capture(s)),back=restore(capture(s))
  assert.ok(wait&&back)
  stepEscape(wait,()=>true)
  assert.equal(wait.y,0)
  assert.equal(wait.climb,null)
  use(back);use(back)
  assert.equal(back.climb.to,1)
  run(back,41);landing(back,1)
})

test('one roller skate gag at the High Hat and after each ending on the same Washington patrol',()=>{
  // Use the High Hat start and the Print Room input route to the Canary.
  const s=Object.assign(start(),{x:doors[0].x,z:doors[0].z-.95,yaw:Math.PI})
  s.high.first=true;s.rivals[2].x=doors[1].x
  const stationary=structuredClone(s)
  run(stationary,480)
  assert.equal(stationary.slips,1)
  assert.ok(stationary.rivals[2].skateContact)
  assert.equal(action(stationary),'Enter High Hat lobby')
  run(s,57);run(s,31,{side:-1});dispatch(s,0)
  use(s);run(s,128);run(s,64,{forward:1});use(s);step(s);choose(s,'copy')
  run(s,64,{forward:-1});run(s,260);use(s);run(s,126)
  for(const [key,n] of [['forward',22],['side',44],['side',40],['forward',44],['forward',23]]){
    pratfall(s);run(s,n,{[key]:1})
  }
  assert.equal(action(s),'Knock twice')
  use(s)
  for(const ending of ['boss','chorus','press']){
    const night=structuredClone(s)
    choose(night,ending)
    assert.equal(night.mode,'end')
    assert.equal(night.stock,0)
    Object.assign(night,{free:true,mode:'play'})
    run(night,100,{forward:-1});run(night,75,{side:-1})
    assert.equal(action(night),'Climb up')
    const count=night.slips
    run(night,30)
    assert.ok(night.rivals[2].skateContact)
    const saved=restore(capture(night))
    run(saved,480)
    assert.deepEqual([saved.ending,saved.stun,saved.slips],[ending,0,count+1])
    assert.equal(action(saved),'Climb up')
    use(saved)
    assert.equal(saved.climb.i,tower.i)
  }
})

test('service stairs stop on release, reverse a landing and resume mid-flight both ways',()=>{
  const s=start();enterHall(s,1,stalls[0])
  for(const forward of [-1,1]){
    step(s);use(s)
    run(s,144,{forward})
    const a={x:s.x,y:s.y,z:s.z,q:s.high.stairs.q}
    use(s);use(s)
    replay(s,3)
    assert.deepEqual({x:s.x,y:s.y,z:s.z,q:s.high.stairs.q},a)
    replay(s,3,{forward:-forward,run:true})
    use(s);landing(s,1)
  }
  for(const to of [2,1]){
    step(s);use(s)
    const input={forward:to-s.high.floor,run:true}
    run(s,104,input);replay(s,5,input);use(s);landing(s,to)
  }
})

test('mid-ladder marks preserve the selected stop, fresh tins, cargo and cash at six cadences',()=>{
  const s=start()
  Object.assign(s,tower.ladder)
  use(s);run(s,76);replay(s,3)
  assert.equal(s.roof,10)
  run(s,57,{forward:1});run(s,34,{side:1})
  select(s,'carry')
  assert.equal(target(s).name,'Roof gallery')
  run(s,34,{side:-1});run(s,57,{forward:-1})
  use(s);run(s,18);use(s);replay(s,2)
  landing(s,2)
  assert.equal(s.high.box,'carry')
  assert.deepEqual([s.stock,s.cash],[3,2])
})

test('FIFO freight honours earlier consignments, a bounded line and a single passenger reservation',()=>{
  const car=liftState(),arrivals=[]
  for(const i of [0,1,2])assert.equal(request(car,i,i+1,'Hats'),true)
  assert.equal(request(car,3,0,'Post'),false)
  assert.equal(request(car,2,2),false)
  assert.equal(request(car,0,4),false)
  assert.equal(request(car,2,0),true)
  assert.equal(request(car,0,3),false)
  for(let i=0;i<1000;i++){
    const trip=moveLift(car)
    if(aboard(car))assert.equal(cancel(car),false)
    if(trip)arrivals.push([trip.id,trip.to,car.y])
  }
  assert.deepEqual(arrivals,[[1,1,14],[2,2,28],[3,3,42],[4,0,0]])
  assert.equal(car.deliveries,3)
  assert.equal(car.waiting,0)
})

test('queue cancellation, empty pickup, re-call, pause, live ledger and a moving lift checkpoint',()=>{
  const s=start();enterHall(s,0,stalls[1]);const car=s.high.lift
  select(s,'to3');choose(s,'to3')
  assert.match(routeStatus(s),/No. 2.*Post/)
  step(s);use(s)
  assert.equal(car.waiting,0);assert.equal(car.current.owner,'Post')
  run(s,100);assert.equal(car.deliveries,1)
  select(s,'to2');run(s,34);use(s)
  assert.equal(car.current.empty,true)
  select(s,'to1')
  s.mode='pause'
  const raw=capture(s);run(s,200);assert.equal(capture(s),raw)
  s.mode='ledger';run(s,120);assert.ok(aboard(car));s.mode='play'
  use(s);assert.ok(aboard(car))
  replay(s,4);landing(s,1)
  assert.equal(car.deliveries,1)
  select(s,'crate');step(s);assert.equal(car.current.owner,'Hats')
  select(s,'to0');run(s,310);landing(s,0)
  assert.equal(car.deliveries,2)
})

test('Pip can finish during a climb without a second payment or losing the reserved tin on return',()=>{
  const s=start();assert.ok(dispatch(s,0))
  run(s,440);Object.assign(s,tower.ladder);use(s);run(s,70)
  assert.equal(s.mode,'play')
  assert.deepEqual(s.orders,[true,false])
  assert.equal(s.cash,4)
  run(s,57);assert.equal(s.mode,'pact');choose(s,'copy')
  run(s,57,{forward:1});run(s,34,{side:1});select(s,'carry')
  run(s,34,{side:-1});use(s);use(s)
  assert.deepEqual(s.orders,[true,true]);assert.equal(s.stock,1);assert.equal(s.cash,7)
  run(s,57,{forward:-1});use(s);run(s,52)
  replay(s,4)
  assert.equal(s.y,0)
  run(s,31,{side:-1});use(s);landing(s,0)
  walk(s,stalls[3]);select(s,'lining');choose(s,'seal')
  assert.deepEqual([s.stock,s.cash,s.high.box,s.high.ticket],[1,7,'returned','lining'])
  assert.match(afterword(s),/rent slip/)
  assert.equal(dispatch(s,0),false)
})

test('unpaid return by freight and stairs, both desk answers and the choice to leave the box',()=>{
  for(const option of ['seal','lining','leave']){
    const s=start();terrace(s,parcel)
    select(s,option==='leave'?option:'carry')
    if(option==='leave'){assert.match(afterword(s),/wages/);continue}
    run(s,40,{forward:-1});use(s);landing(s,3)
    if(option==='seal'){
      walk(s,stalls[0])
      for(const i of [2,1,0])takeStairs(s,i)
    }else{
      walk(s,stalls[1]);select(s,'to0');run(s,375);landing(s,0)
    }
    walk(s,stalls[3]);select(s,option)
    assert.match(afterword(s),option==='seal'?/pass/:/rent slip/)
    assert.deepEqual([s.stock,s.cash],[3,2])
    if(option==='seal'){
      walk(s,stalls[1]);select(s,'to1')
      assert.equal(s.high.lift.line.length,1)
    }
  }
})

test('stale or illegal cards, repeated gag input and corrupted marks do not create rewards',()=>{
  const s=start();enterHall(s,0,stalls[2])
  step(s);use(s);assert.equal(choose(s,'to3'),false)
  assert.equal(choose(s,'lining'),false);choose(s,'back')
  walk(s,stalls[3])
  for(let i=0;i<80;i++){pratfall(s);step(s)}
  assert.equal(s.pts,1);assert.equal(s.high.hats,1)
  assert.equal(restore('{'),undefined)
  const doc=JSON.parse(capture(s))
  doc.take.stock=2;assert.equal(restore(JSON.stringify(doc)),undefined)
  doc.take.stock=3;doc.version=1;assert.equal(restore(JSON.stringify(doc)),undefined)
})

const ratios=[16/9,4/3,390/844,844/390]
function inView(camera,x,y,z){
  const p=new Vector3(x,y,z).project(camera)
  assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1,'clipping '+p.toArray())
}
test('cutaway contains player, bag and feet in the halls, on every flight and in the cage',()=>{
  const camera=new OrthographicCamera(-1,1,1,-1,.08,95)
  for(const aspect of ratios){
    frameHall(camera,aspect)
    for(const x of [-6.32,6.32])for(const z of [-3.56,4.35])
      for(const y of [0,2.05])inView(camera,x,y,z)
    for(let q=0;q<=well.ticks*12;q++){
      const p=stairPoint(q)
      for(const type of ['stairs','lift']){
        const z=type==='stairs'?p.z:0
        frameHall(camera,aspect,type,p.y,z)
        for(const dx of [-.56,.56])for(const y of [0,2.05])
          inView(camera,(type==='stairs'?p.x:0)+dx,p.y+y,z)
      }
    }
  }
})
test('roof chase sweeps keep both hands, feet and head clear of opaque scenery',()=>{
  assert.equal(roofClear(11.5,9.25),false)
  assert.equal(roofClear(18,25.27),false)
  assert.equal(roofClear(25,24),false)
  assert.equal(roofClear(11.5,11.5),true)
  assert.deepEqual(roofCamera({x:11.5,z:11.5,yaw:Math.PI}).hidden,['gallery'])
  const cam=new PerspectiveCamera(61,16/9,.07,300)
  let count=0
  for(let x=6.7;x<29.3;x+=.86)for(let z=6.7;z<29.3;z+=.86){
    if(!roofClear(x,z))continue
    for(let i=0;i<16;i++){
      const yaw=i*Math.PI/8,c=roofCamera({x,z,yaw})
      cam.position.set(c.x,c.y,c.z);cam.lookAt(c.tx,c.ty,c.tz);cam.updateMatrixWorld()
      for(const [side,y] of [[0,42],[0,43.97],[.33,42.66],[-.33,42.66]]){
        const p={x:x+Math.cos(yaw)*side,y,z:z+Math.sin(yaw)*side}
        const ray={x:c.x-p.x,y:c.y-p.y,z:c.z-p.z}
        inView(cam,p.x,p.y,p.z)
        for(const b of roofBoxes){
          if(c.hidden.includes(b.flat))continue
          assert.equal(sweep(p,ray,b,.04),1,'obstruction at '+[x,z,yaw])
        }
      }
      count++
    }
  }
  assert.ok(count>6000)
})
