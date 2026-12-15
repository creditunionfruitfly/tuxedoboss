import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step,use,dist,openRoad,target,wrap,action} from '../src/sim.js'
import {capture,restore} from '../src/hat/mark.js'
import {placeById} from '../src/loop/grid.js'
import {settle} from '../src/loop/motor.js'
import {parked,cars,tickStreet} from '../src/loop/motion.js'
import {startPrint,openDesk,printChoice} from '../src/print/desk.js'
import {reserve,clubs,shop} from '../src/print/dispatch.js'
import {lease,trip,term,canRide,cabTarget,homes} from '../src/print/homes.js'
import {route,moveCab} from '../src/print/cab.js'
import {bankClear,lower,site,businesses,bridges} from '../src/river/district.js'

function tenant(){
  const s=create()
  startPrint(s)
  openDesk(s)
  for(const id of ['news','copy','rent','offer-0','sign-finch-0','back'])
    assert.ok(printChoice(s,id,s.print.serial))
  return s
}
function run(s){
  for(let i=0;s.print.trip&&i<1500;i++)step(s)
  assert.equal(s.print.trip,null,'cab stalled')
}
function check(s){
  const saved=capture(s),copy=restore(saved)
  assert.ok(copy,'corrupt at '+s.frame)
  assert.equal(capture(copy),saved)
  return copy
}
test('State Street · physical turn, repeat input, early stop, interrupted receipt and home again',()=>{
  const s=tenant()
  assert.ok(reserve(s,0,0,0))
  assert.ok(trip(s,'home'))
  assert.match(action(s),/In the cab/)
  assert.equal(target(s).name,'Finch Rooms')
  const before=capture(s)
  use(s)
  assert.ok(!trip(s,'home'))
  assert.ok(!lease(s,'finch','leave',1))
  assert.equal(capture(s),before)
  const first=s.yaw
  for(let i=0;i<32;i++)step(s,{turn:1,forward:1,run:true})
  assert.ok(Math.abs(wrap(first-s.yaw))>1,'car did not turn the corner')
  assert.ok(s.print.trip.d>4)
  const hop=check(s)
  use(hop)
  assert.equal(hop.print.trip,null)
  assert.equal(hop.room,null)
  assert.ok(openRoad(hop.x,hop.z)&&dist(hop,s)<=4)
  assert.ok(trip(hop,'home'))
  run(hop)
  assert.equal(hop.room,'home')
  const resumed=check(s)
  for(const q of [s,resumed]){
    run(q)
    assert.equal(q.room,'home')
    assert.ok(trip(q,'stop'))
    run(q)
    assert.ok(dist(q,clubs[1])<3.6)
    assert.ok(trip(q,'office'))
    run(q)
    assert.equal(q.room,'press')
    while(q.frame<250)step(q)
    assert.equal(q.print.orders[0].stamp,'PR-0001')
    assert.equal(q.print.book.filter(e=>e.kind==='receipt').length,1)
    assert.equal(q.cash,3)
    assert.equal(q.stock,3)
  }
  assert.equal(capture(s),capture(resumed))
})

test('Mid-journey Phase 4 saves resume at the same fraction and preserve lease, title and clock',()=>{
  const old=tenant()
  for(let i=0;i<36;i++)step(old)
  const mark=JSON.parse(capture(old))
  mark.version=4
  mark.take.print.trip={to:'home',t:36}
  const s=restore(JSON.stringify(mark))
  const fare=s.print.trip
  assert.equal(s.room,null)
  assert.equal(fare.d,route(s,fare,cabTarget(s)).n/2)
  assert.equal(s.print.age,old.print.age)
  assert.deepEqual(s.print.leases,old.print.leases)
  assert.deepEqual(s.loop.garage,old.loop.garage)
  const copy=check(s)
  for(const corrupt of [s=>s.x++,s=>s.print.trip.d++,s=>s.print.trip.wait=-1,
    s=>s.print.trip.closed=true,s=>s.print.trip.from=null,s=>s.print.trip.to='roof',s=>s.driving=true]){
    const damaged=structuredClone(s)
    corrupt(damaged)
    assert.equal(restore(capture(damaged)),undefined)
  }
  run(copy)
  assert.equal(copy.room,'home')
  assert.deepEqual(copy.print.book,s.print.book)
})

