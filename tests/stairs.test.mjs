import test from 'node:test'
import assert from 'node:assert/strict'
import {OrthographicCamera,Raycaster,Scene,Vector3} from 'three'
import {create,step,use,action,dispatch,choose} from '../src/sim.js'
import {loadCast} from '../src/cast/library.js'
import {blackie} from '../src/velvet/blackie.js'
import {stalls,enterHall,stairPoint,well} from '../src/hat/routes.js'
import {stairSet,stairPose,frameHall,highStage} from '../src/hat/stage.js'
import {capture,restore} from '../src/hat/mark.js'
import {saveCampaign,readCampaign} from '../src/print/archive.js'

function atFloor(floor){
  const s=Object.assign(create(),{mode:'play'})
  enterHall(s,floor,stalls[0])
  step(s)
  return s
}
const top=12*well.ticks
test('all twelve flights in one uninterrupted hold both ways, with turnarounds and no room cuts',()=>{
  const s=atFloor(0)
  use(s)
  const cut=s.cut
  for(const forward of [1,-1]){
    for(let i=1;i<=top;i++){
      const {x,y,z}=s
      step(s,{forward})
      const q=forward>0?i:top-i
      assert.equal(s.high.stairs.q,q)
      assert.equal(s.cut,cut)
      assert.ok((s.y-y)*forward>=0)
      const stride=Math.hypot(s.x-x,s.y-y,s.z-z)
      assert.ok(stride>.075&&stride<.1,'discontinuity at '+q)
      const door=Math.abs(q-Math.round(q/448)*448)<=16
      assert.equal(action(s).startsWith('Enter '),door)
      if(q%well.ticks===0){
        const mark=structuredClone(s.high.stairs)
        for(const mode of ['play','ledger','pause']){
          s.mode=mode
          for(let n=0;n<30;n++)step(s,{forward:mode==='play'?.09:1})
          assert.deepEqual(s.high.stairs,mark)
        }
        s.mode='play'
        step(s,{forward:-forward});step(s,{forward})
        assert.deepEqual(s.high.stairs,mark)
      }
    }
    step(s,{forward})
    assert.equal(s.y,forward>0?42:0)
  }
  use(s)
  assert.equal(s.high.stairs,null)
  assert.equal(action(s),'Service stairs')
})

test('legacy stairs resume in place after a reversal, preserving the hatbox and Pip’s delivery',()=>{
  for(const [from,to] of [[0,1],[2,1],[2,3],[3,2]]){
    for(const t of [0,1,35,36,37,67,72,108,143,144]){
      const s=atFloor(from)
      assert.ok(dispatch(s,0))
      s.high.stairs={from,to,n:144,t}
      s.high.box='carry'
      s.y=(from+(to-from)*t/144)*14
      const old=JSON.stringify({version:4,take:s})
      const copy=restore(old)
      assert.ok(copy)
      assert.ok(Math.abs(s.y-copy.y)<.023)
      assert.equal(copy.high.stairs.dir,to-from)
      const store=new Map()
      const memory={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)??null}
      assert.match(saveCampaign(copy,memory),/saved/)
      const live=readCampaign(memory).state
      const pos=live.high.stairs.q
      for(let i=0;i<600;i++)step(live)
      assert.equal(live.high.stairs.q,pos)
      assert.equal(live.high.box,'carry')
      assert.equal(live.mode,'play')
      assert.deepEqual([live.cash,live.stock,live.orders],[4,2,[true,false]])
      for(let i=pos;i<top;i++)step(live,{forward:1})
      use(live);step(live);assert.equal(live.mode,'pact')
      choose(live,'copy')
      assert.equal(live.high.floor,3)
      assert.equal(live.high.stairs,null)
      assert.deepEqual([live.cash,live.stock],[4,2])
    }
  }
})
test('impossible heights, directions, occupations and damaged stair saves fail closed',()=>{
  const s=atFloor(1);use(s);step(s,{forward:1})
  for(const change of [p=>p.x++,p=>p.y++,p=>p.high.stairs.q++,p=>p.high.stairs.dir=0,
    p=>p.high.stairs.q=-1,p=>p.high.stairs.q=top+1,p=>p.room='velvet',p=>p.high.lift.waiting=1]){
    const doc=JSON.parse(capture(s))
    change(doc.take)
    assert.equal(restore(JSON.stringify(doc)),undefined)
  }
})

