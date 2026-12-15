import test from 'node:test'
import assert from 'node:assert/strict'
import {action,blocks,create,dist,openRoad,pratfall,step,target,tower,use,wrap} from '../src/sim.js'
import {access,bankBlocks,bridges,ramps,lower,site,yards,businesses,connections} from '../src/river/district.js'
import {outlets} from '../src/river/alley.js'
import {riverStart,riverChoice,riverPanel,threshold} from '../src/river/rooms.js'
import {mark,restore,capture} from '../src/hat/mark.js'
import {settle,closest} from '../src/loop/motor.js'
import {enterHall} from '../src/hat/routes.js'
import {newOffice} from '../src/print/dispatch.js'
import {lease,enterSet} from '../src/print/homes.js'
import {enter} from '../src/velvet/state.js'
import {spawn} from '../src/velvet/room.js'

const start=()=>Object.assign(create(),{mode:'play'})
function check(s){
  const raw=capture(s),back=restore(raw)
  assert.ok(back,action(s)+' at '+s.x+','+s.z+' on '+s.y)
  assert.equal(capture(back),raw)
  return back
}
function run(s,n,input){
  for(let i=0;i<n;i++)step(s,input)
}
function approach(s,x,z){
  for(let n=0;n<800&&dist(s,{x,z})>(s.driving?.77:.24);n++){
    const look=wrap(Math.atan2(x-s.x,s.z-z)-s.yaw)
    step(s,{forward:1,look,run:true})
  }
  if(s.driving)pratfall(s)
  assert.ok(dist(s,{x,z})<.78,'stuck at '+[s.x,s.z,s.y]+' approaching '+[x,z])
}

test('Both ends of each bridge and both grades are continuous by car and on foot, including a suspended crossing',()=>{
  assert.equal(bankBlocks.length,21)
  for(const driving of [false,true]){
    for(const x of bridges){
      let s=Object.assign(start(),{driving,x,z:-108})
      if(driving)Object.assign(s.car,{x,z:s.z})
      for(const z of [-162,-108]){
        approach(s,x,-135);s=check(s)
        approach(s,x,z);check(s)
        assert.equal(s.y,0)
      }
    }
    for(const x of ramps){
      let s=Object.assign(start(),{driving,x,z:-74})
      if(driving)Object.assign(s.car,{x,z:s.z})
      for(const [z,y] of [[-108,lower],[-74,0]]){
        approach(s,x,-90);s=check(s)
        assert.ok(s.y<-2&&s.y> -3.4)
        approach(s,x,z);assert.equal(s.y,y)
        if(driving)assert.equal(s.car.y||0,y)
      }
    }
    const s=Object.assign(start(),{driving,x:-62,z:-108})
    run(s,125,{forward:1})
    assert.ok(s.z>=-114,'waterline')
    Object.assign(s,{x:36,z:-108,y:0,yaw:Math.PI})
    run(s,141,{forward:1})
    assert.ok(s.z<=-102&&s.y===0,'no fall through the ramp ceiling')
  }
})

test('All twenty businesses open from either face, survive reload and pay only one shift',()=>{
  assert.equal(yards.length,20)
  for(const gate of access){
    assert.ok(openRoad(gate.x,gate.z,.46,gate.y),gate.name)
    if(!gate.inside)continue
    const s=start();riverStart(s,true)
    Object.assign(s,{x:gate.x,z:gate.z,y:gate.y})
    assert.equal(threshold(s),gate)
    use(s);assert.equal(s.shopId,gate.id)
    if(gate.rear){run(s,4,{forward:-1});run(s,24,{turn:-1})}
    else run(s,22,{forward:1})
    assert.match(action(s),/counter/)
    const cash=s.cash
    if(gate.i>=8){
      use(s)
      const nonce=s.loop.serial
      riverChoice(s,'job',nonce);riverChoice(s,'job',nonce)
      assert.equal(s.cash,cash+1)
      run(s,50)
      use(s)
      assert.ok(!riverPanel(s).buttons.some(([id])=>id==='job'))
      riverChoice(s,'back',s.loop.serial)
      assert.equal(s.cash,cash+1)
    }
    check(s)
    if(!gate.rear){run(s,24,{turn:1});run(s,4,{forward:1})}
    else run(s,27,{forward:-1})
    use(s);assert.equal(s.room,null)
    assert.equal(s.y,gate.y)
    const out=gate.rear?site(gate.id):yards.find(p=>p.id===gate.id)
    assert.ok(dist(s,out)<.01)
    check(s)
  }
})

