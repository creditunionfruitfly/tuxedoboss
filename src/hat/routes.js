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
  if(h.stairs)return {...stalls[0],name:levels[h.stairs.to],action:'Stairs'}
  if(h.lift.waiting)return {...stalls[1],action:aboard(h.lift)?'Riding':'Queued'}
  if(h.floor===0&&h.box==='carry')return {...stalls[3],action:'Return box'}
  if(h.box==='carry')return {...stalls[1],action:'Go down'}
  if(h.floor===3&&delivery)return {...stalls[5],name:'Roof terrace',action:'Exit'}
  if(!h.floor&&!delivery)return {...stalls[5],action:'Exit'}
  return {...stalls[1],action:delivery?'Go up':'Go down'}
}
export function locate(s){
  if(s.driving||s.climb)return
  if(special(s))return roomSpots(s).find(p=>near(s,p,1.38))
  if(s.room)return
  if(s.roof===10){
    if(near(s,roofDoor,1.95))return {...roofDoor,id:'gallery'}
    if(near(s,parcel,1.89))return {...parcel,id:'parcel'}
  }
  if(s.roof===null)return doors.find(d=>near(s,d,2.02))
}
export function highAction(s){
  if(s.high.stairs)return 'Turn back'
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
    const c=h.stairs
    ;[c.from,c.to]=[c.to,c.from]
    c.t=c.n-c.t
    s.cut=s.frame
    return true
  }
  if(h.lift.waiting){
    if(cancel(h.lift)){s.cut=s.frame;s.sound.push('click')}
    return true
  }
  const p=locate(s)
  if(!p)return false
  if(!p.id)enterHall(s,0,p===doors[1]?stalls[4]:stalls[5],p.room)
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
  else if(c.to===0)pavement(s,{x:18,z:5.2,yaw:0},clear)
  else enterHall(s,c.to,stalls[2])
  // The existing street and roof terminals allow immediate movement on arrival.
}
export function tickHigh(s){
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
    const c=h.stairs
    c.t++
    s.y=(c.from+(c.to-c.from)*Math.min(1,c.t/c.n))*height
    if(c.t>=c.n)enterHall(s,c.to,stalls[0])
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
  if(h.panel==='stairs'){
    h.stairs={from:at,to:floor,n:144,t:0}
    s.x=stalls[0].x;s.z=stalls[0].z
  }else if(h.panel==='escape')startEscape(s,at,floor)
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
  if(h.stairs)return 'Service stairs · '+Math.round(s.y)+' m → '+levels[h.stairs.to]
  if(h.lift.waiting)return queueLabel(h.lift)
  if(h.box==='carry')return 'Hatbox · Return to lobby desk'
  return ''
}
