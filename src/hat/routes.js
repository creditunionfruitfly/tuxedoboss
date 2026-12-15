import {placeById} from '../loop/grid.js'
import {liftState,request,moveLift,aboard,cancel,queueLabel,levels,height} from './lift.js'

// Fictional addresses on the existing 36 m grid. Door points lie on the pavement.
// Local room coordinates face the open fourth wall. North on the room map is up.
const finch=placeById('finch')
export const doors=[
  {room:'hat',x:12,z:4.7,yaw:0,name:'High Hat lobby'},
  {room:'hat',x:24,z:4.7,yaw:0,name:'High Hat shipping'},
  {room:finch.id,x:finch.x,z:finch.z,yaw:Math.PI/2,name:finch.name},
  {room:'motor',x:-12,z:-4.7,yaw:Math.PI,name:'Loop Motor Works'}
]
export const roofDoor={x:11.5,z:11.5,name:'Roof gallery'}
export const parcel={x:11.5,z:21,name:'Hatbox check'}
export const stalls=[
  {x:-4.2,z:-2.45,id:'stairs',name:'Service stairs'},
  {x:0,z:-2.45,id:'lift',name:'Freight lift'},
  {x:4.2,z:-2.45,id:'escape',name:'Fire escape'},
  {x:-4.2,z:1,id:'desk',name:'Bell desk'},
  {x:4.2,z:1,id:'ship',name:'Shipping exit'},
  {x:0,z:3.6,id:'door',name:'Washington'}
]
export const special=s=>['hat','finch','motor'].includes(s.room)
export const near=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<=r
export const floors=['High Hat lobby','Millinery','Mail room','Roof gallery']
export function highState(){
  return {first:false,floor:0,lift:liftState(),stairs:null,panel:'',box:'',ticket:'',rumor:'',key:'',joke:0,hats:0}
}
export function floorName(s){
  return s.room==='hat'?floors[s.high.floor]:s.room==='finch'?'Finch Rooms':'Loop Motor Works'
}
export function roomSpots(s){
  const i=s.high.floor
  if(s.room!=='hat')return [{...stalls[1],id:s.room,name:s.room==='finch'?'Ring the desk':'Read trade board'},
    {...stalls[5],name:s.room==='finch'?'State Street':'Washington'}]
  const spots=stalls.slice(0,4)
  if(i===0)spots.push(stalls[4])
  if(i===0||i===3)spots.push({...stalls[5],name:i?'Roof terrace':'Washington'})
  return spots
}
export function roomTarget(s,delivery){
  if(s.room!=='hat')return {...roomSpots(s)[s.high[s.room==='finch'?'key':'rumor']?1:0],action:'Visit'}
  const h=s.high
  if(h.stairs){
    const {q,dir}=h.stairs
    const next=atDoor(q)?h.floor:dir>0?Math.ceil(q/floorTicks):Math.floor(q/floorTicks)
    return {x:s.x,z:s.z-dir,name:levels[next],action:atDoor(q)?'Landing':dir>0?'Upstairs':'Downstairs'}
  }
  if(h.lift.waiting)return {...stalls[1],action:aboard(h.lift)?'Riding':'Queued'}
  if(h.floor===0&&h.box==='carry')return {...stalls[3],action:'Return box'}
  if(h.box==='carry')return {...stalls[1],action:'Go down'}
  if(h.floor===3&&delivery)return {...stalls[5],name:'Roof terrace',action:'Exit'}
  if(!h.floor&&!delivery)return {...stalls[5],action:'Exit'}
  return {...stalls[1],action:delivery?'Go up':'Go down'}
}
export function locate(s){
  if(s.driving||s.climb||s.high.stairs)return
  if(special(s))return roomSpots(s).find(p=>near(s,p,1.38))
  if(s.room)return
  if(s.roof===10){
    if(near(s,roofDoor,1.95))return {...roofDoor,id:'gallery'}
    if(near(s,parcel,1.89))return {...parcel,id:'parcel'}
  }
  if(s.roof===null)return doors.find(d=>near(s,d,2.02))
}
export function highAction(s){
  if(s.high.stairs)return atDoor(s.high.stairs.q)?'Enter '+levels[s.high.floor]:''
  if(s.high.joke)return 'Hats away!'
  if(s.high.lift.waiting)return aboard(s.high.lift)?'In transit':'Cancel lift'
  const p=locate(s)
  if(!p)return ''
  if(!p.id||p.id==='gallery')return 'Enter '+p.name
  if(p.id==='door'||p.id==='ship')return 'Exit to '+(p.id==='ship'?'shipping':p.name)
  if(p.id==='desk'&&!s.high.floor&&s.high.box==='carry')return 'Return hatbox'
  return p.name
}
export function hallWalkable(room,x,z){
  if(Math.abs(x)>5.82||z>3.85||z< -3.06)return false
  if(room!=='hat')return Math.abs(x)<3.05||z>2.26
  // Keep the central cross-aisles clear. Side cabinets extend from the walls.
  return !(x< -4.95&&Math.abs(z-1)<1.34)&&!(x>4.95&&Math.abs(z-1)<1.34)
}
function cut(s,point){
  Object.assign(s,{travel:0,walk:0,speed:0,steering:0,yaw:0,cut:s.frame,ttl:0,
    dodge:0,stun:0,performance:null,climb:null,roof:null,...point})
  s.high.panel=''
  s.sound.push('click')
}
export function enterHall(s,floor=0,spawn=stalls[5],room='hat'){
  s.high.stairs=null
  s.high.floor=floor
  cut(s,{room,x:spawn.x,z:spawn.z,y:floor*height})
}
export function terrace(s,point=roofDoor){
  s.high.floor=3
  cut(s,{room:null,x:point.x,z:point.z,y:42,roof:10,yaw:Math.PI})
}
export function pavement(s,d,clear){
  // Keep the door usable when a parked car, a rival or a column occupies one mark.
  const points=[]
  for(const offset of [0,1,-1,2,-2,3,-3,4,-4]){
    for(const depth of d.room?[1.6,1,0,2,3,4]:[0,1,2,3,4]){
      const x=d.x+Math.cos(d.yaw)*offset+Math.sin(d.yaw)*depth
      const z=d.z+Math.sin(d.yaw)*offset-Math.cos(d.yaw)*depth
      if(clear(x,z))points.push({x,z})
    }
  }
  const p=points.find(p=>s.rivals.every(r=>r.down||!near(r,p,1.6)))||points[0]
  if(!p)return false
  s.high.floor=0
  cut(s,{room:null,...p,y:0,yaw:d.yaw})
  return true
}
export function useHigh(s,clear){
  const h=s.high
  if(h.joke)return true
  if(h.stairs){
    if(atDoor(h.stairs.q))enterHall(s,h.floor,stalls[0])
    return true
  }
  if(h.lift.waiting){
    if(cancel(h.lift)){s.cut=s.frame;s.sound.push('click')}
    return true
  }
  const p=locate(s)
  if(!p)return false
  if(!p.id)enterHall(s,0,p===doors[1]?stalls[4]:stalls[5],p.room)
  else if(p.id==='stairs'){
    cut(s,{})
    setStairs(s,h.floor*floorTicks,h.floor===3?-1:1)
  }
  else if(p.id==='gallery')enterHall(s,3)
  else if(p.id==='door'||p.id==='ship'){
    if(h.floor===3)terrace(s)
    else pavement(s,p.id==='ship'?doors[1]:doors.find(d=>d.room===s.room),clear)
  }else{
    h.panel=p.id;s.mode='route';s.travel=0
  }
  return true
}
export function liftOrStairs(s){
  const h=s.high
  return !!(h.stairs||h.lift.waiting||h.joke)
}
export function startEscape(s,from,to){
  // North-wall ladder uses the original three ticks per metre.
  cut(s,{room:null,x:18,z:5.2,y:from*height,yaw:Math.PI,
    climb:{i:10,up:to>from,from,to,t:0,frames:Math.abs(from-to)*42}})
}
export function changeEscape(s){
  const c=s.climb
  if(c.i!==10||s.cut===s.frame)return
  if(c.blocked){
    // Leave the stationary last rung in the opposite direction.
    startEscape(s,0,1)
    s.climb.t=1;s.y=1/3
    return
  }
  // Choose the next landing in the current direction, including either terminus.
  const next=Math.floor(c.t/42)+1
  c.to=c.from+(c.up?next:-next)
  c.frames=next*42
  s.cut=s.frame
  s.toast='Next stop · '+levels[c.to];s.ttl=24
}
export function stepEscape(s,clear){
  const c=s.climb
  c.t++
  s.y=c.from*height+(c.up?1:-1)*c.t/3
  s.walk+=.53
  if(c.t<c.frames)return
  if(c.to===3)terrace(s,{x:18,z:7.5})
  else if(c.to===0){
    if(!pavement(s,{x:18,z:5.2,yaw:0},clear)){
      c.blocked=true;c.t=c.frames-1;s.y=1/3;s.walk-=.53
      s.toast='Curb full · Use to return to Millinery';s.ttl=2
    }
  }
  else enterHall(s,c.to,stalls[2])
  // The existing street and roof terminals allow immediate movement on arrival.
}

