import test from 'node:test'
import assert from 'node:assert/strict'
import {alma} from '../src/velvet/dialogue.js'

const gags=['','spin','bypass']
test('Alma offers the same terms on either route and after walking away',()=>{
  for(const gag of gags){
    const card=alma('open',gag)
    assert.deepEqual(card.choices.map(c=>c.id),['give','later'])
    assert.match(card.choices[0].label,/tin/i)
    assert.match(card.choices[1].label,/later/i)
    assert.match(card.aside,/\$3.*receipt/)
    assert.deepEqual(alma('open',gag),card)
  }
})
test('Pip, an existing receipt and closing time each get a silent dismissal, never a sale',()=>{
  for(const [status,meaning] of [['pip',/Pip.*en route/],['served',/receipt.*issued/],['closed',/closed/]]){
    for(const gag of gags){
      const card=alma(status,gag)
      assert.match(card.aside,meaning)
      assert.deepEqual(card.choices.map(c=>c.id),['later'])
    }
  }
})
test('the physical joke reads on a small silent card and never changes the choices',()=>{
  for(const status of ['open','pip','served','closed']){
    const [plain,spin,bypass]=gags.map(gag=>alma(status,gag))
    assert.match(spin.line,/hat/i)
    assert.match(bypass.line,/tip/i)
    assert.equal(new Set([plain.line,spin.line,bypass.line]).size,3)
    for(const card of [plain,spin,bypass]){
      assert.equal(card.title,'Alma Bell')
      assert.deepEqual(card.choices,plain.choices)
      assert.ok(card.line.length<=80 && card.aside.length<=64)
      for(const {label} of card.choices)assert.ok(label.length>0 && label.length<=22)
    }
  }
})
test('a stale card cannot alter the next visit and an unknown status fails closed',()=>{
  const old=alma('open','spin')
  old.choices[0].id='later'
  old.choices.pop()
  assert.deepEqual(alma('open','spin').choices.map(c=>c.id),['give','later'])
  assert.deepEqual(alma('unknown','lost'),alma('closed',''))
})
