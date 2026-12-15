import {playTape} from './river-input.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {create,dispatch,choose,use,step,venues,wrap,advance,action} from '../src/sim.js'
import {capture,restore} from '../src/hat/mark.js'
import {riverStart,riverChoice,riverPanel} from '../src/river/rooms.js'
import {site,lower} from '../src/river/district.js'
import {beginRiver,storyTarget,storyHint,storySummary,storyChoice,storyCard,parade,
  liftFare,payLift,storyCrossing,validStory,storySchedule} from '../src/river/story.js'
import {saveCampaign,readCampaign} from '../src/print/archive.js'
import {reconciled} from '../src/print/audit.js'
import {openDesk,printChoice} from '../src/print/desk.js'
import {lease} from '../src/print/homes.js'
import {reserve,tickMarket,newOffice} from '../src/print/dispatch.js'
import {openBook,bookChoice} from '../src/loop/book.js'

function start(cash=8,ending=''){
  const s=create()
  Object.assign(s,{cash,ending})
  riverStart(s,true)
  return s
}
function wait(s,ticks){
  for(let i=0;i<ticks;i++){s.frame++;tickMarket(s)}
}
function pick(s,id,choice){
  const card=storyCard(s,id)
  assert.ok(card.buttons.some(([key])=>key===choice),JSON.stringify({id,choice,card}))
  assert.equal(storyChoice(s,id,choice),true)
  assert.equal(storyChoice(s,id,choice),false)
  assert.ok(validStory(s))
  assert.ok(reconciled(s))
}
function stamp(s,way){
  if(way==='lift'){
    wait(s,1)
    assert.ok(payLift(s))
    assert.equal(payLift(s),false)
  }
  assert.ok(storyCrossing(s,way))
  assert.equal(storyCrossing(s,way),false)
}
function payroll(s,duplicate='swap',wage='return'){
  pick(s,'pike','accept')
  pick(s,'wharf',duplicate)
  pick(s,'payroll',wage)
}
function proofs(s,bundle='light',up='stairs'){
  pick(s,'pip',bundle)
  stamp(s,'stairs')
  pick(s,'pressman','proof')
  stamp(s,up)
}
function hydrate(s){
  const saved=restore(capture(s))
  assert.ok(saved)
  assert.deepEqual(saved.riverStory,s.riverStory)
  assert.equal(saved.cash,s.cash)
  assert.equal(JSON.stringify(saved.print),JSON.stringify(s.print))
  return saved
}

test('The actual three Canary endings keep their tickets, costs and debts on a later visit',()=>{
  for(const ending of ['boss','chorus','press']){
    const s=create()
    Object.assign(s,{mode:'play',x:16,z:-106})
    for(const club of [0,1]){
      assert.ok(dispatch(s,club))
      while(s.crew)step(s)
      if(!club)choose(s,'copy')
    }
    Object.assign(s,{x:venues[2].x,z:venues[2].z})
    use(s)
    choose(s,ending)
    assert.equal(s.ending,ending)
    assert.equal(s.mode,'end')
    assert.equal(s.stock,0)
    riverStart(s)
    assert.equal(beginRiver(s),false)
    assert.match(storyCard(s,'pike').aside,{boss:/private lift/,chorus:/stage door/,press:/cooperative/}[ending])
    payroll(s,'lining','float')
    assert.equal(liftFare(s),ending==='boss'?0:1)
    const before=s.cash
    proofs(s,'plates','lift')
    assert.equal(s.cash,before-Number(ending==='press')-Number(ending!=='boss'))
    pick(s,'pip','inside')
    pick(s,'lot','sign')
    const price=s.cash
    pick(s,'theatre','coop')
    assert.equal(price-s.cash,ending==='boss'?2:0)
    assert.equal(s.riverStory.debt,Number(ending==='chorus'))
    assert.deepEqual(hydrate(s).orders,[true,true])
  }
})

