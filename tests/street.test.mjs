import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {create,step,advance,use,action,pratfall,dispatch,choose,openRoad,dist,wrap,target,blocks} from '../src/sim.js'
import {capture,restore} from '../src/hat/mark.js'
import {drawMap} from '../src/map.js'
import {streetName,extensions,stops,places,placeById,stream,elevated,spot,district} from '../src/loop/grid.js'
import {widths,depths,east,south} from '../src/loop/measurements.js'
import {loadStreetcar} from '../src/loop/scene.js'
import {startStreet,bookChoice,bookCard,openBook,jobEnd} from '../src/loop/book.js'
import {cost,settle,fleet} from '../src/loop/motor.js'
import {cars,trafficClear,waitTicks} from '../src/loop/motion.js'

function start(){
  const s=create();s.mode='play';startStreet(s)
  return s
}
function run(s,n,input){for(let i=0;i<n;i++)step(s,input)}
function pick(s,...ids){
  for(const id of ids){
    assert.equal(s.mode,'street',id+' from '+s.mode+' at '+action(s))
    const serial=s.loop.serial
    assert.ok(bookCard(s).buttons.some(a=>a[0]===id),id+' in '+s.loop.page)
    assert.ok(bookChoice(s,id,serial,openRoad))
    assert.ok(!bookChoice(s,id,serial,openRoad),'duplicate '+id)
  }
  step(s)
}
function at(s,...ids){step(s);use(s);pick(s,...ids)}
function book(s,...ids){openBook(s);pick(s,...ids)}
function ride(s,to){
  at(s,'ride-'+to)
  for(let i=0;i<2100&&s.loop.ride;i++)step(s)
  assert.ok(!s.loop.ride,'service stalled '+JSON.stringify(s.loop.tram))
  assert.equal(spot(s),stops[to]);assert.equal(s.y,0)
  assert.equal(streetName(s),stops[to].name+' & Madison')
}
function finish(deal='fee',end='paper'){
  const s=start()
  at(s,'job',deal)
  assert.equal(target(s).id,'m3')
  ride(s,3)
  at(s,'resolve',end)
  return s
}
// Steer by pointer-look deltas. Never translate the player to clear a wall or a car.
function walk(s,x,z){
  const p={x,z}
  for(let i=0;i<1100&&dist(s,p)>.32;i++){
    if(!s.cool)pratfall(s)
    step(s,{look:wrap(Math.atan2(x-s.x,s.z-z)-s.yaw),forward:1,run:true})
  }
  assert.ok(dist(s,p)<.33,'walking to '+x+','+z+' from '+s.x+','+s.z+' '+action(s))
}
function visit(s,id){
  const p=placeById(id)
  walk(s,p.x,p.z);assert.equal(spot(s),p)
  step(s);use(s)
  pick(s,bookCard(s).buttons.some(([id])=>id==='note')?'note':'back')
  assert.ok(s.loop.visited&(1<<places.indexOf(p)))
}
function drive(s,x,z){
  const p={x,z}
  assert.ok(s.driving)
  for(let i=0;i<900&&dist(s,p)>1;i++){
    step(s,{look:wrap(Math.atan2(x-s.x,s.z-z)-s.yaw),forward:1})
  }
  assert.ok(dist(s,p)<=1,'driving to '+x+','+z+' from '+s.x+','+s.z)
  pratfall(s)
}
function business(s,command,key){
  const g=s.loop.garage
  const id=command+'-'+key+'-'+g.seq
  const path=['keys']
  if(['buy','trade'].includes(command))path.push('shop','quote-'+key)
  if(command==='select')path.push('select')
  book(s,...path,id)
}

