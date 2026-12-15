import {stops,oval,close} from './grid.js'
import {east,south} from './measurements.js'

const dwell=80
export const cars=[
  oval(east[0]+1.88,-70.12,east[2]-1.88,-1.88,5.05),
  oval(-70.12,south[5]+1.88,70.12,south[7]-1.88,5.05),
  oval(east[0]+1.88,73.88,-73.88,south[6]-1.88,5.05),
  oval(east[2]+1.88,-70.12,-73.88,70.12,5.05)
]
export function trafficState(){
  return cars.flatMap((path,i)=>[0,1].map(j=>({path:i,m:path.length*(.13+j*.5),speed:0})))
}
export function lineState(){
  return {at:0,dir:1,t:0,n:0,x:stops[0].center,z:36,roll:0,door:1,hold:0}
}
export function parked(s){
  return [s.car,...Object.values(s.loop.garage.parked)]
}
export function tramClear(p,tram,r=.46){
  return Math.abs(p.x-tram.x)>7.5+r||Math.abs(p.z-tram.z)>1.44+r
}
export function trafficClear(s,x,z,r){
  if(!tramClear({x,z},s.loop.tram,r))return false
  return s.loop.traffic.every(c=>{
    const a=cars[c.path].at(c.m),dx=x-a.x,dz=z-a.z
    return Math.abs(dx*Math.cos(a.yaw)+dz*Math.sin(a.yaw))>1.1+r||
      Math.abs(dz*Math.cos(a.yaw)-dx*Math.sin(a.yaw))>2.13+r
  })
}
function traffic(s){
  const l=s.loop,player=!s.room&&!s.climb&&s.roof===null&&!l.ride
  const parkedCars=parked(s)
  for(const c of l.traffic){
    const road=cars[c.path],p=road.at(c.m+2.94)
    const stop=player&&close(s,p,(s.driving||s.print?.trip)?2.92:1.79)||
      !tramClear(p,l.tram,1.48)||parkedCars.some(v=>close(v,p,2.96))||
      l.traffic.some(other=>other!==c&&close(cars[other.path].at(other.m),p,2.44))
    c.speed=stop?0:Math.min(.29,c.speed+.018)
    c.m=(c.m+c.speed)%road.length
  }
}
function service(s){
  const l=s.loop,c=l.tram
  if(c.n===0){
    if(++c.t<dwell){
      c.door=Math.min(1,c.t/10,(dwell-c.t)/10)
      return
    }
    c.door=0
    c.n=Math.ceil(Math.abs(stops[c.at+c.dir].center-c.x)*24/10)
    c.t=0
  }
  const a=stops[c.at].center,b=stops[c.at+c.dir].center
  const u=(c.t+1)/c.n
  const p={x:a+(b-a)*u*u*(3-2*u),z:c.z}
  const player=!s.room&&!s.climb&&s.roof===null&&!l.ride
  if(player&&!tramClear(s,p,(s.driving||s.print?.trip)?2.45:.48)||parked(s).some(v=>!tramClear(v,p,2.15))||
    l.traffic.some(v=>!tramClear(cars[v.path].at(v.m),p,2.24))){
    c.hold++
    return
  }
  c.hold=0;c.roll+=p.x-c.x;c.x=p.x
  if(++c.t<c.n)return
  c.t=0;c.n=0;c.at+=c.dir
  if(c.at===0||c.at===stops.length-1)c.dir=-c.dir
}
export function board(s,from,to){
  const l=s.loop
  l.ride={from,to,phase:'wait',tick:0}
  s.travel=0;s.speed=0;s.performance=null;s.dodge=0;s.yaw=Math.PI
  s.x=stops[from].x;s.z=stops[from].z
}
export function ring(s){
  const l=s.loop,c=l.tram,r=l.ride
  if(r.phase==='wait'){
    l.ride=null;s.cut=s.frame;return
  }
  if(r.phase==='ride'){
    r.to=c.n?c.at+c.dir:c.at
    if(!c.n&&c.t>dwell-26)c.t=dwell-26
    s.toast='Bell · '+stops[r.to].name;s.ttl=25;s.sound.push('click')
  }
}
export function rideName(l){
  const r=l.ride,c=l.tram
  if(!r)return ''
  if(r.phase==='wait')return 'Waiting · '+stops[r.from].name
  if(r.phase==='exit')return 'Alighting · '+stops[r.to].name
  if(!c.n)return 'Madison · '+stops[c.at].name
  return 'Next · '+stops[c.at+c.dir].name
}
export function tickStreet(s){
  const l=s.loop,r=l.ride,c=l.tram
  service(s);traffic(s)
  if(!r)return false
  if(r.phase==='wait'){
    if(c.n||c.at!==r.from||c.dir!==Math.sign(r.to-r.from))return true
    if(c.t<9)return true
    c.t=10
    r.phase='enter';r.tick=0;s.sound.push('click')
  }
  if(r.phase==='ride'&&!c.n&&c.at===r.to&&c.t>=10){
    r.phase='exit';r.tick=0;s.sound.push('click')
  }
  let k=1
  if(r.phase==='enter'||r.phase==='exit'){
    k=Math.min(1,++r.tick/22)
    if(r.phase==='exit')k=1-k
    s.yaw=r.phase==='enter'?Math.PI:0
    s.walk+=.35;s.travel=.148
    if(r.tick>=22){
      if(r.phase==='exit'){
        l.ride=null;s.cut=s.frame;s.yaw=Math.PI
        l.visited|=1<<r.to
        if(l.pin===stops[r.to].id&&!(r.to===3&&l.job.deal&&!l.job.end))l.pin=''
        s.toast=stops[r.to].name+' · Madison';s.ttl=42
      }else r.phase='ride'
      s.travel=0
    }
  }
  s.x=c.x+5.79
  s.y=.94*Math.min(1,Math.max(0,(k-.52)*2.35))
  s.z=stops[0].z+k*3.26
  return true
}
// Advance ordinary simulation ticks while waiting. The rider can cancel a wait.
// No clock is advanced during a choice or a user pause.
export function waitTicks(s){
  return s.mode==='play'&&s.loop.ride?.phase==='wait'?10:1
}