test('All 108 origin, payroll, paper and company combinations pay once and survive return visits',()=>{
  let routes=0
  for(const origin of ['','boss','chorus','press'])for(const wages of ['pass','late','float'])
    for(const page of ['front','inside','late'])for(const key of ['coop','boss','fold']){
      let s=start(12,origin)
      pick(s,'pike','accept')
      pick(s,'wharf','swap')
      if(wages==='late')wait(s,s.riverStory.payDue-s.frame)
      pick(s,'payroll',wages==='float'?'float':'return')
      assert.equal(s.riverStory.wages,wages)
      const terms=storyCard(s,'pike')
      assert.match(terms.aside,liftFare(s)?/\$1 a ride/:/free/)
      if(wages==='float')pick(s,'payroll','settle')
      pick(s,'pike','punch')
      proofs(s)
      if(page==='late')wait(s,s.riverStory.paperDue-s.frame)
      pick(s,'pip',page)
      assert.equal(parade(s),false)
      s=hydrate(s)
      assert.match(storyCard(s,'pressman').title,{front:/Sixteen/,inside:/withheld/,late:/Late/}[page])
      pick(s,'pressman',{front:'ads',inside:'coupon',late:'type'}[page])
      pick(s,'lot','sign')
      pick(s,'theatre',key==='boss'?'lease':key)
      assert.equal(storyTarget(s).id,'beds')
      assert.equal(storyChoice(s,'theatre','curtain'),false)
      pick(s,'beds',{front:'rooms',inside:'voucher',late:'wash'}[page])
      s=hydrate(s)
      assert.match(storyCard(s,'theatre').title,{coop:/six ways/,boss:/lease/,fold:/everyone/}[key])
      pick(s,'theatre','curtain')
      assert.equal(storyTarget(s),null)
      s=hydrate(s)
      const cash=s.cash
      pick(s,'theatre',{coop:'share',boss:'wage',fold:'salvage'}[key])
      assert.equal(s.cash-cash,{coop:3,boss:2,fold:1}[key])
      if(s.riverStory.debt)pick(s,'theatre','debt')
      assert.match(storySummary(hydrate(s)),/Six beds · IV complete/)
      assert.equal(s.riverStory.debt,0)
      assert.equal(s.stock,0)
      routes++
    }
  assert.equal(routes,108)
})

test('The last tick counts, the bell changes the offer, and all routes can finish with no cash',()=>{
  let s=start(0)
  pick(s,'pike','accept')
  pick(s,'wharf','swap')
  assert.equal(s.riverStory.payDue-s.frame,180*24)
  wait(s,180*24-1)
  assert.match(storyHint(s),/1s/)
  assert.ok(storyCard(s,'payroll').buttons.some(([id])=>id==='float'))
  wait(s,1)
  assert.equal(storyChoice(s,'payroll','float'),false)
  pick(s,'payroll','return')
  assert.equal(payLift(s),false)
  pick(s,'pip','light')
  assert.equal(s.riverStory.paperDue-s.frame,150*24)
  assert.equal(storyChoice(s,'pressman','proof'),false)
  stamp(s,'ramp')
  pick(s,'pressman','proof')
  assert.equal(storyChoice(s,'pip','front'),false)
  stamp(s,'ramp')
  wait(s,150*24-1)
  assert.match(storyHint(s),/1s/)
  s=hydrate(s)
  const just=structuredClone(s)
  pick(just,'pip','front')
  assert.equal(just.cash,3)
  wait(s,1)
  assert.equal(storyChoice(s,'pip','front'),false)
  assert.match(storyHint(s),/Small page/)
  pick(s,'pip','late')
  assert.equal(s.cash,1)
  assert.ok(payLift(s))
  assert.equal(s.cash,0)
  pick(s,'lot','sign')
  assert.equal(storyChoice(s,'theatre','coop'),false)
  pick(s,'theatre','fold')
  pick(s,'beds','wash')
  pick(s,'theatre','curtain')
  assert.equal(hydrate(s).cash,0)
})

test('Clerks rotate, Pip relocates, cards wait, stale and out-of-order choices have no effect',()=>{
  const s=start()
  assert.ok(storySummary(s).includes('Pike'))
  assert.equal(storyCard(s,'wax'),null)
  assert.equal(storyChoice(s,'lift','fare'),false)
  assert.equal(storyChoice(s,'pressman','proof'),false)
  const cast=['wharf','payroll','beds'].map(id=>storySchedule(s,id).actor)
  wait(s,720)
  for(const [i,id] of ['wharf','payroll','beds'].entries())assert.notEqual(storySchedule(s,id).actor,cast[i])
  for(const id of ['pike','wharf','payroll','pip','pressman','lot','theatre','beds']){
    assert.equal(storyChoice(s,id,'back'),true)
    assert.ok(storyCard(s,id).line.length)
  }
  payroll(s,'lining')
  pick(s,'pip','plates')
  assert.equal(s.riverStory.paperDue-s.frame,180*24)
  assert.equal(storySchedule(s,'pressman').actor,'pip')
  assert.notEqual(storySchedule(s,'pip').actor,'pip')
  stamp(s,'stairs')
  Object.assign(s,{mode:'river',riverPage:'pressman'})
  const before=structuredClone(s)
  for(let i=0;i<3600;i++)step(s,{forward:1})
  riverChoice(s,'proof',s.loop.serial-1)
  assert.deepEqual(s,before)
  riverChoice(s,'proof',s.loop.serial)
  assert.equal(storySchedule(s,'pip').actor,'pip')
  assert.notEqual(storySchedule(s,'pressman').actor,'pip')
  assert.equal(s.mode,'play')
})

