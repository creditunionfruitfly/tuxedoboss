// A cab follows the public grid. Only the immutable pickup, destination,
// parade closure and current metre reading belong in a saved trip. Rebuild
// the chain of straight runs and rounded bends after a reload.
import {east,south} from '../loop/measurements.js'
import {cars,parked} from '../loop/motion.js'
import {bankStreets,bridges,barrier,ramps,gap,bankClear} from '../river/district.js'

const zLines=[...bankStreets,...south]
const madison=south[3],wacker=bankStreets[3]
const lane=1.52
const limit=(v,a,b)=>Math.max(a,Math.min(v,b))
const routes=new WeakMap()
function chart(from,to,closed,obstacles){
  const nodes=[],roads=[]
  function post(x,z){
    const p={x,z,edges:[],cost:Infinity}
    nodes.push(p)
    return p
  }
  const rows=zLines.map(z=>east.map(x=>post(x,z)))
  function road(a,b){roads.push({a,b,points:[a,b]})}
  for(const [j,row] of rows.entries())for(const [i,p] of row.entries()){
    if(i)road(row[i-1],p)
    if(!j||j===3&&!bridges.includes(p.x)||j===4&&ramps.includes(p.x))continue
    road(rows[j-1][i],p)
  }
  function snap(point){
    let best
    for(const r of roads){
      const {a,b}=r
      const x=limit(point.x,a.x,b.x),z=limit(point.z,a.z,b.z)
      const distance=gap({x,z},point)
      if(!best||distance<best.distance)best={r,x,z,distance}
    }
    const {r,x,z}=best
    const p=r.points.find(p=>gap(p,best)<.001)
    if(p)return p
    const node=post(x,z)
    r.points.push(node)
    return node
  }
  const start=snap(from),end=snap(to)
  if(gap(start,end)<2)return
  function edge(a,b){
    if(closed&&a.z===wacker&&b.z===wacker&&(a.x-barrier)*(b.x-barrier)<=0)return
    const n=gap(a,b),dx=(b.x-a.x)/n,dz=(b.z-a.z)/n
    // Reserve the Madison rails. Only use the station-side lane to collect
    // or discharge a fare on that block. Never route through a car stop.
    const rail=dx&&a.z===madison&&Math.min(a.x,b.x)<0
    const offsets=rail?[-3.04*dx]:[lane,-lane,2.25,-2.25,0]
    let chosen
    for(const offset of offsets){
      const x=a.x-dz*offset,z=a.z+dx*offset
      let cost=n+(rail?180:offset<0?7:offset===0?10:0)+Number(Math.abs(offset)>lane)
      for(const v of obstacles){
        if(v.y<0)continue
        // Check the next bumper length past the junction, so a car parked
        // right at the corner causes us to merge before reaching it.
        const along=limit((v.x-x)*dx+(v.z-z)*dz,-4,n+4)
        const room=Math.hypot(v.x-x-dx*along,v.z-z-dz*along)
        const parallel=Math.abs(dx*Math.sin(v.yaw)-dz*Math.cos(v.yaw))
        const width=1.09+1.09*parallel+2.17*Math.sqrt(Math.max(0,1-parallel*parallel))
        if(room<width+.1)cost+=650
        else if(room<4)cost+=2
      }
      if(!chosen||chosen.cost>cost)chosen={a,b,cost,dx,dz,x,z}
    }
    a.edges.push(chosen)
  }
  for(const {points} of roads){
    points.sort((a,b)=>a.x-b.x||a.z-b.z)
    for(let i=1;i<points.length;i++){
      edge(points[i-1],points[i])
      edge(points[i],points[i-1])
    }
  }
  start.cost=0
  for(;;){
    let a
    for(const p of nodes)if(!p.used&&(!a||p.cost<a.cost))a=p
    if(!a||!Number.isFinite(a.cost))return
    if(a===end)break
    a.used=true
    for(const e of a.edges){
      const bend=a.in&&(e.dx!==a.in.dx||e.dz!==a.in.dz)
      const cost=a.cost+e.cost+(bend?4:0)
      if(e.b.cost>cost){e.b.cost=cost;e.b.in=e}
    }
  }
  const path=[]
  for(let p=end;p!==start;p=p.in.a)path.unshift(p.in)
  const corners=[{x:path[0].x,z:path[0].z}]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    if(a.dx!==b.dx){
      // Intersect the two offset lane axes.
      corners.push({x:a.dx?b.x:a.x,z:a.dz?b.z:a.z})
    }else if((a.dx?a.z:a.x)!==(b.dx?b.z:b.x)){
      // Change lanes across the open intersection, not in a single tick.
      for(const [car,d] of [[a,-1],[b,1]]){
        const m=d*Math.min(5,gap(car.a,car.b)*.4)
        corners.push({x:(car.dx?b.a.x:car.x)+m*car.dx,z:(car.dz?b.a.z:car.z)+m*car.dz})
      }
    }
  }
  const last=path.at(-1)
  corners.push({x:last.dx?end.x:last.x,z:last.dz?end.z:last.z})
  return corners
}

