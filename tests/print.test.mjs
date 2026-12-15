import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {create,step,advance,choose,use,dispatch,target,action,openRoad,dist} from '../src/sim.js'
import {request} from '../src/hat/lift.js'
import {capture,restore} from '../src/hat/mark.js'
import {stream,placeById,streetMemory} from '../src/loop/grid.js'
import {settle} from '../src/loop/motor.js'
import {openBook,bookChoice,startStreet} from '../src/loop/book.js'
import {startPrint,openDesk,printChoice,outcome,printCard} from '../src/print/desk.js'
import {available,lease,homes,term,trip,late,current} from '../src/print/homes.js'
import {reserve,quote,cancel,order,settleOrder,takeParcel,clubs,runnerPosition,shortage} from '../src/print/dispatch.js'
import {readCampaign,saveCampaign} from '../src/print/archive.js'

function start(){
  const s=create()
  startPrint(s)
  return s
}
function run(s,n,input){for(let j=0;j<n;j++)step(s,input)}
function arrive(s){
  for(let i=0;i<1800&&s.print.trip;i++)step(s)
  assert.equal(s.print.trip,null,'cab did not reach the address')
}
function pick(s,...commands){
  for(const id of commands){
    const n=s.print.serial
    assert.ok(printChoice(s,id,n),id+' on '+s.print.page)
    assert.equal(printChoice(s,id,n),false,'stale '+id)
  }
}
function desk(s,...commands){openDesk(s);pick(s,...commands)}
function verify(s){
  const raw=capture(s),copy=restore(raw)
  assert.ok(copy,'all accounts reconcile at '+s.frame)
  assert.equal(capture(copy),raw)
  return copy
}
function exit(s){
  run(s,4,{forward:-1});use(s);assert.equal(s.room,null);step(s)
}
function office(deal='copy',meeting='organize'){
  const s=start()
  desk(s,'news',deal,'board','runner-0','quote-0-0','send-0-0-0','runner-1','quote-1-2','send-1-2-1')
  run(s,360);pick(s,'desk','news',meeting,'back')
  return verify(s)
}

test('two live runs, a quoted lift queue, last tin contention and zero-cash typesetting',()=>{
  const s=start(),p=s.print
  for(let i=0;i<3;i++)assert.ok(request(s.high.lift,0,3,'mail'))
  assert.equal(quote(s,1,1).wait,144)
  assert.ok(reserve(s,0,0,0))
  const raw=capture(s)
  assert.equal(reserve(s,1,0,1),false,'one open slot')
  assert.equal(reserve(s,1,1,0),false,'stale ticket')
  assert.equal(capture(s),raw)
  assert.ok(reserve(s,1,1,1))
  assert.deepEqual([p.stock,s.cash,s.stock],[2,0,3])
  assert.ok(!dispatch(s,0))
  desk(s,'work')
  run(s,120)
  assert.equal(s.cash,1)
  verify(s)
  run(s,120)
  assert.equal(p.orders[0].stamp,'PR-0001')
  assert.ok(!cancel(s,1));assert.ok(!settleOrder(s,1))
  run(s,1560)
  assert.equal(p.stock,4)
  for(const id of [2,4]){
    assert.ok(reserve(s,0,0,id))
    assert.ok(reserve(s,1,1,id+1))
    run(s,345)
  }
  // One replenishment at 2160, then the Paw consumed a tin at 2400.
  assert.equal(p.stock,1)
  assert.ok(shortage(p,0)&&shortage(p,2))
  assert.ok(reserve(s,0,0,6))
  assert.equal(quote(s,1,2).reason,'Press empty')
  assert.ok(!reserve(s,1,2,7))
  verify(s)
})

test('cancellation before pickup refunds once, recall after pickup returns stock or transfers at the press',()=>{
  const s=start(),p=s.print
  reserve(s,1,2,0);run(s,47)
  assert.ok(cancel(s,1));assert.ok(!cancel(s,1))
  assert.deepEqual([p.stock,s.cash],[4,2])
  reserve(s,0,0,1);run(s,239)
  assert.ok(cancel(s,2));run(s,190)
  assert.equal(p.runners[0].ticket,2)
  step(s)
  assert.deepEqual([p.stock,p.orders[1].phase,s.cash],[4,'returned',1])
  reserve(s,0,0,2);run(s,120)
  assert.ok(cancel(s,3))
  assert.ok(takeParcel(s,3))
  run(s,72)
  assert.equal(p.parcel,3);assert.ok(!settleOrder(s,3))
  desk(s,'board','pin');exit(s)
  assert.equal(target(s).name,clubs[0].name)
  const copy=verify(s)
  Object.assign(copy,{x:clubs[0].x,z:clubs[0].z})
  desk(copy,'hand')
  assert.equal(copy.print.parcel,0)
  assert.ok(!settleOrder(copy,3))
  assert.equal(copy.cash,3);verify(copy)
})

