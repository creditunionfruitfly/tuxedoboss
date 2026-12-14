import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create,action,step,use,choose,dispatch,pratfall,dist,openRoad,advance,venues,recoverRoom} from '../src/sim.js'
import {walkable,landing,solids} from '../src/velvet/room.js'
const start=()=>({...create(),mode:'play'})
function tick(s,n,input){
  for(let i=0;i<n;i++){
    step(s,input)
    if(s.room)assert.ok(walkable(s.x,s.z))
    if(!s.free&&!s.ending)assert.equal(s.stock+Number(!!s.crew)+s.orders.filter(Boolean).length,3)
  }
}
function walk(s,x,z){
  const end={x,z}
  for(let n=0;n<500&&dist(s,end)>.26;n++){
    assert.equal(s.mode,'play')
    if(!s.cool)pratfall(s)
    tick(s,1,{forward:1,look:Math.atan2(x-s.x,s.z-z)-s.yaw})
  }
  assert.ok(dist(s,end)<.27,'Stranded at '+s.x+', '+s.z+' en route to '+x+', '+z)
}
function street(s){
  walk(s,0,0);walk(s,0,-29.5)
  assert.doesNotMatch(action(s),/Enter|Deliver/)
  walk(s,3.3,-29.5);use(s)
  assert.equal(s.room,'velvet')
}
function counter(s,spin){
  if(spin){
    tick(s,12,{forward:1});pratfall(s);tick(s,36)
    assert.equal(s.gag,'spin')
  }
  tick(s,15,{turn:1});tick(s,36,{forward:1});tick(s,15,{turn:-1});tick(s,8)
  assert.equal(s.gag,spin?'spin':'bypass')
  assert.match(action(s),/Alma/)
}
function trade(s,copy){
  use(s);assert.equal(s.mode,'alma');choose(s,'give')
  const saved=s.stock
  tick(s,13);assert.equal(s.stock,saved)
  s.mode='pause';const hold=structuredClone(s);tick(s,60);use(s);assert.deepEqual(s,hold)
  s.mode='play';tick(s,1);assert.equal(s.stock,saved-1)
  tick(s,16);if(s.mode==='pact')choose(s,copy?'copy':'quiet')
}
function outside(s){
  tick(s,15,{turn:-1});tick(s,36,{forward:-1});tick(s,15,{turn:1})
  assert.equal(action(s),'Exit to State')
  use(s);assert.equal(s.room,null)
  assert.ok(s.x>0&&openRoad(s.x,s.z))
}
function roof(s,copy){
  walk(s,0,0);walk(s,18,0);walk(s,18,5);use(s);tick(s,s.climb.frames)
  walk(s,18,23);use(s);tick(s,1)
  if(s.mode==='pact')choose(s,copy?'copy':'quiet')
  walk(s,18,7.5);use(s);tick(s,s.climb.frames);walk(s,18,0)
}
test('unbroken walks in either order reach all endings, then refill and finish a night cycle',()=>{
  for(const first of ['Paw','Hat'])for(const ending of ['boss','chorus','press']){
    const s=start(),copy=ending==='press'
    if(first==='Hat')roof(s,copy)
    street(s);counter(s,first==='Paw');trade(s,copy);outside(s)
    if(first==='Paw')roof(s,copy)
    else{walk(s,0,-29.5);walk(s,0,0)}
    assert.deepEqual([s.stock,s.cash,s.orders],[1,8,[true,true]])
    walk(s,34,0);walk(s,34,-16);use(s)
    if(!copy){choose(s,'press');assert.equal(s.mode,'final')}
    choose(s,ending);choose(s,ending)
    assert.deepEqual([s.ending,s.stock,s.cash],[ending,0,copy?4:8])
    Object.assign(s,{mode:'play',free:true})
    walk(s,34,0);walk(s,0,0);walk(s,-4,3);use(s)
    assert.equal(s.stock,3)
    street(s);counter(s,false);trade(s);outside(s);roof(s)
    walk(s,34,0);walk(s,34,-16);use(s)
    assert.deepEqual([s.bonus,s.stock],[3,0])
  }
})
test('Pip may finish indoors or before arrival, reservations and repeated choices never pay twice',()=>{
  for(const late of [false,true]){
    const s=start()
    assert.ok(dispatch(s,0))
    if(late){tick(s,504);choose(s,'quiet')}
    street(s);counter(s,false)
    use(s);choose(s,'give');assert.equal(s.mode,'alma');choose(s,'later')
    if(!late){tick(s,s.crew.time);assert.equal(s.mode,'pact');choose(s,'copy')}
    use(s);choose(s,'later');outside(s)
    assert.deepEqual([s.cash,s.stock],[4,2])
    assert.ok(dispatch(s,1));tick(s,768)
    assert.deepEqual([s.stock,s.cash,s.orders],[1,6,[true,true]])
    assert.deepEqual(s.events.filter(e=>e.type==='receipt').map(e=>e.actor),['Pip'])
  }
})
test('counter refusal, same tick dispatch, pause, interruption and a blocked landing',()=>{
  for(const blocked of [false,true]){
    const s=start();street(s);tick(s,9,{forward:1})
    pratfall(s);tick(s,3)
    if(blocked)solids.push({...landing,w:.1,d:.1})
    else use(s)
    try{tick(s,1)}finally{if(blocked)solids.pop()}
    assert.equal(s.act.kind,'bypass')
    tick(s,18);counter(s,false)
    use(s);choose(s,'later');assert.equal(s.stock,3)
    if(blocked){
      dispatch(s,0);use(s);choose(s,'give');choose(s,'later')
      tick(s,504);choose(s,'quiet')
      assert.equal(s.cash,4)
    }else{
      use(s);choose(s,'give');assert.equal(dispatch(s,0),false)
      tick(s,30);choose(s,'quiet')
      assert.equal(s.cash,5)
    }
    outside(s)
    assert.equal(s.events.filter(e=>e.type==='receipt').length,1)
  }
})

