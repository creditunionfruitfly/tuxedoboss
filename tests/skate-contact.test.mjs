import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step,pratfall,dist,advance,HZ} from '../src/sim.js'
import {capture,restore} from '../src/hat/mark.js'

function run(s,n,input){
  for(let i=0;i<n;i++)step(s,input)
}
function madison(){
  // Fresh Reel I, back down State to the tracks, sidestep west and
  // turn toward the Post Office. All keys are up before contact.
  const s=Object.assign(create(),{mode:'play'})
  run(s,20);run(s,93,{forward:-1,run:true})
  run(s,169,{side:-1});run(s,14,{turn:-1})
  assert.equal(s.slips,0)
  run(s,11)
  assert.equal(s.rivals[3].fell,s.frame)
  assert.deepEqual([s.slips,s.stun,s.rivals[3].down,s.heat],[1,18,72,2])
  return s
}

test('Post Office · one roller skate fall per contact through recovery and reload',()=>{
  const first=madison(),{x,z,frame}=first
  for(const delay of [0,18,72,90]){
    const s=structuredClone(first)
    run(s,delay)
    const copy=restore(capture(s))
    assert.ok(copy)
    run(copy,20*HZ-delay)
    run(s,20*HZ-delay)
    const r=copy.rivals[3]
    assert.equal(copy.slips,1,'same doorman tripped stationary Blackie again')
    assert.deepEqual([copy.x,copy.z,copy.stun,copy.heat,copy.stock,r.fell,r.down],[x,z,0,0,3,frame,0])
    assert.ok(dist(copy,r)>.9,'doorman walked into Blackie')
    assert.equal(copy.sound.filter(a=>a==='bang').length,0)
    assert.equal(capture(copy),capture(s))
  }
})

test('a real break in contact re-arms the same doorman, including while down',()=>{
  for(const wait of [18,100]){
    const s=madison(),r=s.rivals[3]
    run(s,wait)
    const small=structuredClone(s)
    run(small,3,{side:-1})
    assert.ok(dist(small,small.rivals[3])>1.18&&dist(small,small.rivals[3])<1.65)
    run(small,3,{side:1})
    run(small,80)
    assert.equal(small.slips,1,'tiny backstep re-armed the gag')
    run(s,7,{side:-1})
    assert.ok(dist(s,r)>1.65)
    run(s,7,{side:1})
    run(s,100)
    assert.equal(s.slips,2,'fresh contact must still trip Blackie')
    assert.ok(r.fell>307)
  }
})

test('another doorman, a deliberate spin and a vehicle dive remain independent',()=>{
  const first=madison()
  run(first,73)
  const other=structuredClone(first)
  Object.assign(other.rivals[1],{x:other.x+.9,z:other.z})
  step(other)
  assert.equal(other.slips,2)
  assert.equal(other.rivals[1].fell,other.frame)
  assert.equal(other.rivals[3].fell,307)
  for(const driving of [false,true]){
    const s=structuredClone(first)
    if(driving)s.driving=true
    else pratfall(s)
    step(s)
    assert.deepEqual([s.pts,s.slips,s.rivals[3].down,s.rivals[3].fall],[1,1,5*HZ,driving?'Dive':'Trip'])
  }
})

test('stationary Madison contact resolves identically across host rates',()=>{
  let expected
  for(const rate of [24,30,60,90,120,144]){
    const s=madison(),clock={}
    for(let i=0;i<=rate*10;i++)advance(clock,i*1000/rate,()=>step(s))
    assert.deepEqual([s.frame,s.slips],[547,1])
    expected??=capture(s)
    assert.equal(capture(s),expected)
  }
})