test('measured streets preserve original roofs and hold every marked landing on pavement',()=>{
  assert.equal(extensions.length+blocks.length,49)
  assert.equal(new Set(places.map(p=>p.id)).size,places.length)
  assert.ok(places.every(p=>openRoad(p.x,p.z)))
  for(let i=0;i<3;i++)assert.ok(Math.abs(east[i+1]-east[i]-widths[i]*.36)<.006)
  for(let j=4;j<7;j++)assert.ok(Math.abs(south[j+1]-south[j]-depths[j]*.32)<.006)
  for(let m=0;m<elevated.length;m+=.25){
    const a=elevated.at(m),b=elevated.at(m+.25)
    assert.ok(Math.abs(dist(a,b)-.25)<.001)
    assert.ok(Math.abs(wrap(a.yaw-Math.atan2(b.x-a.x,a.z-b.z)))<.02)
  }
  assert.deepEqual(elevated.at(elevated.length),elevated.at(0))
})

test('the game reads the Blender export in metres with operational parts intact',async()=>{
  const model=await loadStreetcar()
  const size=new Box3().setFromObject(model).getSize(new Vector3())
  assert.ok(size.z>14.87&&size.z<14.94&&size.y>5.58&&size.y<5.62&&size.x<2.9)
  for(const a of [-1,1]){
    assert.ok(model.getObjectByName('Truck_'+a))
    assert.ok(model.getObjectByName('Pole_'+a))
    for(const b of [-1,1]){
      assert.ok(model.getObjectByName('Axle_'+a+'_'+b))
      for(const d of [-1,1])assert.ok(model.getObjectByName('Door_'+a+'_'+b+'_'+d))
    }
  }
})

test('two alightings, bell, cancelled wait, terminal reverse and onboard save at six cadences',()=>{
  const s=start()
  at(s,'ride-3')
  run(s,96)
  assert.equal(s.loop.ride.phase,'ride');assert.equal(s.y,.94)
  const raw=capture(s)
  use(s)
  assert.equal(s.loop.ride.to,1)
  run(s,200);assert.equal(spot(s),stops[1]);assert.equal(s.y,0)
  at(s,'ride-0');assert.equal(waitTicks(s),10);use(s);assert.equal(s.loop.ride,null)
  ride(s,2);ride(s,3);ride(s,0)
  assert.equal(s.loop.visited&15,15)
  const expected=restore(raw)
  run(expected,624);assert.equal(spot(expected),stops[3])
  for(const hz of [24,30,60,90,120,144]){
    const q=restore(raw),clock={}
    for(let i=0;i<=26*hz;i++)advance(clock,i*1000/hz,()=>step(q))
    assert.equal(capture(q),capture(expected),'cadence '+hz)
  }
})

test('a vehicle yields on Madison, traffic moves, rider cannot be stranded by a crossing',()=>{
  const s=start(),t=s.loop.tram
  walk(s,-40,32.13);walk(s,-40,36)
  run(s,120)
  assert.ok(t.hold>0)
  walk(s,-40,31.5)
  run(s,80);assert.equal(t.hold,0)
  let worst=0
  const moving=new Set()
  for(let i=0;i<12000;i++){
    step(s)
    worst=Math.max(t.hold,worst)
    s.loop.traffic.forEach((c,n)=>{
      const p=cars[c.path].at(c.m)
      if(c.speed>0)moving.add(n)
      assert.ok(openRoad(p.x,p.z,1.05))
      assert.ok(!trafficClear(s,p.x,p.z,.46))
    })
  }
  assert.equal(moving.size,s.loop.traffic.length)
  assert.ok(worst>0&&worst<80,'crossing held '+worst+' ticks')
})

test('Pip arrives exactly once on the tram. The pact waits for the landing',()=>{
  const s=start()
  assert.ok(dispatch(s,0));at(s,'ride-3')
  run(s,510);assert.equal(s.orders[0],true);assert.equal(s.stock,2)
  assert.equal(s.cash,4);assert.equal(s.mode,'play')
  run(s,190);assert.equal(s.mode,'pact')
  choose(s,'copy');step(s);assert.equal(s.cash,4)
  assert.equal(spot(s),stops[3])
})