test('unserved market changes price and trust. A frozen quote stays fixed through a live cut',()=>{
  const s=start(),p=s.print
  run(s,1199)
  assert.equal(quote(s,0,0).pay,3)
  step(s)
  assert.deepEqual([p.clubs[0].missed,p.clubs[0].trust,quote(s,0,0).pay],[1,2,5])
  desk(s,'board','runner-0','quote-0-0')
  const frame=s.frame
  run(s,600);assert.equal(s.frame,frame)
  pick(s,'send-0-0-0','back')
  // The short State Street cab ride now takes 63 ticks. Arrange for the
  // signed slip and the arrival cut to occur on exactly the same tick.
  run(s,177)
  desk(s,'news','copy','rent','offer-0','sign-finch-0','taxi-home')
  run(s,62)
  assert.equal(s.print.trip.to,'home')
  const copy=verify(s)
  for(const q of [s,copy]){
    step(q)
    assert.deepEqual([q.room,q.print.orders[0].stamp,q.cash,q.cut],['home','PR-0001',5,q.frame])
    assert.equal(q.print.clubs[0].trust,3);assert.equal(quote(q,0,0).pay,3)
    assert.ok(!settleOrder(q,1))
  }
  assert.equal(capture(s),capture(copy))
})

test('three gated Chicago homes with different fares, walkable doors, renewal, key replacement and trips',()=>{
  const s=start()
  assert.deepEqual(homes.map(h=>available(s,h)),[false,false,false])
  assert.equal(lease(s,'finch','sign',0),false)
  desk(s,'news','copy','back')
  assert.deepEqual(homes.map(h=>available(s,h)),[true,false,false])
  assert.equal(new Set(homes.map(h=>h.rent)).size,3)
  assert.equal(new Set(homes.map(h=>h.street)).size,3)
  assert.equal(new Set(homes.map(h=>h.ride)).size,3)
  const q=office('quiet','advance'),p=q.print
  for(const [i,h] of homes.entries()){
    assert.ok(lease(q,h.id,'sign',i*2))
    assert.ok(!lease(q,h.id,'sign',i*2))
    assert.equal(current(p),h)
    assert.ok(trip(q,'home'));arrive(q)
    assert.equal(q.room,'home')
    assert.equal(streetMemory(q),placeById(h.id))
    assert.equal(lease(q,h.id,'leave',p.leases.length),false)
    const until=p.lease.until
    assert.ok(lease(q,h.id,'renew',p.leases.length))
    assert.equal(p.lease.until,until+term)
    exit(q)
    assert.equal(q.loop.pin,'')
    assert.equal(action(q),h.id==='finch'?'Enter Finch apartment':'Enter apartment')
    use(q);assert.equal(q.room,'home')
    q.heat=4;run(q,11,{side:-1});use(q)
    assert.equal(p.rest,120)
    run(q,120);assert.equal(q.heat,0)
    assert.ok(trip(q,'stop'));arrive(q)
    assert.equal(q.room,null);assert.ok(dist(q,h.stop)<3.6)
    if(i===1){
      // Raise another term's rent by serving a short club after the next service.
      run(q,840);assert.ok(reserve(q,0,0,p.next));run(q,360)
    }
    verify(q)
  }
  assert.ok(lease(q,'flats','leave',6))
  assert.equal(p.lease,null);assert.ok(!trip(q,'home'));verify(q)
})

test('Finch tenants use the unmarked door, keep lobby access and lose private access on expiry or surrender',()=>{
  const s=start()
  desk(s,'news','copy','rent','offer-0','sign-finch-0','taxi-home')
  arrive(s)
  exit(s)
  assert.equal(s.loop.pin,'')
  assert.equal(action(s),'Enter Finch apartment')
  const outside=verify(s)
  use(s);use(s)
  assert.equal(s.room,'home')
  step(s);use(s);pick(s,'lobby')
  assert.equal(s.room,'finch')
  step(s);use(s);step(s)
  assert.equal(action(s),'Enter Finch apartment')
  s.loop.pin='car'
  use(s);assert.equal(s.room,'home')
  assert.equal(s.print.lease.key,1)
  verify(s)
  run(s,term)
  exit(s)
  for(const q of [s,outside]){
    if(q===outside)desk(q,'rent','leave-finch-1','back')
    step(q)
    assert.equal(action(q),'Enter Finch Rooms')
    use(q);assert.equal(q.room,'finch')
    verify(q)
  }
})

