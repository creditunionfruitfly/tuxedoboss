import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../src/sim.js'
import {velvetState,enter,leave,begin,updateAct,receipt,service} from '../src/velvet/state.js'

const spawn={x:0,z:3.5},outside={x:3.3,z:-29.5,yaw:-Math.PI/2}
const street=()=>({...create(),...velvetState(),mode:'play',...outside})
function visit(){
  const s=street()
  assert.ok(enter(s,spawn))
  return s
}
function run(s,n,hooks){
  for(let i=0;i<n;i++){
    s.frame++
    updateAct(s,hooks)
  }
}
const marks=s=>s.events.map(e=>[e.type,e.tick])

test('door transitions clear transient motion and preserve the street and inventory',()=>{
  const s=street(),car={...s.car},rivals=structuredClone(s.rivals)
  for(const guard of [{driving:true},{climb:{}},{roof:0},{mode:'pause'},{stun:1}]){
    assert.equal(enter({...s,...guard},spawn),false)
  }
  for(let i=1;i<=20;i++){
    Object.assign(s,{dodge:10,travel:.2,speed:6})
    assert.ok(enter(s,spawn))
    assert.equal(enter(s,spawn),false)
    assert.deepEqual([s.room,s.x,s.z,s.yaw,s.dodge,s.travel,s.speed],['velvet',0,3.5,0,0,0,0])
    s.mode='pause'
    assert.equal(leave(s,outside),false)
    s.mode='play'
    run(s,1)
    assert.ok(leave(s,outside))
    assert.equal(leave(s,outside),false)
    assert.deepEqual([s.room,s.x,s.z,s.yaw,s.stock,s.cash],[null,3.3,-29.5,-Math.PI/2,3,2])
    assert.deepEqual(s.events.splice(0),[
      {type:'enter',tick:i-1,room:'velvet',actor:'Blackie',encounter:i},
      {type:'exit',tick:i,room:'velvet',actor:'Blackie',encounter:i}
    ])
  }
  assert.deepEqual(s.car,car)
  assert.deepEqual(s.rivals,rivals)
})

test('spin, trade and contacts stay on the same ticks at six host cadences',()=>{
  const trace=[['enter',0],['approach',0],['spin',6],['contact',16],['settle',36],
    ['trade',36],['receipt',50],['settle',66]]
  for(const hz of [24,30,60,90,120,144]){
    const s=visit(),clock={}
    assert.ok(begin(s,'spin'))
    assert.equal(begin(s,'spin'),false)
    const pay=()=>{
      s.orders[0]=true
      s.stock--;s.cash+=3
      return receipt(s,'Blackie')
    }
    for(let i=0;i<=10*hz;i++)advance(clock,1000*i/hz,()=>{
      run(s,1,{interrupt:s.frame===6,pay}) // too late to cancel tick 7
      if(s.frame===36)assert.ok(begin(s,'trade'))
    })
    assert.deepEqual(marks(s),trace)
    assert.deepEqual([s.frame,s.pts,s.gag,s.act,s.stock,s.cash],[240,1,'spin',null,2,5])
    assert.equal(begin(s,'spin'),false)
    assert.equal(begin(s,'trade'),false)
    s.events.length=0
    assert.equal(receipt(s,'Blackie'),false)
    assert.equal(s.events.length,0)
    assert.ok(leave(s,outside));assert.ok(enter(s,spawn))
    assert.equal(service(s),'served')
    assert.equal(begin(s,'trade'),false)
    assert.equal(receipt(s,'Pip'),false)
  }
})

test('walking around, blocked landing and wind-up interruption restore control without points',()=>{
  for(const [kind,clear,delay,hooks] of [
    ['bypass',true,0,{}],['spin',false,0,{}],['spin',true,6,{clear:false}],['spin',true,2,{interrupt:true}]
  ]){
    const s=visit()
    assert.ok(begin(s,kind,clear))
    if(delay){run(s,delay-1);run(s,1,hooks)}
    assert.equal(s.act.kind,'bypass')
    run(s,18)
    assert.deepEqual(marks(s).slice(-2),[['bypass',delay],['settle',delay+18]])
    assert.deepEqual([s.gag,s.pts,s.act,s.stock,s.cash],['bypass',0,null,3,2])
    assert.ok(leave(s,outside))
  }
})

test('Pip reservation and same-tick arrival beat a stale trade without a second payment',()=>{
  for(const pending of [false,true]){
    const s=visit()
    if(pending){assert.ok(begin(s,'trade'));run(s,13)}
    s.crew={to:0};s.stock--;s.cash--
    assert.equal(service(s),'pip')
    assert.equal(begin(s,'trade'),false)
    assert.equal(receipt(s,'Pip'),false)
    s.frame++;s.crew=null;s.orders[0]=true;s.cash+=3
    assert.ok(receipt(s,'Pip'))
    updateAct(s,{pay:()=>assert.fail('duplicate payment')})
    assert.equal(service(s),'served')
    assert.equal(s.act,null)
    assert.equal(begin(s,'trade'),false)
    assert.deepEqual([s.stock,s.cash],[2,4])
    assert.deepEqual(s.events.filter(e=>e.type==='receipt'),[
      {type:'receipt',tick:s.frame,room:'velvet',actor:'Pip',encounter:1}
    ])
  }
})

test('trade freezes before contact, ticks in ledger and tolerates a rejected commit',()=>{
  const s=visit()
  s.crew={to:1};s.stock--;s.cash--
  assert.ok(begin(s,'trade'))
  run(s,13)
  s.mode='pause'
  const frozen=structuredClone(s)
  updateAct(s,{pay:()=>assert.fail('paused')})
  assert.deepEqual(s,frozen)
  s.mode='ledger'
  run(s,1,{pay:()=>false})
  assert.equal(s.act,null)
  assert.deepEqual(marks(s),[['enter',0],['trade',0],['settle',14]])
  s.mode='play'
  s.stock=1
  assert.equal(service(s),'closed')
  assert.equal(begin(s,'trade'),false)
})

test('load failure recovers mid-act without consuming a tin or duplicating the visit',()=>{
  for(const kind of ['spin','trade','bypass']){
    const s=visit()
    begin(s,kind);run(s,9)
    s.mode='pause'
    assert.ok(leave(s,outside,true))
    assert.equal(leave(s,outside,true),false)
    assert.equal(s.events.at(-1).type,'recover')
    s.mode='play';run(s,30)
    assert.deepEqual([s.x,s.z,s.act,s.stock,s.cash,s.pts],[outside.x,outside.z,null,3,2,0])
    assert.ok(enter(s,spawn))
    assert.equal(s.encounter,2)
  }
})

test('night shift ignores story receipts, accepts only its turn and can repeat after refill',()=>{
  const s=visit()
  s.orders.fill(true);s.stock=1
  assert.ok(receipt(s,'Blackie'))
  s.free=true
  for(const bonus of [0,3]){
    s.bonus=bonus
    assert.equal(service(s),'open')
    assert.ok(begin(s,'trade'))
    run(s,30,{pay:()=>{s.bonus++;s.stock--;s.cash+=3;return receipt(s,'Blackie')}})
    assert.equal(receipt(s,'Blackie'),false)
    assert.equal(service(s),'closed')
    s.stock=1
    assert.equal(service(s),'closed')
  }
  assert.equal(s.events.filter(e=>e.type==='receipt').length,3)
  s.stock=0;s.bonus=6
  assert.equal(service(s),'closed')
})