test('same door on foot after parking, repeated Use and load recovery, twenty cuts',()=>{
  const s=start()
  tick(s,17,{forward:1});use(s);tick(s,53,{forward:1})
  assert.ok(s.driving)
  pratfall(s);use(s);tick(s,20,{side:1});tick(s,25,{forward:-1})
  const parked={...s.car}
  for(let i=0;i<20;i++){
    assert.equal(action(s),'Enter Velvet Paw')
    use(s);use(s);assert.equal(s.room,'velvet')
    tick(s,1)
    if(i===3){
      s.mode='pause';use(s);tick(s,15);s.mode='play'
      assert.equal(s.room,'velvet')
    }
    if(i===5)recoverRoom(s)
    else use(s)
    use(s);tick(s,1)
    assert.ok(s.room===null&&s.x>0&&openRoad(s.x,s.z))
    assert.deepEqual(s.car,parked)
    assert.equal(s.rivals.length,4)
  }
  assert.deepEqual([s.stock,s.cash,s.encounter],[3,2,20])
  assert.equal(s.events.filter(e=>e.type==='recover').length,1)
})
test('a car and a doorman on the usual return point leave the same street face usable',()=>{
  const s=start();street(s)
  Object.assign(s.car,venues[0])
  Object.assign(s.rivals[0],{x:4.6,z:-26})
  tick(s,2);use(s)
  assert.ok(!s.room&&s.x>0&&dist(s,s.car)>1.55&&dist(s,s.rivals[0])>1.65)
  assert.equal(s.cash,2)
})
test('street and club input, collisions and sound events agree over six host rates',()=>{
  let ref
  for(const hz of [24,30,60,90,120,144]){
    const s=start(),clock={}
    for(let k=0;k<=hz*15;k++)advance(clock,k*1000/hz,()=>{
      const n=s.frame
      if(n===171||n===284)use(s)
      if(n===183)pratfall(s)
      if(s.mode==='alma')choose(s,'give')
      if(s.mode==='pact')choose(s,'quiet')
      tick(s,1,n<17?{side:1}:n<183?{forward:1}:n<219?{}:
        n<234?{turn:1}:n<262?{forward:1}:n<277?{turn:-1}:{})
    })
    assert.equal(s.frame,360)
    assert.deepEqual([s.stock,s.cash],[2,5])
    ref??=s
    assert.deepEqual(s,ref)
  }
})

test('parking on either approach leaves a usable exit and a way back into the sedan',()=>{
  for(const x of [1.5,2.5,3.3,3.75,4])for(let z=-31;z<-25;z+=.4){
    for(let t=0;t<24;t++){
      const yaw=t*Math.PI/12
      const s=Object.assign(start(),{x,z,car:{x,z,yaw},yaw,driving:true})
      use(s)
      assert.ok(!s.driving&&openRoad(s.x,s.z)&&dist(s,s.car)>1.55)
      assert.match(action(s),/Drive|Enter/)
      if(action(s)==='Enter Velvet Paw'){
        use(s);tick(s,1);use(s)
        assert.ok(s.x>0&&dist(s,s.car)>1.55&&openRoad(s.x,s.z))
        assert.deepEqual(s.car,{x,z,yaw})
      }else{
        use(s);assert.equal(s.driving,true)
      }
    }
  }
})

test('a due receipt stops movement before the bypass line',()=>{
  const s=start()
  dispatch(s,0);street(s)
  tick(s,15,{turn:1});tick(s,18,{forward:1})
  assert.equal(s.z,.125)
  tick(s,s.crew.time-1)
  tick(s,1,{forward:1})
  assert.deepEqual([s.mode,s.act,s.z,s.orders[0]],['pact',null,.125,true])
  choose(s,'quiet');tick(s,1,{forward:1})
  assert.equal(s.act.kind,'bypass')
})
test('an obstructed return point cannot turn a repeated exit into a car command',()=>{
  const s=start()
  Object.assign(s.car,{x:1.5,z:-29.4,yaw:Math.PI/12})
  Object.assign(s,{x:3.72163,z:-28.80472})
  use(s);tick(s,1)
  Object.assign(s.rivals[0],s.approach,{down:2})
  use(s)
  assert.equal(action(s),'Drive sedan')
  const outside=structuredClone(s)
  use(s);assert.deepEqual(s,outside)
  tick(s,1);use(s);assert.equal(s.driving,true)
})