// Exercise the game meshes, skinned pose and camera. Only the lettering and
// contact shadow use a canvas, so neither texture needs a browser here.
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){},scale(){},strokeRect(){},fillText(){},
  save(){},restore(){},translate(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},fill(){},arc(){},stroke(){}
})})}
test('the projector retains the entire well through every switchback and releases its adjusted stride in the hall',async()=>{
  await loadCast()
  const project=highStage(),s=atFloor(0)
  use(s)
  function fixtures(){
    const {stage}=project(s,16/9),batches=[]
    stage.traverseVisible(o=>{if(o.isInstancedMesh)batches.push(o.uuid)})
    return batches
  }
  const wellIDs=fixtures()
  assert.ok(wellIDs.length>0)
  for(const forward of [1,-1]){
    for(let i=1;i<=top;i++){
      step(s,{forward})
      if(Math.abs(i-Math.round(i/well.ticks)*well.ticks)<=17)assert.deepEqual(fixtures(),wellIDs)
    }
  }
  use(s);step(s,{turn:1})
  // Seek straight to the same authored walk frame that was just sampled
  // with planted feet on the stair. The bent knee and tail should reset.
  s.walk=5*1.71*2.45/24
  const hall=project(s,16/9).stage,fresh=highStage()(s,16/9).stage
  for(const name of ['Head','Tail8','ShinL','FootR']){
    const position=scene=>scene.getObjectByName(name).getWorldPosition(new Vector3())
    assert.deepEqual(position(hall),position(fresh))
  }
})
test('the stance paw holds each tread going up and down, with both flights visible through every turn',async()=>{
  await loadCast()
  const scene=new Scene(),actor=blackie(scene,8)
  const {stage}=stairSet(scene)
  stage.updateMatrixWorld(true)
  const camera=new OrthographicCamera(-1,1,1,-1,.08,95)
  for(const dir of [1,-1]){
    for(let step=0;step<=top;step++){
      const q=dir>0?step:top-step
      const n=Math.round(q/4),side=n%2?-1:1
      stairPose(actor,{q,dir})
      const p=stairPoint(n*4,dir)
      const foot=actor.joint(side>0?'Foot.L':'Foot.R').getWorldPosition(new Vector3())
      const planted=new Vector3(p.x-side*.14*Math.cos(p.yaw),p.y+.056,p.z-side*.14*Math.sin(p.yaw))
      assert.ok(foot.distanceTo(planted)<.001,'paw slides at '+q)
      if(q%4===0){
        const down=new Raycaster(foot,new Vector3(0,-1,0),0,.1)
        const hit=down.intersectObject(stage)[0]
        assert.ok(hit&&Math.abs(hit.distance-.056)<.001,'no tread under paw at '+q)
      }
      const landing=Math.round(q/well.ticks)*well.ticks
      if(Math.abs(q-landing)>18)continue
      const mark=actor.root.position
      for(const aspect of [16/9,390/844,844/390,320/568]){
        frameHall(camera,aspect,'stairs',mark.y,mark.z)
        for(const dq of [-well.ticks,-16,0,16,well.ticks]){
          if(landing+dq<0||landing+dq>top)continue
          const {x,y,z}=stairPoint(landing+dq)
          const screen=new Vector3(x,y,z).project(camera)
          assert.ok(Math.abs(screen.x)<.9&&Math.abs(screen.y)<.9&&Math.abs(screen.z)<1)
        }
      }
      const eye=camera.getWorldDirection(new Vector3()).negate()
      const head=actor.head.getWorldPosition(new Vector3())
      assert.equal(new Raycaster(head,eye,.01,21).intersectObject(stage).length,0,'blocked face at '+q)
    }
  }
})
