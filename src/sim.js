import {post,newOffice,clubs,order,tickMarket} from './print/dispatch.js'
import {alley,leaveAlley} from './river/alley.js'
import {riverAction,riverGag,localTarget,useRiver,inDistrict,transit,shopFloor,tickLink} from './river/rooms.js'
import {parade,storyCrossing} from './river/story.js'
import {roadHeight,onRamp,barrier} from './river/district.js'
import {inside,busy,alightCab,cabTarget,floorClear,tickHome,homeDoor,enterSet,leaveSet,roomName,setAction,late} from './print/homes.js'
import {boardLive,openDesk} from './print/desk.js'
import {withinStreets,spot,places} from './loop/grid.js'
import {openBook,guide,streetState,spotAction} from './loop/book.js'
import {tickStreet,ring,trafficClear,parked} from './loop/motion.js'
import {fleet,closest,select,onTrack} from './loop/motor.js'
export {streetName,avenues,streets} from './loop/grid.js'
import {roofClear} from './hat/camera.js'
import {highState,special,highAction,highGag,roomTarget,useHigh,hallWalkable,
  tickHigh,stepEscape,startEscape,changeEscape,roofDoor,doors} from './hat/routes.js'
import {routeChoice} from './hat/story.js'
import {velvetState,enter,leave,begin,updateAct,service,receipt} from './velvet/state.js'
import {walkable,counter,spawn,landing,exit} from './velvet/room.js'
// The simulation never reads a clock, touches the DOM, or draws a frame.
export const HZ=24, STEP=1/HZ, PITCH=36, HALF=12
export const blocks=Array.from({length:16},(_,i)=>{
  const x=(i%4-1.5)*PITCH, z=(Math.floor(i/4)-1.5)*PITCH
  const h=[29,46,22,38,16,32,24,51,44,19,42,17,25,39,28,35][i]
  return {i,x,z,h,fire:{x:x-6,z:z+HALF+.8},south:{x:x-6,z:z+HALF-1.5},ladder:{x,z:z-HALF-.8},landing:{x,z:z-HALF+1.5}}
})
export const tower=blocks[10]
export const venues=[
  {name:'The Velvet Paw',x:3.3,z:-29.5,road:'State at Randolph'},
  {name:'The High Hat',x:18,z:23,road:'Roof above Washington',roof:tower.i},
  {name:'The Blind Canary',x:31.4,z:-16,road:'West side of Wabash'}
]
export const depot={x:-4,z:3,name:'The print shop'}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function create(){
  return {...velvetState(),print:null,high:highState(),loop:streetState(),frame:0,x:0,z:3,y:0,yaw:0,speed:0,roof:null,climb:null,driving:false,
    car:{x:-2.8,z:-2,yaw:0},stock:3,cash:2,orders:[false,false],crew:null,
    choice:'',ending:'',mode:'brief',heat:0,cool:0,dodge:0,stun:0,slips:0,pts:0,
    walk:0,travel:0,toast:'',ttl:0,sound:[],free:false,bonus:0,
    rivals:[{x:1,z:-16,a:0,b:-19,down:0},{x:32,z:-4,a:34,b:0,down:0},
    {x:14,z:2,a:18,b:1,down:0},{x:-31,z:31,a:-36,b:30,down:0}]}
}
export function openRoad(x,z,r=.46,y=0,closed=false){
  return withinStreets(x,z,r,y,closed) &&
    !blocks.some(b=>Math.abs(x-b.x)<HALF+r && Math.abs(z-b.z)<HALF+r)
}
// A projection cue records a committed command without delaying or replaying it.
function perform(s,name){s.performance={name,start:s.frame,x:s.x,z:s.z}}
function say(s,msg,sound='click'){
  s.toast=msg;s.ttl=HZ*2.8;s.sound.push(sound)
}
export const endings={
  boss:['A Seat at the Table','The Boss signs Blackie’s promotion. Beneath the table, sixteen hungry paws pass the hat. Blackie quietly drops in his first week’s pay.'],
  chorus:['The House Wins','Blackie pays the band in catnip. They play until dawn. When the lights come up, The Boss is holding the biggest tip jar.'],
  press:['Extra! Extra!','Pip prints the rent book on every napkin in the Loop. The clubs buy their own leases. At noon, a very stout tabby applies for a job.']
}
export function objective(s){
  if(s.free) return s.stock?{...venues[s.bonus%3],action:'Night run'}:{...depot,action:'Restock'}
  if((s.high.first||s.room==='hat'||s.roof===tower.i)&&!s.orders[1]&&s.crew?.to!==1)return {...venues[1],action:'Deliver catnip'}
  if(!s.orders[0] && s.crew?.to!==0)return {...venues[0],action:'Deliver catnip'}
  if(!s.orders[1] && s.crew?.to!==1)return {...venues[1],action:'Deliver catnip'}
  return {...venues[2],action:s.crew?'Rendezvous':'Take the last tin'}
}
export function target(s){
  if(s.print?.trip)return cabTarget(s)
  if(inDistrict(s))return localTarget(s)
  if(inside(s))return {name:roomName(s),x:0,z:-2,action:s.room==='home'?'Lease':'Desk'}
  if(s.print?.parcel&&s.print.route&&!s.room&&!s.climb&&s.roof===null)
    return {...clubs[order(s.print,s.print.parcel).club],action:'B · Deliver'}
  if(s.climb?.i===tower.i)return {...tower.ladder,action:'Fire escape',name:['Washington','Millinery','Mail room','Roof terrace'][s.climb.to]}
  if(special(s))return roomTarget(s,objective(s).roof===tower.i)
  if(s.roof===tower.i&&s.high.box==='carry')return {...roofDoor,roof:tower.i,action:'Descend'}
  const mark=localTarget(s)||guide(s)
  if(mark)return mark
  if(s.roof===null&&!s.room&&!s.climb&&s.high.box==='carry')return {...doors[0],action:'Return box'}
  if(s.room)return service(s)==='open'
    ?{...counter,name:'Alma Bell',action:'Deliver tin'}
    :{...exit,name:'State Street',action:'Exit'}
  const v=objective(s)
  if(s.roof!==null && v.roof!==s.roof){
    const b=blocks[s.roof],south=b!==tower&&dist(s,b.south)<dist(s,b.landing)
    return {...(south?b.south:b.landing),action:'Descend',name:south?'South ladder':'Fire escape'}
  }
  if(v.roof===tower.i&&s.roof===null&&!s.climb&&!s.driving&&dist(s,doors[0])<4)
    return {...doors[0],action:'Enter'}
  if(v.roof!=null && s.roof!==v.roof)return {...blocks[v.roof].ladder,action:'Climb',name:'High Hat · lobby or ladder'}
  return v
}
export function action(s){
  if(!busy(s)&&alley(s))return 'Leave by the alley'
  if(busy(s)||inside(s))return setAction(s)
  const river=riverAction(s)
  if(river||inDistrict(s))return river
  if(homeDoor(s))return s.print.lease.id==='finch'?'Enter Finch apartment':'Enter apartment'
  if(s.loop.ride)return {wait:'Cancel wait',ride:'Ring for next stop',enter:'Boarding…',exit:'Alighting…'}[s.loop.ride.phase]
  if(s.climb?.i===tower.i)return 'Climbing…'
  const hall=highAction(s)
  if(special(s)||hall)return hall
  if(s.room){
    if(s.act&&s.act.kind!=='bypass')return ''
    if(dist(s,exit)<=1.15)return 'Exit to State'
    if(!s.act&&dist(s,counter)<=1.35)return 'Talk to Alma'
    return ''
  }
  if(s.climb)return 'Climbing…'
  if(s.driving)return 'Leave '+(s.loop.garage.selected==='boss'?'sedan':fleet[s.loop.garage.selected].name)
  if(spot(s))return spotAction(s)
  if(s.roof!==null&&s.roof!==10&&dist(s,blocks[s.roof].south)<2.45)return 'South ladder down'
  if(s.roof===null&&blocks.some(b=>b!==tower&&dist(s,b.fire)<1.85))return 'South ladder up'
  if(s.roof!==null && dist(s,blocks[s.roof].landing)<3.4)return 'Climb down'
  if(s.roof===null && blocks.some(b=>dist(s,b.ladder)<3.2))return 'Climb up'
  if(atDoor(s))return 'Enter Velvet Paw'
  const i=venues.findIndex((v,j)=>j>0&&(v.roof??null)===s.roof && dist(s,v)<3.8)
  if(i>=0){
    if(s.free)return s.stock && i===s.bonus%3?'Make the drop':'Club closed'
    if(i===2)return s.orders.every(Boolean)?'Knock twice':s.crew?'Wait for Pip':'Two drops first'
    return s.orders[i]?'Delivered':s.crew?.to===i?'Pip is en route':'Deliver tin'
  }
  if(s.roof===null){
    const key=closest(s)
    if(key)return 'Drive '+(key==='boss'?'sedan':fleet[key].name)
  }
  if(s.free && !s.stock && dist(s,depot)<3.8 && s.roof===null)return 'Collect tins'
  if(s.roof===null&&dist(s,depot)<1.85)return 'Enter Print Room'
  return ''
}
function deliver(s,i,by){
  s.orders[i]=true;post(s,3,'club',i)
  if(i===0){receipt(s,by);s.toast=by+' · Velvet Paw receipt · +$3';s.ttl=54}
  else say(s,by+' served '+venues[i].name+'  ·  +$3','clap')
}
export function dispatch(s,to){
  if(s.act?.kind==='trade'||s.mode==='alma'||s.crew||s.free||s.cash<1||s.stock<2||![0,1].includes(to)||s.orders[to])return false
  const duration=(to===1?32:21)*HZ
  s.stock--;post(s,-1,'pip',to);s.crew={to,time:duration,duration}
  perform(s,'Dispatch')
  say(s,'Pip took one tin to '+venues[to].name)
  return true
}
export function choose(s,id){
  if(s.mode==='route')return routeChoice(s,id)
  if(s.mode==='alma'&&s.room){
    if(id==='later'){perform(s,'Decline');s.mode='play'}
    if(id==='give'&&dist(s,counter)<=1.35&&begin(s,'trade')){
      s.mode='play';s.travel=0;s.yaw=0
    }
  }else if(s.mode==='pact'&&['quiet','copy'].includes(id)){
    s.choice=id;s.mode='play';perform(s,id==='quiet'?'Quiet':'Copy')
    say(s,id==='copy'?'Pip has a copy of the rent book.':'The envelope stays sealed.')
  }else if(s.mode==='final'&&endings[id]&&(id!=='press'||(s.choice==='copy'&&s.cash>=4))){
    if(id==='press')post(s,-4,'reel')
    s.stock--;s.ending=id;s.mode='end';s.sound.push('clap')
  }
}
export function use(s){
  if(s.mode!=='play'||s.stun||s.cut===s.frame)return
  if(s.print?.trip){alightCab(s,(x,z)=>safe(x,z,s));return}
  if(busy(s))return
  if(leaveAlley(s,(x,z)=>safe(x,z,s))||useRiver(s,(x,z,y)=>safe(x,z,s,y)))return
  if(inside(s)){
    if(s.z>3.04&&Math.abs(s.x)<1.66)leaveSet(s,(x,z)=>safe(x,z,s))
    else if(s.room==='home'&&s.x< -1.6&&!late(s.print))s.print.rest=120
    else openDesk(s,s.room==='home'?'rent':'desk')
    return
  }
  if(homeDoor(s)){enterSet(s,'home');return}
  if(s.loop.ride){ring(s);s.cut=s.frame;return}
  if(s.climb){
    const c=s.climb
    if(c.i!==tower.i&&c.blocked){
      c.up=true;c.t=1;delete c.blocked;s.ttl=0
    }else changeEscape(s)
    return
  }
  const address=spot(s)
  if(address){
    s.loop.visited|=1<<places.indexOf(address)
    if(s.loop.pin===address.id&&!address.center)s.loop.pin=''
    openBook(s,'place');return
  }
  if(useHigh(s,(x,z)=>safe(x,z,s)))return
  if(special(s))return
  const a=action(s)
  if(a==='Enter Print Room'){s.print??=newOffice(s);enterSet(s,'press');return}
  if(s.room){
    if(s.act?.kind==='spin'&&s.act.t<6)s.interrupt=true
    if(a==='Exit to State'){
      leave(s,streetLanding(s));s.cut=s.frame;perform(s,'Exit')
    }else if(a==='Talk to Alma')s.mode='alma'
  }else if(a==='Enter Velvet Paw'){
    s.approach={x:s.x,z:s.z}
    enter(s,spawn);perform(s,'Enter')
    s.ttl=0;s.interrupt=false;s.cut=s.frame
  }else if(a.startsWith('Drive ')){
    select(s,closest(s));s.loop.garage.seq++
    if(s.loop.pin==='car')s.loop.pin=''
    perform(s,'Board');s.cut=s.frame;s.driving=true;Object.assign(s,s.car);s.speed=0;s.sound.push('bang')
  }else if(s.driving){
    if(onRamp(s.x,s.z)){say(s,'Park off the ramp');return}
    if(onTrack(s)){say(s,'Clear the tracks before parking');return}
    let spot
    for(let k=0;k<8;k++){
      const angle=s.yaw+(k+2)*Math.PI/4
      const reach=k%4===0?2.3:2.65
      const p={x:s.x+Math.sin(angle)*reach,z:s.z-Math.cos(angle)*reach}
      if(safe(p.x,p.z,s,s.y)){spot=p;break}
    }
    if(spot){perform(s,'Alight');Object.assign(s,spot,{driving:false,speed:0})}
    s.sound.push('bang')
  }else if(a.startsWith('South ladder')){
    const up=s.roof===null,b=up?blocks.find(b=>b!==tower&&dist(s,b.fire)<1.85):blocks[s.roof]
    s.climb={i:b.i,t:0,up,frames:Math.ceil(b.h*HZ/8),south:true}
    Object.assign(s,b.fire,{yaw:0,speed:0})
    s.sound.push('click')
  }else if(a==='Climb up'||a==='Climb down'){
    const up=s.roof===null,b=up?blocks.find(b=>dist(s,b.ladder)<3.2):blocks[s.roof]
    if(b===tower){startEscape(s,up?0:3,up?3:0);return}
    s.climb={i:b.i,t:0,up,frames:Math.ceil(b.h*HZ/8)}
    Object.assign(s,b.ladder,{yaw:Math.PI,speed:0})
    s.sound.push('click')
  }else if(a==='Deliver tin'){
    perform(s,'RoofDrop');s.stock--;deliver(s,1,'Blackie')
  }else if(a==='Knock twice'){
    s.mode='final';s.sound.push('bang')
  }else if(a==='Collect tins'){
    perform(s,'Collect');s.stock=3;say(s,'Three more tins. The press rolls on.')
  }else if(a==='Make the drop'){
    perform(s,'NightDrop');s.stock--;post(s,3,'night',s.bonus);s.bonus++;say(s,'Night run paid  ·  +$3','clap')
  }else if(a)say(s,a)
}
export function pratfall(s){
  if(s.mode!=='play'||s.cool||s.climb||s.stun||s.loop.ride)return
  if(busy(s)||inside(s))return
  if(inDistrict(s)){riverGag(s);return}
  if(special(s)){highGag(s);return}
  if(s.room){
    if(s.act?.kind==='spin'&&s.act.t<6)s.interrupt=true
    else if(atRack(s)){
      begin(s,'spin',walkable(landing.x,landing.z))
      s.travel=0;s.yaw=0
    }
    return
  }
  if(s.driving){perform(s,'Brake');s.speed=0;s.sound.push('bang');return}
  s.dodge=16;s.cool=44;s.sound.push('swish')
  if(parade(s)&&s.y===0&&Math.abs(s.x-barrier)<5&&Math.abs(s.z+108)<5.82){
    s.bandGag=s.frame;s.pts++;say(s,'Three hats in four-four time!','laugh')
  }
}
export function atRack(s){
  return s.room==='velvet'&&!s.act&&!s.gag&&dist(s,landing)<=.65
}
function atDoor(s){
  return s.roof===null&&s.x>=2.1&&s.x<=5.54&&s.z>=-30.8&&s.z<=-26.7
}
function clearOfCar(p,car){
  const dx=p.x-car.x,dz=p.z-car.z,c=Math.cos(car.yaw),b=Math.sin(car.yaw)
  return Math.abs(dx*c+dz*b)>1.55||Math.abs(dz*c-dx*b)>2.55
}
function safe(x,z,s,y=0){
  return openRoad(x,z,.46,y,parade(s))&&Math.abs(roadHeight(x,z,y)-y)<.2&&
    trafficClear(s,x,z,.46)&&parked(s).every(car=>Math.abs(y-(car.y||0))>3||clearOfCar({x,z},car))
}
const rivalClearance=1.65
function streetLanding(s){
  const clear=p=>p&&safe(p.x,p.z,s)&&
    dist(p,{x:4.98,z:-31.02})>.75&&s.rivals.every(r=>dist(r,p)>rivalClearance)
  const candidates=[venues[0],s.approach]
  for(const dz of [0,1,-1,2,3,-2,4,-3,5,-4,6,-5,7,-6,8,-7,9]){
    for(const x of [4.6,3.3,2.2,1.2])candidates.push({x,z:venues[0].z+dz})
  }
  const {x,z}=candidates.find(clear)||candidates.find(p=>p&&safe(p.x,p.z,s))
  return {x,z,yaw:-Math.PI/2}
}
export function recoverRoom(s){
  if(!s.room)return
  if(inDistrict(s)||special(s)||inside(s))return // The floor plan can continue the exact journey without WebGL.
  leave(s,streetLanding(s),true);s.cut=s.frame
  s.toast='Curtain jammed · Enter again in overhead view'
  s.ttl=96
}
function payAlma(s){
  if(!s.room||dist(s,counter)>1.35||service(s)!=='open')return false
  s.stock--
  if(s.free){
    s.bonus++;post(s,3,'night',s.bonus);receipt(s,'Blackie');s.toast='Night drop · +$3';s.ttl=54
  }else deliver(s,0,'Blackie')
  return true
}
function indoorStep(s,input){
  if(s.mode!=='play')return
  const dx=(input.turn||0)+(input.side||0),dz=-(input.forward||0)
  const scale=4.5/HZ/Math.max(1,Math.hypot(dx,dz))
  const {x,z}=s
  const legal=inDistrict(s)?shopFloor:inside(s)?floorClear:special(s)?(a,b)=>hallWalkable(s.room,a,b):walkable
  if(legal(x+dx*scale,z))s.x+=dx*scale
  if(legal(s.x,z+dz*scale))s.z+=dz*scale
  if(dx||dz)s.yaw=Math.atan2(dx,-dz)
  recordStride(s,x,z)
  if(s.room==='velvet'&&!s.act&&!s.gag&&s.z<=0)begin(s,'bypass')
}
function recordStride(s,x,z){
  const dx=s.x-x,dz=s.z-z
  s.travel=Math.hypot(dx,dz)
  s.walk+=s.travel*2.45
  if(s.travel){
    const c=Math.cos(s.yaw),b=Math.sin(s.yaw)
    s.strideX=-(dx*c+dz*b)/s.travel
    s.strideZ=(dx*b-dz*c)/s.travel
    if(Math.abs(s.strideZ)<1e-7)s.strideZ=0
  }
}