// Sample rounded corners by arc length. Trim short runs at both ends so
// even a pickup right beside a bend has a continuous tangent.
function round(corners){
  const samples=[]
  let n=0
  function add(p){
    const a=samples.at(-1)
    if(a)n+=gap(a,p)
    samples.push({...p,m:n})
  }
  add(corners[0])
  function toward(a,b,max){
    const k=max/(gap(a,b)||1)
    return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k}
  }
  for(let i=1;i<corners.length-1;i++){
    const a=corners[i-1],b=corners[i],c=corners[i+1]
    const r=Math.min(6.2,gap(a,b)*.48,gap(b,c)*.48)
    if(r<.02)continue
    const p=toward(b,a,r),q=toward(b,c,r)
    for(let j=0;j<=18;j++){
      const u=j/18,v=1-u
      add({x:v*v*p.x+2*u*v*b.x+u*u*q.x,z:v*v*p.z+2*u*v*b.z+u*u*q.z})
    }
  }
  add(corners.at(-1))
  function point(d){
    const i=samples.findIndex((s,i)=>i&&s.m>=d),b=samples[i],a=samples[i-1]
    return toward(a,b,d-a.m)
  }
  const at=d=>{
    const a=point(Math.max(0,d-.55)),b=point(Math.min(n,d+.55))
    return {...point(d),yaw:Math.atan2(b.x-a.x,a.z-b.z)}
  }
  return {n,at}
}
function* ranks(p){
  yield p
  for(const k of [4,-4,8,-8]){
    yield {x:p.x+k,z:p.z}
    yield {x:p.x,z:p.z+k}
  }
}
export function route(s,fare,to){
  if(routes.has(fare))return routes.get(fare)
  // One or more of Blackie's own vehicles can fill a whole corner. Check
  // the swept rectangle before committing and try a nearby clear rank.
  const obstacles=parked(s).filter(v=>!(v.y<0))
  if(gap(fare.from,to)<2)return
  for(const dest of ranks(to))for(const start of ranks(fare.from)){
    const corners=chart(start,dest,fare.closed,obstacles)
    if(!corners||gap(corners[0],fare.from)>9||gap(corners.at(-1),to)>9)continue
    const line=round(corners)
    const count=Math.ceil(line.n/.45)
    let clear=true
    for(let i=0;i<=count;i++){
      const p=line.at(line.n*(i/count))
      if(!bankClear(p.x,p.z,1.95,0,fare.closed)||obstacles.some(v=>occupied(p,v))){
        clear=false
        break
      }
    }
    if(clear){
      routes.set(fare,line)
      return line
    }
  }
}

function trafficSpeed(s,limit){
  for(const c of s.loop.traffic){
    const v=cars[c.path].at(c.m)
    if(Math.cos(v.yaw-s.yaw)<.93)continue
    const dx=v.x-s.x,dz=v.z-s.z
    const across=Math.abs(dx*Math.cos(s.yaw)+dz*Math.sin(s.yaw))
    const ahead=dx*Math.sin(s.yaw)-dz*Math.cos(s.yaw)
    if(across<2.4&&ahead>0)limit=Math.min(limit,c.speed+Math.max(0,(ahead-5.6)*.18))
  }
  return limit
}
function occupied(p,v){
  const dx=v.x-p.x,dz=v.z-p.z
  if(Math.abs(dx)>5||Math.abs(dz)>5)return false
  // Use the two vehicle axes at crossings, including a car mid-turn.
  const c=Math.abs(Math.cos(p.yaw-v.yaw)),b=Math.abs(Math.sin(p.yaw-v.yaw))
  for(const yaw of [p.yaw,v.yaw]){
    if(Math.abs(dx*Math.cos(yaw)+dz*Math.sin(yaw))>1.09*(1+c)+2.17*b||
      Math.abs(dx*Math.sin(yaw)-dz*Math.cos(yaw))>2.17*(1+c)+1.09*b)return false
  }
  return true
}
export function rankBusy(s,p){
  return s.loop.traffic.some(c=>occupied(p,cars[c.path].at(c.m)))
}
function blocked(s,p,look){
  const t=s.loop.tram
  // Judge cross traffic from outside the streetcar's braking zone.
  if(Math.abs(p.x-t.x)<10.5&&Math.abs(p.z-t.z)<4.95&&Math.abs(s.z-t.z)>=4.95)return true
  for(const c of s.loop.traffic){
    const path=cars[c.path],v=path.at(c.m)
    if(occupied(p,v))return true
    // Wait outside the intersection for a crossing vehicle. Once the
    // other driver stops for us, use the free lane and finish the turn.
    if(c.speed&&gap(v,s)<15&&Math.cos(s.yaw-v.yaw)<.93&&
       occupied(look,path.at(c.m+c.speed*12)))return true
  }
  return false
}
export function moveCab(s,fare,line){
  const {at,n}=line
  const a=at(Math.max(0,fare.d-1)),b=at(Math.min(n,fare.d+3))
  const turn=Math.acos(limit(Math.cos(b.yaw-a.yaw),-1,1))
  // Accelerate out of the rank and brake for corners and the destination.
  const speed=Math.min(.69-.46*Math.min(1,turn),Math.sqrt(.028*Math.min(fare.d,n-fare.d)+.004))
  const d=Math.min(n,fare.d+trafficSpeed(s,speed)),p=at(d)
  if(fare.d===d||blocked(s,p,at(Math.min(d+5,n)))){
    fare.wait++
    return false
  }
  fare.wait=0
  fare.d=d
  Object.assign(s,p)
  return d===n
}
