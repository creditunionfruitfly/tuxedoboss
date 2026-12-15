import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync} from 'node:fs'
import {Scene,Vector3} from 'three'
import {inventory,loadCast,performer} from '../src/cast/library.js'
import {newsRoute,rivalTake,streetCast} from '../src/cast/street.js'
import {storyStage} from '../src/cast/story.js'
import {movement} from '../src/velvet/blackie.js'
import {create,step,dispatch,tower,venues} from '../src/sim.js'

globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})}
await loadCast()
const takes=inventory()
const roster=['blackie','the-boss','alma','pip','porter-west','porter-east','state','wabash',
  'washington','clark','roof-host','brass','bass','keys']
const point=(actor,joint)=>actor.joint(joint).getWorldPosition(new Vector3())
test('individual editable masters, distinct skins, three bounded detail levels and complete bindings',()=>{
  assert.deepEqual([...takes.keys()].sort(),roster.slice().sort())
  const geometry=new Set()
  for(const name of roster){
    assert.ok(existsSync(new URL('../art/ensemble/source/'+name+'.blend',import.meta.url)))
    const actor=performer(new Scene(),name)
    for(const [level,root] of actor.levels.entries()){
      const cap=roster.indexOf(name)<2?[65000,25000,8000]:[30000,12000,4000]
      let triangles=0
      const hash=createHash('sha256')
      actor.lod(level)
      assert.deepEqual(actor.levels.map(m=>m.visible),[0,1,2].map(i=>i===level))
      root.traverse(node=>{
        if(!node.isMesh)return
        assert.ok(node.isSkinnedMesh)
        assert.equal(node.skeleton.bones.length,49)
        const {attributes:a,index}=node.geometry
        triangles+=index.count/3
        assert.ok(index.array.every(i=>i<a.position.count))
        assert.ok(a.position.array.every(Number.isFinite)&&a.normal.array.every(Number.isFinite))
        assert.ok(a.skinIndex.array.every(i=>i<49))
        hash.update(a.position.array)
        const w=a.skinWeight.array
        for(let i=0;i<w.length;i+=4)assert.equal(w[i]+w[i+1]+w[i+2]+w[i+3],255)
      })
      assert.ok(triangles>0&&triangles<=cap[level],name+' '+triangles)
      geometry.add(hash.digest('hex'))
    }
  }
  assert.equal(geometry.size,3*roster.length)
})

test('all 113 saved performances seek at 24 Hz, stay finite and replay after a cut',()=>{
  let count=0
  for(const name of roster){
    const actor=performer(new Scene(),name)
    const read=()=>['Head','Hand.L','Foot.R','Tail8'].flatMap(k=>point(actor,k).toArray())
    for(const [key,n] of takes.get(name)){
      const clip=actor.clips.get(key)
      assert.ok(clip.validate()&&n>=8)
      for(const track of clip.tracks){
        assert.ok(track.times.every(t=>Math.abs(t*24-Math.round(t*24))<1e-4))
        assert.ok(track.values.every(Number.isFinite))
      }
      const t=Math.floor(n*.37)
      actor.play(key,t)
      const before=read()
      for(let i=0;i<=n;i++){
        actor.play(key,i)
        assert.ok(read().every(Number.isFinite))
      }
      actor.play('Idle',58)
      actor.play(key,t)
      assert.deepEqual(read(),before,name+' / '+key)
      count++
    }
  }
  assert.equal(count,113)
})

test('opposing ladder contacts stay on the north face in both directions',()=>{
  for(const name of ['blackie','pip']){
    const actor=performer(new Scene(),name)
    for(const down of name==='pip'?[false]:[false,true]){
      for(let i=0;i<16;i++){
        actor.pose({x:0,z:0,y:i*.85/16,face:0,take:down?'LadderDown':'LadderUp',tick:down?16-i:i})
        const foot=point(actor,i<8?'Foot.L':'Foot.R')
        const hand=point(actor,i<8?'Hand.R':'Hand.L')
        const dz=i<8?0:.425
        assert.ok(Math.abs(foot.y-.345-dz)<.001)
        assert.ok(Math.abs(hand.y-(name==='pip'?1.10:1.525)-dz)<.035)
        assert.ok(Math.abs(hand.z-.28)<.028)
      }
    }
  }
})

test('Pip reaches each paid destination at its reservation deadline without projection side effects',()=>{
  const scene=new Scene(),project=streetCast(scene),hero=performer(scene,'blackie')
  for(const to of [0,1]){
    const s={...create(),mode:'ledger'}
    assert.ok(dispatch(s,to))
    const progress=new Set()
    while(s.crew){
      const mark=newsRoute(s.crew)
      progress.add(mark.take)
      if(s.crew.time===1){
        assert.equal(mark.take,'Deliver')
        assert.equal(mark.z,venues[to].z)
        assert.equal(mark.y,to?tower.h:0)
      }
      const state=structuredClone(s)
      project(s,s.frame,hero)
      assert.deepEqual(s,state)
      step(s)
    }
    assert.equal(s.frame,to?768:504)
    assert.ok(progress.has('Carry')&&progress.has('Run')&&progress.has('LadderUp')===Boolean(to))
    assert.deepEqual([s.cash,s.stock,s.orders[to]],[4,2,true])
  }
})

test('distance, steering, stunts, recoveries and car impact select the right takes',()=>{
  const select=p=>movement(p,18)[0]
  for(const [p,key] of [[{},'Idle'],[{travel:.1,strideZ:-1},'Back'],[{travel:.35},'Run'],
    [{steering:-1},'TurnLeft'],[{driving:true,wheel:7},'SteerRight'],[{driving:true,wheel:-8},'SteerLeft'],
    [{stun:10},'Slip'],[{dodge:9},'Dodge'],[{climb:{t:1,frames:40}},'Mount'],
    [{climb:{t:38,frames:40}},'Dismount']])assert.equal(select(p),key)
  for(const fall of ['Trip','Dive']){
    const s={...create(),mode:'play',driving:fall==='Dive',dodge:fall==='Trip'?9:0}
    const r=s.rivals[0]
    Object.assign(r,{x:s.x,z:s.z-1})
    step(s)
    assert.equal(rivalTake(r,s.frame)[0],fall)
    for(let i=0;i<20;i++)step(s)
    assert.equal(rivalTake(r,s.frame)[0],'Down')
    while(r.down>16)step(s)
    assert.equal(rivalTake(r,s.frame)[0],'Rise')
  }
})

test('all story and ending stages leave gameplay, sound and the ledger untouched',()=>{
  const shoot=storyStage()
  for(const mode of ['brief','alma','ledger','pact','final','end']){
    for(const ending of mode==='end'?['press','boss','chorus']:['']){
      const s={...create(),mode,ending}
      const before=structuredClone(s)
      for(let t=0;t<144;t+=3){
        const {stage}=shoot(s,t,.95)
        assert.ok(stage.getObjectByName(mode==='alma'?'alma':'blackie').visible)
        if(['brief','final','end'].includes(mode))assert.ok(stage.getObjectByName('the-boss').visible)
      }
      assert.deepEqual(s,before)
    }
  }
})