test('fee and favor change later prices, the edition and union lead to different addresses',()=>{
  const a=finish(),b=finish('favor','union')
  assert.deepEqual([a.cash,cost(a,'van'),a.loop.leads],[14,6,1])
  assert.deepEqual([b.cash,cost(b,'van'),b.loop.leads],[10,4,2])
  assert.match(jobEnd(a),/Clarion/);assert.match(jobEnd(b),/union hall/)
  for(const s of [a,b]){
    book(s,'case','pin-'+(s===a?'hotel':'flats'))
    assert.equal(target(s).id,s===a?'hotel':'flats')
    business(s,'buy','van')
    assert.equal(s.cash,s===a?8:6);assert.equal(s.stock,3)
    use(s);assert.ok(!bookCard(s).buttons.some(([id])=>id==='resolve'))
  }
})

test('no credit, no duplicate settlements, two titles, recall, trade and last-sale walk to the Clarion',()=>{
  const poor=start(),empty=structuredClone(poor.loop.garage)
  business(poor,'buy','coupe')
  assert.match(poor.toast,/No deal/);assert.equal(poor.cash,2)
  assert.deepEqual(poor.loop.garage,empty)
  const s=finish(),g=s.loop.garage
  assert.ok(!settle(s,'sell','boss',0,openRoad))
  business(s,'buy','coupe')
  assert.ok(!settle(s,'buy','coupe',0,openRoad))
  business(s,'buy','van')
  assert.equal(s.cash,4);assert.deepEqual(Object.keys(g.titles),['coupe','van'])
  const van=structuredClone(s.car),coupe=structuredClone(g.parked.coupe)
  business(s,'select','coupe')
  assert.deepEqual(s.car,coupe);assert.deepEqual(g.parked.van,van)
  const raw=capture(s)
  business(s,'recall','coupe')
  assert.ok(dist(s.car,coupe)>5)
  const r=restore(raw)
  assert.equal(capture(r),raw)
  assert.deepEqual([r.cash,r.loop.garage.selected,r.car],[4,'coupe',coupe])
  business(s,'trade','racer')
  assert.equal(s.cash,0);assert.equal(g.titles.coupe,undefined)
  assert.equal(g.sales.at(-1).allowance,3)
  business(s,'sell','racer');assert.equal(s.cash,6)
  business(s,'select','van');business(s,'sell','van')
  assert.equal(s.cash,11);assert.equal(g.selected,'boss')
  assert.equal(g.sales.length,5);assert.deepEqual(g.titles,{})
  assert.deepEqual(g.parked,{});assert.ok(!s.driving)
  walk(s,-201,32.13);visit(s,'hotel')
  assert.equal(s.cash,11);assert.ok(!s.driving)
})

test('three walks from State via Madison, Adams and Washington without teleporting',()=>{
  const a=start(),b=start(),c=start()
  walk(a,-94,32.13);visit(a,'m1');visit(a,'m2');visit(a,'m3')
  walk(b,0,32.13);walk(b,0,121.8);visit(b,'flats')
  walk(c,-36,32.13);walk(c,-36,1);walk(c,-111.54,1);visit(c,'exchange')
  assert.equal(b.loop.leads,2);assert.equal(b.cash,2)
})

test('two named drives and a third chassis. Park, walk away and recall each title',()=>{
  for(const key of ['coupe','van','racer']){
    const s=finish()
    business(s,'buy',key)
    walk(s,s.car.x+3.4,s.car.z)
    assert.equal(action(s),'Drive '+fleet[key].name)
    use(s);use(s);assert.ok(s.driving)
    drive(s,-207.4,32.72)
    if(key==='van'){
      drive(s,-207.4,-36);assert.equal(streetName(s),'Franklin & Randolph')
      drive(s,-207.4,-72);assert.equal(streetName(s),'Franklin & Lake')
    }else{
      drive(s,-207.4,117.29);assert.equal(streetName(s),'Franklin & Adams')
      drive(s,-207.4,162.49);assert.equal(streetName(s),'Franklin & Jackson')
    }
    const parked=structuredClone(s.car)
    use(s);assert.ok(!s.driving)
    step(s);assert.ok(openRoad(s.x,s.z))
    walk(s,s.x,s.z+6);walk(s,-204,s.z);walk(s,-204,s.z+9)
    assert.deepEqual(s.car,parked)
    business(s,'recall',key)
    assert.ok(dist(parked,s.car)>5&&dist(s,s.car)<12)
  }
})

