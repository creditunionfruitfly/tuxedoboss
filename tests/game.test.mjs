import test from 'node:test'
import assert from 'node:assert/strict'
import {step,create,advance,action,use,choose,dispatch,pratfall,blocks,openRoad,venues,target,HZ,dist,depot,tower} from '../src/sim.js'
const start=()=>Object.assign(create(),{mode:'play'})
const drive=(s,n,input)=>{for(let i=0;i<n;i++)step(s,input)}
function paw(s){
  use(s);assert.equal(s.room,'velvet')
  drive(s,15,{turn:1});drive(s,36,{forward:1});drive(s,15,{turn:-1})
  use(s);choose(s,'give');drive(s,30)
}
function exitPaw(s){
  drive(s,15,{turn:1});drive(s,36,{forward:-1});drive(s,15,{turn:-1})
  use(s);assert.equal(s.room,null);step(s)
}
function point(s,p){s.x=p.x;s.z=p.z}
test('24 frames per second across host cadences, bounded catch-up',()=>{
  for(const rate of [24,30,60,90,120,144]){
    let n=0,c={}
    for(let i=0;i<=rate*10;i++)advance(c,1000*i/rate,()=>n++)
    assert.equal(n,240)
    assert.equal(advance(c,80000,()=>n++),6)
  }
})
test('all sixteen roofs have entry, bounded movement and a return route',()=>{
  for(const b of blocks){
    const s=start();point(s,b.ladder);assert.ok(openRoad(s.x,s.z))
    assert.equal(action(s),'Climb up');use(s);drive(s,s.climb.frames)
    assert.equal(s.roof,b.i);assert.equal(s.y,b.h)
    drive(s,180,{forward:1});assert.ok(Math.abs(b.z-s.z)<12)
    point(s,b.landing);use(s);drive(s,s.climb.frames)
    assert.equal(s.roof,null);assert.equal(s.y,0);assert.ok(openRoad(s.x,s.z))
  }
})
test('all endings can be completed by walking both orders without teleporting',()=>{
  function walk(s,x,z){
    const p={x,z}
    for(let i=0;i<600&&dist(p,s)>.32;i++){
      s.yaw=Math.atan2(x-s.x,s.z-z)
      if(!s.cool)pratfall(s)
      step(s,{forward:1})
    }
    assert.ok(dist(p,s)<.33,'failed at '+JSON.stringify(p))
  }
  for(const ending of ['boss','chorus','press']){
    const s=start()
    walk(s,0,-29.5);walk(s,3.3,-29.5);paw(s);assert.equal(s.mode,'pact')
    choose(s,ending==='press'?'copy':'quiet');exitPaw(s)
    walk(s,0,0);walk(s,18,0);walk(s,18,5);use(s);drive(s,s.climb.frames)
    walk(s,18,23);use(s);assert.equal(s.stock,1);assert.equal(s.cash,8)
    walk(s,18,7.5);use(s);drive(s,s.climb.frames)
    walk(s,18,0);walk(s,34,0);walk(s,34,-16)
    use(s);assert.equal(s.mode,'final')
    if(ending!=='press'){choose(s,'press');assert.equal(s.mode,'final')}
    choose(s,ending);assert.equal(s.ending,ending);assert.equal(s.stock,0)
  }
})
test('dispatch reserves a single tin, ticks in ledger and freezes while paused',()=>{
  const s=start()
  assert.ok(dispatch(s,1));assert.equal(s.cash,1);assert.equal(s.stock,2)
  assert.ok(!dispatch(s,0));s.mode='pause';drive(s,200);assert.equal(s.crew.time,32*HZ)
  s.mode='ledger';drive(s,32*HZ);assert.ok(s.orders[1]);assert.equal(s.cash,4)
  s.mode='play';step(s);choose(s,'copy');assert.ok(!dispatch(s,1))
  point(s,venues[0]);paw(s);use(s);choose(s,'later');exitPaw(s);assert.equal(s.stock,1);assert.equal(s.cash,7)
  point(s,venues[2]);use(s);choose(s,'press')
  assert.equal(s.cash,3);assert.equal(s.ending,'press')
})
test('arrival from dispatch opens dialogue once, even during ascent',()=>{
  const s=start();dispatch(s,0);s.crew.time=4;point(s,tower.ladder);use(s)
  drive(s,s.climb.frames);assert.ok(s.orders[0]);step(s)
  assert.equal(s.mode,'pact');choose(s,'quiet');step(s);assert.equal(s.mode,'play')
})
test('sedan moves, brakes and exits on a clear spot',()=>{
  const s=start();drive(s,17,{forward:1});use(s);assert.ok(s.driving)
  drive(s,64,{forward:1});assert.ok(s.z<-25)
  pratfall(s);assert.equal(s.speed,0);use(s);assert.ok(!s.driving&&openRoad(s.x,s.z))
})
test('gag and stun have finite durations and a cooldown',()=>{
  const s=start();point(s,s.rivals[0]);pratfall(s);step(s);assert.equal(s.pts,1);assert.ok(s.cool>0)
  drive(s,46);assert.equal(s.dodge,0);assert.equal(s.cool,0)
  point(s,s.rivals[1]);step(s);assert.equal(s.stun,18);drive(s,18);assert.equal(s.stun,0)
})
test('sandbox restocks from empty and rotates through the three clubs',()=>{
  const s=start();s.free=true;s.stock=0;point(s,depot);use(s);assert.equal(s.stock,3)
  point(s,venues[0]);paw(s);exitPaw(s);assert.equal(target(s).action,'Climb')
  s.roof=tower.i;point(s,venues[1]);use(s);s.roof=null;point(s,venues[2]);use(s)
  assert.equal(s.bonus,3);assert.equal(target(s).action,'Restock')
})
test('long deterministic control sequence stays finite and outside walls',()=>{
  const s=start()
  for(let i=0;i<12000;i++){
    if(i%103===0)pratfall(s)
    step(s,{turn:Math.sin(i*.064),forward:1,run:true})
    assert.ok(openRoad(s.x,s.z));assert.ok(Number.isFinite(s.yaw))
  }
})