test('rent expiry holds the key. Both recovery paths preserve a parked title and all original endings',()=>{
  const s=office(),p=s.print
  assert.ok(settle(s,'buy','coupe',0,openRoad))
  const garage=structuredClone(s.loop.garage),car=structuredClone(s.car)
  desk(s,'rent','offer-1','sign-hotel-0','taxi-home')
  run(s,term)
  assert.ok(late(p));assert.equal(s.cash,0);assert.ok(!trip(s,'stop'))
  const overdue=verify(s)
  for(let i=0;i<2;i++){desk(s,'rent','work');run(s,120)}
  desk(s,'rent','renew-hotel-1','back')
  assert.ok(!late(p));assert.equal(p.lease.until,p.age+term)
  assert.deepEqual(s.loop.garage,garage);assert.deepEqual(s.car,car);verify(s)
  exit(overdue)
  desk(overdue,'rent','leave-hotel-1','back')
  assert.equal(overdue.print.lease,null)
  assert.deepEqual(overdue.loop.garage,garage)
  for(const id of ['boss','chorus','press']){
    const q=verify(overdue)
    desk(q,'work');run(q,120)
    for(const i of [0,1]){
      assert.ok(dispatch(q,i));run(q,q.crew.time)
      if(i===0)choose(q,'copy')
    }
    assert.equal(q.stock,1)
    Object.assign(q,{x:clubs[2].x,z:clubs[2].z})
    use(q);choose(q,id)
    assert.equal(q.ending,id)
    q.free=true;q.mode='play';verify(q)
  }
})

test('the negative, rental bargain, prior evidence and current supply independently change the edition',()=>{
  for(const [source,bargain,expected] of [['quiet','organize','boss'],['copy','advance','extra'],['copy','organize','union']]){
    const s=office(source,bargain)
    assert.equal(outcome(s),expected)
    if(source==='quiet'){
      s.high.ticket='lining';assert.equal(outcome(s),'union');s.high.ticket=''
    }
    const before=s.cash
    desk(s,'news','publish','back')
    assert.equal(s.print.ending,expected)
    assert.equal(s.cash-before,{extra:4,boss:2,union:0}[expected])
    assert.equal(quote(s,0,1).pay,expected==='union'?4:3)
    desk(s,'news')
    assert.ok(!printCard(s).buttons.some(([id])=>id==='publish'))
    pick(s,'back');verify(s)
  }
  const s=office()
  run(s,1860)
  assert.equal(outcome(s),'extra')
  assert.ok(reserve(s,0,0,2));assert.ok(reserve(s,1,2,3));run(s,360)
  assert.equal(outcome(s),'union');verify(s)
})