test('stream 33 blocks repeatedly with resident walls, a parcel and a parked title in both views',()=>{
  const s=finish()
  business(s,'buy','coupe');s.high.box='carry'
  const raw=capture(s)
  // Exercise the same overhead draw path without any GPU or DOM dependency.
  const ctx=new Proxy({},{get:(o,key)=>o[key]||(()=>{})})
  const canvas={width:1280,height:720,getContext:()=>ctx}
  for(const flat of [false,true]){
    const q=restore(raw),garage=structuredClone(q.loop.garage),park=structuredClone(q.car)
    let loads=0,unloads=0,max=0
    const resident=new Map(),seen=new Set(),zones=new Set()
    for(let pass=0;pass<16;pass++)for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      // Synthetic camera probes stress immediate unloads independently of the walkthroughs.
      const center={x:east[j%2?7-i:i],z:south[j]}
      zones.add(district(center))
      stream(center,resident,b=>{loads++;seen.add(b.id);return b},()=>unloads++)
      max=Math.max(max,resident.size)
      if(flat)drawMap(canvas,{...q,...center},true)
      step(q)
      for(const b of extensions)assert.ok(!openRoad(b.x,b.z))
      assert.equal(q.high.box,'carry');assert.equal(q.stock,3)
      assert.deepEqual(q.car,park);assert.deepEqual(q.loop.garage,garage)
    }
    assert.equal(seen.size,33);assert.equal(zones.size,4)
    assert.ok(max<24&&unloads>1000)
    assert.equal(loads-unloads,resident.size)
    console.log(flat?'overhead':'scenery',{loads,unloads,max})
  }
})

test('migrate an occupied Reel I rail bed and reject corrupt title, stop and traffic records',()=>{
  const prev=JSON.parse(capture(start()))
  prev.version=2;delete prev.take.loop
  prev.take.car={x:-40,z:36,yaw:0}
  const q=restore(JSON.stringify(prev))
  assert.ok(q);assert.equal(q.cash,2);assert.ok(Math.abs(q.car.x+40)>10)
  const s=finish()
  business(s,'buy','coupe')
  for(const change of [l=>l.garage.titles.coupe.paid=50,l=>l.garage.selected='van',
    l=>l.tram.dir=0,l=>l.ride={phase:'wait',from:19,to:1,tick:0},l=>l.traffic[0].path=4]){
    const copy=structuredClone(s)
    change(copy.loop)
    assert.equal(restore(capture(copy)),undefined)
  }
})

test('a parked car stays solid while off camera, then the same driver can recover it',()=>{
  const s=finish()
  business(s,'buy','van')
  const p=structuredClone(s.car),resident=new Map()
  stream(p,resident,b=>b,()=>{})
  stream({x:72,z:207},resident,b=>b,()=>{})
  assert.ok([...resident.values()].every(b=>dist(p,b)>110))
  walk(s,p.x+4,p.z)
  for(let i=0;i<40;i++)step(s,{look:wrap(-Math.PI/2-s.yaw),forward:1})
  assert.ok(s.x-p.x>=2.55&&s.x-p.x<2.8)
  assert.deepEqual(s.car,p)
  use(s);assert.equal(s.driving,true)
})

test('the district plan leaves clear space for the Canary label',()=>{
  const labels=[]
  const ctx=new Proxy({fillText:(text,x,z)=>labels.push({text,x,z})},{get:(o,key)=>o[key]||(()=>{})})
  const canvas={width:1280,height:720,getContext:()=>ctx}
  drawMap(canvas,start(),true)
  const canary=labels.find(p=>p.text==='Canary')
  assert.ok(canary)
  assert.ok(!labels.some(p=>p.text.endsWith(' m')&&dist(p,canary)<6))
})