// The full well uses one reversible distance. Four ticks to a tread, twenty
// rises to a flight and eight flat paces to round a landing. Each run sits
// farther north, leaving a clear view past the preceding flight on the south.
export const well={run:.334,rise:height/80,radius:.8,ticks:112}
const floorTicks=4*well.ticks
const atDoor=q=>Math.abs(q-Math.round(q/floorTicks)*floorTicks)<=16
export function stairPoint(q,dir=1){
  const {run,rise,radius,ticks}=well
  const turn=Math.floor((q+16)/ticks),side=turn%2?1:-1
  const pace=(q-turn*ticks)/4
  let x,y,z,yaw
  if(pace<=4){
    const a=pace*Math.PI/8
    x=side*(10*run+radius*Math.cos(a))
    y=turn*height/4
    z=-radius*(2*turn+Math.sin(a))
    yaw=-side*a
  }else{
    x=side*(14-pace)*run
    y=(turn*20+pace-4)*rise
    z=-radius*(2*turn+1)
    yaw=-side*Math.PI/2
  }
  if(dir<0)yaw+=Math.PI
  return {x,y,z,yaw}
}
function setStairs(s,q,dir){
  s.high.stairs={q,dir}
  s.high.floor=Math.round(q/floorTicks)
  Object.assign(s,stairPoint(q,dir))
}
export function restoreStairs(s,version){
  const h=s.high,c=h.stairs
  if(c===null)return true
  if(!c||s.room!=='hat'||h.lift.waiting||h.joke||s.driving||s.climb||s.roof!==null||s.loop.ride)return false
  if(version<=4&&c.n===144){
    // A legacy reversal swapped the endpoints, keeping the same height.
    if(![c.from,c.to].every(i=>Number.isInteger(i)&&levels[i])||Math.abs(c.to-c.from)!==1||
      !Number.isInteger(c.t)||c.t<0||c.t>144)return false
    const dir=c.to-c.from,flight=4*c.from+dir*c.t/36
    if(Math.abs(s.y-flight*height/4)>.0001)return false
    const n=Math.floor(flight)
    setStairs(s,n*well.ticks+(flight===n?0:16+Math.round((flight-n)*80)),dir)
    return true
  }
  if(!Number.isInteger(c.q)||c.q<0||c.q>3*floorTicks||![-1,1].includes(c.dir))return false
  const p=stairPoint(c.q,c.dir)
  return h.floor===Math.round(c.q/floorTicks)&&near(s,p,.0001)&&
    Math.abs(p.y-s.y)<.0001&&Math.abs(p.yaw-s.yaw)<.0001
}
// Accessible elevation in both the map inset and the WebGL fallback.
export function stairMap(g,s,w,h){
  const scale=Math.min(w/13,h/14)
  const screen=p=>[p.x,-p.y+.2*p.z]
  const [x,y]=screen(s)
  g.save()
  g.translate(w/2,h/2)
  g.scale(scale,scale)
  g.translate(0,-y)
  g.lineWidth=.21;g.strokeStyle='#bcbcbc'
  g.beginPath()
  for(let q=0;q<=3*floorTicks;q+=4)g.lineTo(...screen(stairPoint(q)))
  g.stroke()
  for(let i=0;i<4;i++){
    const [a,b]=screen(stairPoint(i*floorTicks))
    const here=i===s.high.floor&&atDoor(s.high.stairs.q)
    g.fillStyle=here?'#fff':'#686868';g.fillRect(a-1,b-.19,2,.38)
    g.font='bold .55px Georgia';g.fillStyle='#fff';g.textAlign='center'
    g.fillText(levels[i],a,b-1.42,3.82)
  }
  g.beginPath();g.arc(x,y-.47,.41,0,Math.PI*2)
  g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=.1;g.fill();g.stroke()
  g.restore()
}

