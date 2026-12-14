import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,graph,change,ready} from '../scripts/sprint01.mjs'
function finish(tasks,key){
  for(const op of ['start','submit','verify'])change(tasks,op,key,'fixture')
}
test('a handoff cannot skip dependencies, evidence or review',()=>{
  const t=initial()
  assert.deepEqual(ready(t),['survey'])
  assert.throws(()=>change(t,'start','join','premature'))
  assert.throws(()=>change(t,'start','survey',''))
  assert.throws(()=>change(t,'verify','survey','premature'))
  finish(t,'survey');finish(t,'contract')
  assert.deepEqual(ready(t),['script','corner','look','state'])
  change(t,'block','look','tool unavailable');assert.ok(!ready(t).includes('look'))
  change(t,'resume','look','restored');assert.ok(ready(t).includes('look'))
})
test('a failed review invalidates only the affected dependency chain',()=>{
  const t=initial()
  for(const [key] of graph)finish(t,key)
  assert.deepEqual(ready(t),[])
  change(t,'rework','corner','door obstructs exit')
  assert.deepEqual(ready(t),['corner'])
  assert.equal(t.pit.state,'verified');assert.equal(t.look.state,'verified')
  assert.equal(t.motion.state,'planned');assert.equal(t.review.state,'planned')
  finish(t,'corner');assert.equal(t.corner.attempts,2);assert.deepEqual(ready(t),['motion'])
})