test('When the key expires in the cab, finish the ride at the curb and allow renewal',()=>{
  const s=tenant()
  for(let i=0;i<term-18;i++)step(s)
  assert.ok(trip(s,'home'))
  for(let i=0;i<24;i++)step(s)
  const overdue=check(s)
  run(overdue)
  assert.equal(overdue.room,null)
  assert.match(overdue.toast,/Rent due/)
  assert.ok(dist(overdue,placeById('finch'))<3.6)
  assert.ok(lease(overdue,'finch','renew',1))
  assert.match(action(overdue),/Enter Finch apartment/)
  step(overdue);use(overdue)
  assert.equal(overdue.room,'home')
  check(overdue)
})

test('North bank · cross the river by a bridge, never by water or either lower ramp',()=>{
  const s=tenant()
  const wharf=site('wharf')
  Object.assign(s,{room:null,x:wharf.x,z:wharf.z,y:0})
  assert.ok(trip(s,'home'))
  let copy,crossed=0
  while(s.print.trip&&s.frame<1200){
    if(s.z<-120&&s.z> -150){
      assert.ok(bridges.some(x=>Math.abs(s.x-x)<3.6))
      crossed++
      copy??=check(s)
    }
    step(s)
  }
  assert.ok(crossed>30)
  run(copy)
  assert.equal(capture(copy),capture(s))
  assert.equal(s.room,'home')
  Object.assign(s,{room:null,x:-15,z:-103.4,y:lower})
  assert.ok(!canRide(s))
  assert.ok(!trip(s,'home'))
})

test('Lake · let a passing car clear the pickup before boarding',()=>{
  const s=tenant()
  Object.assign(s,{room:null,x:-180,z:-76})
  s.loop.traffic[0].m=17.36
  assert.ok(trip(s,'home'))
  assert.equal(s.print.trip,null)
  assert.match(s.toast,/Cab stand occupied/)
  for(let i=0;i<40;i++)step(s)
  assert.ok(trip(s,'home'))
  assert.ok(s.print.trip)
  run(s)
  assert.equal(s.room,'home')
})

function overlap(a,b){
  const x=a.x-b.x,z=a.z-b.z
  if(Math.abs(x)>5||Math.abs(z)>5)return false
  // Separating axes of the two oriented bodies, including both bumpers.
  for(const yaw of [a.yaw,b.yaw])for(const turn of [0,Math.PI/2]){
    const angle=yaw+turn
    const radius=v=>1.05*Math.abs(Math.cos(v.yaw-angle))+2.11*Math.abs(Math.sin(v.yaw-angle))
    if(Math.abs(x*Math.cos(angle)+z*Math.sin(angle))>radius(a)+radius(b))return false
  }
  return true
}
test('Cab routes respect closed Upper Wacker, vehicle titles, active cross traffic and the Madison tram',()=>{
  const addresses=homes.map(h=>placeById(h.id))
  const pickups=[shop,...homes.map(h=>h.stop),...addresses,...businesses.filter(p=>!p.y)]
  let count=0
  for(const from of pickups)for(const to of [shop,...addresses,...homes.filter(h=>h.id===from.id).map(h=>h.stop)]){
    if(from===to)continue
    for(const carsOwned of [0,3]){
      const s=create()
      Object.assign(s,{x:from.x,z:from.z,cash:30,mode:'play'})
      for(const key of ['coupe','van','racer'].slice(0,carsOwned))
        settle(s,'buy',key,s.loop.garage.seq,openRoad)
      for(let i=0;i<carsOwned*177;i++)tickStreet(s)
      const fare={from,closed:!!carsOwned,d:0,wait:0},line=route(s,fare,to)
      const tag=from.name+' to '+to.name
      assert.ok(line,tag)
      Object.assign(s,line.at(0))
      s.print={trip:fare}
      const vehicles=parked(s)
      let i=0
      for(;i<1500;i++){
        const last={x:s.x,z:s.z}
        tickStreet(s)
        const arrived=moveCab(s,fare,line)
        assert.ok(dist(last,s)<=.691,tag)
        assert.ok(openRoad(s.x,s.z,1.95,0,fare.closed)&&bankClear(s.x,s.z,1.95,0,fare.closed),tag)
        assert.ok(!vehicles.some(p=>overlap(s,p)),tag+' parked')
        assert.ok(!s.loop.traffic.some(v=>overlap(s,cars[v.path].at(v.m))),tag+' moving')
        assert.ok(Math.abs(s.x-s.loop.tram.x)>8.6||Math.abs(s.z-36)>2.56,tag+' tram')
        if(arrived)break
      }
      assert.ok(i<1500&&dist(s,to)<9,tag)
      count++
    }
  }
  assert.ok(count>=200)
})
