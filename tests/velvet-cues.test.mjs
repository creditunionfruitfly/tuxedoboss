import {test} from 'node:test'
import assert from 'node:assert/strict'
import {playVelvet} from '../src/velvet/cues.js'

function orchestra(){
  const sources=[],tones=[]
  const gain={setValueAtTime(){},exponentialRampToValueAtTime(){}}
  const ctx={state:'running',currentTime:0,
    createBufferSource(){
      const source={connect(){},start(t){this.t=t},stop(t){assert.ok(t>this.t&&t<.6)}}
      sources.push(source)
      return source
    },
    createBiquadFilter(){
      const frequency={}
      tones.push(frequency)
      return {frequency,Q:{},connect(){}}
    },
    createGain:()=>({gain,connect(){}})
  }
  return {ctx,sources,tones}
}

test('each event spots a finite effect or an intentional silence',()=>{
  const scores={}
  for(const [type,n] of Object.entries({enter:2,approach:1,spin:2,contact:2,bypass:2,
    trade:2,receipt:3,exit:2,recover:0,settle:0})){
    const pit=orchestra()
    assert.equal(playVelvet(pit,Object.freeze({type,tick:12})),n)
    scores[type]=pit.tones.map(t=>t.value)
  }
  assert.notDeepEqual(scores.receipt,scores.contact)
  assert.notDeepEqual(scores.trade,scores.contact)
})
test('muting or suspending drops the cue, with no backlog on resume',()=>{
  const pit=orchestra(),event={type:'receipt',tick:14}
  assert.equal(playVelvet({},event),0)
  pit.muted=true
  assert.equal(playVelvet(pit,event),0)
  pit.muted=false;pit.ctx.state='suspended'
  assert.equal(playVelvet(pit,event),0)
  pit.ctx.state='running'
  assert.equal(playVelvet(pit,{type:'settle',tick:30}),0)
  assert.equal(pit.sources.length,0)
})
test('a burst of simultaneous events cannot exceed eight live voices',()=>{
  const pit=orchestra()
  for(let i=0;i<20;i++)playVelvet(pit,{type:'enter'})
  assert.equal(pit.sources.length,8)
  for(const source of pit.sources)source.onended()
  assert.equal(playVelvet(pit,{type:'receipt'}),3)
})