test('Dispatch slips and rental keys remain verifiable after the player moves away',()=>{
  const s=start(6)
  s.high.key='wake'
  assert.ok(lease(s,'finch','sign',0))
  payroll(s,'lining','float')
  assert.equal(storyChoice(s,'payroll','slip'),false)
  assert.ok(reserve(s,0,0,0))
  wait(s,s.print.orders[0].left)
  const cost=s.cash
  pick(s,'payroll','slip')
  assert.equal(cost-s.cash,2)
  assert.equal(liftFare(s),0)
  proofs(s)
  pick(s,'pip','inside')
  pick(s,'lot','sign')
  pick(s,'theatre','lease')
  pick(s,'beds','tenant')
  wait(s,1)
  assert.ok(lease(s,'finch','leave',1))
  assert.equal(s.print.lease,null)
  wait(s,3000)
  assert.equal(hydrate(s).riverStory.beds,'tenant')
  const copy=structuredClone(s)
  copy.print.orders[0].closed=copy.frame
  assert.equal(validStory(copy),false)
  const other=structuredClone(s)
  other.print.leases[0].until=10
  assert.equal(validStory(other),false)
})

test('A forged branch, skipped crossing, duplicate charge or edited deadline cannot replace the intact archive',()=>{
  const s=start(),data=new Map()
  const store={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null}
  payroll(s,'lining','float')
  proofs(s,'plates','lift')
  pick(s,'pip','front')
  assert.match(saveCampaign(s,store),/saved/)
  for(const edit of [
    a=>{a.paperDue++},a=>{a.origin='boss'},a=>{a.curtain=true},a=>{a.book[2].posted=false},
    a=>{a.book[2].dollars++},a=>{a.book[2].choice='return'},a=>{a.book.splice(4,1)},
    a=>{a.book.push({...a.book.at(-1)})},a=>{a.book[0].at=NaN}
  ]){
    const damaged=structuredClone(s)
    edit(damaged.riverStory)
    assert.equal(validStory(damaged),false)
    assert.match(saveCampaign(damaged,store),/verification/)
    assert.deepEqual(readCampaign(store).state.riverStory,s.riverStory)
  }
})

test('A version 4 night shift can opt in at the River Book with an occupied courier slot and a private key',()=>{
  const original=create()
  Object.assign(original,{mode:'play',orders:[true,true],free:true,choice:'copy',ending:'press',cash:4,stock:2,bonus:1})
  original.print=newOffice(original)
  assert.ok(lease(original,'finch','sign',0))
  assert.ok(reserve(original,0,2,0))
  wait(original,60)
  const old=JSON.parse(capture(original))
  old.version=4
  const s=restore(JSON.stringify(old))
  assert.ok(s)
  openBook(s)
  assert.ok(bookChoice(s,'river',s.loop.serial))
  riverChoice(s,'continue',s.loop.serial)
  assert.equal(s.riverStory.origin,'press')
  assert.equal(s.stock,2)
  assert.equal(s.bonus,1)
  assert.deepEqual(s.print,original.print)
  const resumed=hydrate(s)
  payroll(resumed)
  wait(resumed,500)
  assert.equal(hydrate(resumed).print.orders[0].phase,'paid')
  assert.equal(resumed.print.book.filter(line=>line.kind==='receipt').length,1)
  assert.deepEqual(resumed.print.lease,original.print.lease)
})

test('Clearing the transient sound queue between decisions leaves the game and payouts identical',()=>{
  const heard=start(),muted=start()
  const route=[['pike','accept'],['wharf','swap'],['payroll','return'],['pip','light'],
    ['crossing','stairs'],['pressman','proof'],['crossing','stairs'],['pip','front'],
    ['lot','sign'],['theatre','coop'],['beds','wash'],['theatre','curtain']]
  for(const [id,choice] of route){
    for(const s of [heard,muted]){
      if(id==='crossing')stamp(s,choice)
      else pick(s,id,choice)
    }
    muted.sound.length=0
    assert.equal(capture(heard),capture(muted))
  }
  assert.deepEqual(heard.sound,['click','laugh','click','click','swish','clap','laugh','click','laugh','clap'])
})

test('From Pike to curtain by actual inputs with mid-stair and lift resumes, one courier and both theatre doors at six host rates',()=>{
  const {reel,reference}=playTape()
  if(process.env.RIVER_TRACE){
    const {take}=JSON.parse(reference)
    console.log({ticks:take.frame,cash:take.cash,saves:reel.filter(([command])=>command==='save').length,
      route:take.riverStory.book.map(b=>[b.at,b.id,b.choice,b.dollars]),sha256:createHash('sha256').update(reference).digest('hex')})
  }
  for(const host of [24,30,60,90,120,144]){
    assert.equal(playTape(reel,host,true),reference)
    assert.equal(playTape(reel,host,false),reference)
  }
})

test('Alternate street walks revisit Pike and the press before housing the company under a lease or after cancellation',()=>{
  for(const edition of ['inside','late']){
    const {reel,reference}=playTape(null,24,true,edition)
    const {take:{riverStory:r}}=JSON.parse(reference)
    assert.equal(r.edition,edition)
    assert.equal(r.key,edition==='inside'?'boss':'fold')
    assert.equal(r.beds,edition==='inside'?'voucher':'rooms')
    assert.ok(r.punch&&r.dividend&&r.encore)
    assert.equal(playTape(reel,60,false),reference)
  }
})