export function tickHigh(s,input={}){
  const h=s.high,car=h.lift,done=moveLift(car)
  if(done?.owner==='Blackie'){
    enterHall(s,done.to,stalls[1])
    s.toast=levels[done.to]+' · '+s.y+' m';s.ttl=30
    return true
  }
  if(car.waiting){
    if(aboard(car))s.y=car.y
    return true
  }
  if(h.stairs){
    const f=s.mode==='play'?input.forward||0:0
    const dq=Math.abs(f)>.14?Math.sign(f)*(input.run?2:1):0
    const q=Math.max(0,Math.min(3*floorTicks,h.stairs.q+dq))
    if(q!==h.stairs.q)setStairs(s,q,Math.sign(dq))
    return true
  }
  if(h.joke){
    if(++h.joke===14){s.sound.push('laugh');s.pts++;h.hats|=1<<h.floor}
    if(h.joke>=36)h.joke=0
    return true
  }
  return false
}
export function highGag(s){
  const h=s.high
  if(s.room==='hat'&&!liftOrStairs(s)&&near(s,stalls[3],1.48)&&!(h.hats&(1<<h.floor))){
    s.travel=0;s.yaw=Math.PI;h.joke=1;s.sound.push('swish')
  }
}
export function journey(s,id){
  const h=s.high,at=h.floor,car=h.lift
  const floor=Number(id.slice(-1))
  if(h.panel==='escape')startEscape(s,at,floor)
  else if(h.panel==='lift'){
    if(id==='crate'){
      request(car,at,(at+1)%4,'Hats')
      s.toast='Hat shipment queued';s.ttl=40
    }else{
      // The first passenger shares the car schedule with a real, earlier consignment.
      if(!car.ticket&&h.ticket!=='seal')request(car,1,2,'Post')
      request(car,at,floor)
      s.x=0;s.z=stalls[1].z
    }
  }
}
export function routeStatus(s){
  const h=s.high
  if(h.stairs)return '↑ Up   ·   ↓ Down   ·   Release to stop'
  if(h.lift.waiting)return queueLabel(h.lift)
  if(h.box==='carry')return 'Hatbox · Return to lobby desk'
  return ''
}