function place(s,dx,dz){
  if(s.roof!==null){
    const b=blocks[s.roof]
    const x=clamp(s.x+dx,b.x-11.3,b.x+11.3),z=clamp(s.z+dz,b.z-11.3,b.z+11.3)
    const clear=(x,z)=>b===tower?roofClear(x,z):b.i%2||Math.hypot(x-b.x-7,z-b.z-6)>2.64
    if(clear(x,s.z))s.x=x
    if(clear(s.x,z))s.z=z
    return
  }
  const r=s.driving?1.95:.46
  const other=Object.values(s.loop.garage.parked)
  const previous=s.y,grade=onRamp(s.x,s.z)
  const ok=(x,z)=>openRoad(x,z,r,s.y,parade(s))&&Math.abs(roadHeight(x,z,s.y)-s.y)<.5&&
    trafficClear(s,x,z,r)&&(s.driving||Math.abs(s.y-(s.car.y||0))>3||clearOfCar({x,z},s.car))&&
    !other.some(car=>Math.abs(s.y-(car.y||0))<3&&(s.driving?dist({x,z},car)<4.1:!clearOfCar({x,z},car)))
  let hit=false
  if(ok(s.x+dx,s.z))s.x+=dx
  else hit=Math.abs(dx)>.1
  if(ok(s.x,s.z+dz))s.z+=dz
  else hit=hit||Math.abs(dz)>.1
  s.y=roadHeight(s.x,s.z,s.y)
  if(!grade&&onRamp(s.x,s.z))s.gradeFrom=previous
  if(grade&&!onRamp(s.x,s.z)){
    if(s.riverStory&&s.gradeFrom!==undefined&&s.y!==s.gradeFrom)storyCrossing(s,'ramp')
    delete s.gradeFrom
  }
  if(s.driving){
    if(s.y)s.car.y=s.y
    else delete s.car.y
    if(hit&&Math.abs(s.speed)>4){s.speed*=-.22;say(s,'Mind the paint!','bang')}
    Object.assign(s.car,{x:s.x,z:s.z,yaw:s.yaw})
  }
}
export function step(s,input={}){
  if(!['play','ledger'].includes(s.mode)&&!boardLive(s))return
  s.frame++
  tickMarket(s)
  for(const k of ['cool','dodge','stun','ttl'])s[k]=Math.max(0,s[k]-1)
  if(s.crew && --s.crew.time<=0){deliver(s,s.crew.to,'Pip');s.crew=null}
  const riding=tickStreet(s)
  if(tickHigh(s,input)||riding)return
  if(tickHome(s,(x,z)=>safe(x,z,s))||boardLive(s))return
  const locked=s.act&&s.act.kind!=='bypass'
  if(s.act){
    updateAct(s,{interrupt:s.interrupt,clear:walkable(landing.x,landing.z),pay:()=>payAlma(s)})
    s.interrupt=false
  }
  if(!s.free&&!s.choice&&s.orders.some(Boolean)&&!s.climb&&!s.act&&s.mode==='play'){s.mode='pact';return}
  if(locked)return
  if(transit(s))return tickLink(s,input,(x,z,y)=>safe(x,z,s,y))
  if(s.room)return indoorStep(s,input)
  if(s.climb){
    if(s.climb.i===tower.i){stepEscape(s,(x,z)=>safe(x,z,s));return}
    const c=s.climb,b=blocks[c.i],u=++c.t/c.frames
    s.y=b.h*(c.up?u:1-u);s.walk+=.53
    if(c.t>=c.frames){
      const p=c.south?(c.up?b.south:b.fire):(c.up?b.landing:b.ladder)
      let dx=0
      if(!c.up){
        dx=[0,1,-1,2,-2,3,-3,4,-4].find(off=>safe(p.x+off,p.z,s))
        if(dx===undefined){
          c.blocked=true;c.t--;s.walk-=.53;s.y=b.h/c.frames
          s.toast='Curb occupied · Use to climb back';s.ttl=24
          return
        }
      }
      s.roof=c.up?b.i:null;s.y=c.up?b.h:0
      s.x=p.x+dx;s.z=p.z
      s.yaw=c.up!==!!c.south?Math.PI:0;s.climb=null;s.sound.push('click')
    }
    return
  }
  const can=s.mode==='play'&&!s.stun
  const f=can?input.forward||0:0, turn=can?input.turn||0:0,side=can?input.side||0:0
  if(s.driving){
    const v=fleet[s.loop.garage.selected]
    s.speed=clamp((s.speed+f*v.accel)*(f?.977:.87),-8,v.speed)
    s.yaw+=turn*v.turn*clamp(s.speed/3,-1,1)
  }else{
    s.yaw+=turn*.094
    s.speed=f*(input.run?8.4:5.7)
  }
  if(can)s.yaw+=input.look||0
  s.steering=turn||input.look||0
  const steer=s.driving?12*clamp(s.steering,-1,1):0
  s.wheel=s.driving?(s.wheel||0)+clamp(steer-(s.wheel||0),-2,2):0
  s.yaw=wrap(s.yaw)
  const dx=s.x,dz=s.z,st=s.driving?0:side*4.6
  place(s,(Math.sin(s.yaw)*s.speed+Math.cos(s.yaw)*st)/HZ,(-Math.cos(s.yaw)*s.speed+Math.sin(s.yaw)*st)/HZ)
  recordStride(s,dx,dz)
  s.heat=Math.max(0,s.heat-.012)
  for(const r of s.rivals){
    // A fall consumes this contact. Re-arm on separation, even while the
    // doorman is down. Use the safe landing gap to ignore tiny shuffles.
    const d=dist(s,r)
    if(r.skateContact&&(s.roof!==null||d>=rivalClearance))delete r.skateContact
    if(r.down){r.down--;continue}
    if(s.roof!==null)continue
    const chase=d<9+s.heat
    const tx=chase?s.x:r.a+Math.sin(s.frame*.034)*2,tz=chase?s.z:r.b
    const a=Math.atan2(tx-r.x,tz-r.z)
    const v=r.skateContact?0:Math.min(chase?.102:.05,Math.hypot(tx-r.x,tz-r.z))
    const rx=r.x,rz=r.z
    r.face=a
    if(openRoad(r.x+Math.sin(a)*v,r.z))r.x+=Math.sin(a)*v
    if(openRoad(r.x,r.z+Math.cos(a)*v))r.z+=Math.cos(a)*v
    r.travel=Math.hypot(r.x-rx,r.z-rz)
    r.walk=(r.walk||0)+r.travel
    r.chase=chase
    if(d<(s.driving?2.9:3.35)&&(s.dodge||s.driving)){
      r.fall=s.driving?'Dive':'Trip';r.fell=s.frame;r.down=HZ*5;s.pts++;s.heat=Math.max(0,s.heat-2)
      say(s,s.driving?'The doorman dives into a hatbox!':'A perfect pratfall!  +1 gag','laugh')
    }else if(d<1.18&&!s.stun&&!r.skateContact){
      r.skateContact=true
      s.stun=18;r.fall='Trip';r.fell=s.frame;r.down=HZ*3;s.heat=Math.min(5,s.heat+2);s.slips++
      say(s,'Who put a roller skate there?','bang')
    }
  }
}
export function advance(clock,now,fn){
  if(clock.last==null)clock.last=now
  clock.bank=(clock.bank||0)+Math.max(0,Math.min(250,now-clock.last))*HZ
  clock.last=now
  let count=0
  while(clock.bank>=1000-1e-7){clock.bank-=1000;fn();count++}
  return count
}