function migrated(){
  // Generate a v3 checkpoint along the Street Department route.
  const s=create()
  s.mode='play';startStreet(s)
  const act=(...ids)=>{
    step(s);use(s)
    for(const id of ids)assert.ok(bookChoice(s,id,s.loop.serial,openRoad))
  }
  act('job','fee');act('ride-3')
  for(let i=0;i<2100&&s.loop.ride;i++)step(s)
  act('resolve','paper')
  assert.ok(settle(s,'buy','coupe',0,openRoad))
  const v3=JSON.parse(capture(s))
  delete v3.take.print;v3.version=3
  return JSON.stringify(v3)
}
const hash=s=>createHash('sha256').update(capture(s)).digest('hex')
const log=[
  [0,'news','copy','rent','offer-1','sign-hotel-0','back'],
  [1,'board','runner-0','quote-0-0','send-0-0-0','runner-1','quote-1-2','send-1-2-1','back'],
  [10,'taxi-office'],[480,'news','organize','publish','back'],
  [500,'rent','taxi-home'],[1020,'rent','rest'],[1200,'rent','taxi-stop'],
  [1750,'rent','list','offer-2','sign-flats-1','taxi-home'],[2100,'rent','renew-flats-2','back']
]
test('v3 titles, car 28, dispatch, unloaded districts and two complete playbacks across six refresh rates',()=>{
  const raw=migrated()
  function replay(hz,reload){
    let s=restore(raw),i=0,n=0,unloads=0
    const resident=new Map(),clock={}
    assert.equal(s.print,null)
    assert.equal(s.loop.garage.titles.coupe.id,1)
    function frame(){
      if(log[i]?.[0]===n)desk(s,...log[i++].slice(1))
      if(reload&&[90,756,1330,1825].includes(n)){
        assert.ok(s.print.trip,'in-flight save at '+n)
        s=verify(s)
      }
      if(n===123){
        assert.ok(available(s,homes[1]))
        assert.ok(!available(s,homes[2]))
        assert.ok(dist(runnerPosition(s.print,order(s.print,1)),clubs[0])>0)
        assert.ok(dispatch(s,0))
      }
      if(n===470){
        openBook(s,'keys')
        for(const id of ['shop','quote-van','trade-van-1'])assert.ok(bookChoice(s,id,s.loop.serial,openRoad))
      }
      step(s)
      if(s.mode==='pact')choose(s,'copy')
      stream(streetMemory(s),resident,b=>b.id,()=>{if(s.print.runners.every(a=>a.ticket))unloads++})
      n++
    }
    for(let k=0;k<=hz*90;k++)advance(clock,k*1000/hz,frame)
    assert.equal(n,2160);assert.equal(i,log.length)
    assert.ok(unloads>0)
    assert.deepEqual(s.orders,[true,false])
    assert.equal(s.lastPawReceipt,0)
    assert.equal(s.stock,2)
    assert.equal(s.print.ending,'union')
    assert.deepEqual(s.print.orders.map(o=>o.stamp),['PR-0001','PR-0002'])
    assert.equal(s.print.lease.key,3)
    assert.equal(s.loop.garage.selected,'van')
    assert.equal(s.loop.garage.titles.van.id,2)
    assert.equal(s.cash,7)
    return hash(verify(s))
  }
  const original=replay(24,false)
  for(const hz of [24,30,60,90,120,144]){
    for(let pass=0;pass<2;pass++)assert.equal(replay(hz,true),original,'replay at '+hz)
  }
  console.log('Migrated replay SHA-256',original)
})
test('archive rotation keeps a good take through truncated, damaged, denied and failed writes',()=>{
  const store=new Map()
  const storage={getItem:key=>store.get(key)??null,setItem:(k,v)=>store.set(k,v)}
  const s=start()
  reserve(s,0,1,0);run(s,53)
  const a=hash(s)
  assert.match(saveCampaign(s,storage),/saved/)
  run(s,370);const b=hash(s)
  assert.match(saveCampaign(s,storage),/saved/)
  const newest=readCampaign(storage)
  assert.equal(hash(newest.state),b)
  const raw=store.get(newest.key)
  for(const bad of [raw.slice(0,15),raw.replace('High','Low').replace('stock','shock'),'{}']){
    store.set(newest.key,bad)
    const back=readCampaign(storage)
    assert.ok(back.damage);assert.equal(hash(back.state),a)
  }
  const quota={...storage,setItem(){throw Error('quota')}}
  assert.match(saveCampaign(s,quota),/unavailable/)
  assert.equal(hash(readCampaign(storage).state),a)
  assert.ok(readCampaign({getItem(){throw Error('denied')}}).unavailable)
  assert.match(saveCampaign(s,storage),/saved/)
  assert.equal(hash(readCampaign(storage).state),b)
  assert.ok(!readCampaign(storage).damage)
})

test('structural validation rejects forged slips, duplicate cash, stale keys, missing vehicle sales and tins',()=>{
  const s=office()
  assert.ok(settle(s,'buy','coupe',0,openRoad))
  desk(s,'rent','offer-0','sign-finch-0','back')
  verify(s)
  for(const corrupt of [
    p=>p.orders[1].stamp='PR-0001',p=>p.clubs[1].on++,p=>p.stock++,
    p=>p.book.push(p.book.at(-1)),p=>p.lease.key++,p=>p.leases[0].until++,
    p=>p.runners[1].ticket=1,p=>p.orders[0].phase='waiting',p=>p.book[0].balance++,
    (p,s)=>s.loop.garage.sales.pop(),(p,s)=>s.cash++,(p,s)=>s.stock--
  ]){
    const copy=structuredClone(s)
    corrupt(copy.print,copy)
    assert.equal(restore(capture(copy)),undefined,String(corrupt))
  }
})