test('All ordinary south escapes, north returns, blocked grade and saved height agree',()=>{
  for(const b of blocks){
    if(b===tower)continue
    let s=Object.assign(start(),b.fire)
    assert.equal(action(s),'South ladder up')
    use(s);run(s,10);s=check(s)
    run(s,s.climb.frames-10)
    assert.ok(dist(s,b.south)<.01)
    assert.equal(action(s),'South ladder down')
    assert.equal(target(s).name,'South ladder')
    approach(s,b.x,b.landing.z);use(s)
    assert.equal(s.climb.i,b.i)
    run(s,s.climb.frames);assert.equal(s.roof,null)
    assert.ok(dist(s,b.ladder)<.01)
    use(s);run(s,s.climb.frames);approach(s,b.south.x,b.south.z)
    use(s);run(s,12);s=check(s);run(s,s.climb.frames-12)
    assert.ok(dist(s,b.fire)<.01);assert.equal(s.y,0);assert.equal(s.roof,null)
  }
})

test('Older ground floors have a usable independent alley exit with intact satchel and key',()=>{
  for(const key of [...Object.keys(outlets),'finchLobby']){
    const s=start()
    if(key==='velvet')enter(s,spawn)
    else if(key==='motor'||key==='finchLobby')enterHall(s,0,undefined,key==='motor'?'motor':'finch')
    else{
      s.print=newOffice(s)
      if(key!=='press'){
        s.high.key='wake';s.loop.job.deal='fee';s.loop.job.end=key==='hotel'?'paper':'union'
        s.cash=8;s.print=newOffice(s)
        assert.ok(lease(s,key,'sign',0))
      }
      enterSet(s,key==='press'?'press':'home')
    }
    run(s,s.z<3?6:1,{forward:-1});run(s,24,{turn:1})
    assert.equal(action(s),'Leave by the alley',key)
    const p=outlets[key==='finchLobby'?'finch':key]
    use(s)
    assert.equal(s.room,null);assert.ok(dist(p,s)<6)
    assert.ok(openRoad(s.x,s.z));assert.equal(s.stock,3)
    check(s)
  }
})

test('A title on Lower Wacker cannot be boarded through concrete or lost on trade',()=>{
  const s=Object.assign(start(),{x:-85,z:-108,y:lower,cash:15})
  riverStart(s)
  const g=s.loop.garage
  assert.ok(settle(s,'buy','coupe',g.seq,openRoad))
  assert.equal(s.car.y,lower)
  Object.assign(s,{x:s.car.x,z:s.car.z+2.9,y:0})
  assert.equal(closest(s),undefined)
  s.y=lower
  assert.equal(closest(s),'coupe')
  assert.ok(settle(s,'trade','van',g.seq,openRoad))
  assert.equal(s.car.y,lower);assert.equal(g.selected,'van')
  check(s)
})

test('A parked car at either ladder foot leaves a safe landing and a corrupted climb is rejected',()=>{
  const b=blocks[13]
  for(const [top,foot] of [[b.south,b.fire],[b.landing,b.ladder]]){
    const s=Object.assign(start(),top,{y:b.h,roof:b.i,car:{...foot,yaw:0}})
    use(s)
    assert.equal(s.climb.up,false)
    run(s,5)
    check(s)
    const damaged=JSON.parse(capture(s))
    damaged.take.climb.i=16
    assert.equal(restore(JSON.stringify(damaged)),undefined)
    run(s,s.climb.frames-5)
    assert.equal(s.roof,null)
    assert.ok(dist(s,foot)>1.55&&dist(s,foot)<=4)
    assert.equal(s.z,foot.z)
    check(s)
  }
})

test('Driving between Wacker decks marks the appropriate end of a road ramp',()=>{
  const s=Object.assign(start(),{driving:true,x:36,z:-72})
  s.loop.pin='payroll'
  assert.equal(target(s).name,'Wabash ramp')
  assert.equal(target(s).z,-108)
  approach(s,36,-108)
  assert.equal(target(s).name,'Pay Window')
  s.loop.pin='pike'
  assert.equal(target(s).z,-72)
  approach(s,36,-72)
  assert.equal(target(s).name,'Pike’s Ticket Office')
})
