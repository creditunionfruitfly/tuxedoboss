// One car, one load at a time. All motion is computed from integer ticks.
// Queued journeys include their pickup, so a later call cannot steal a car.
export const levels=['Lobby','Millinery','Mail room','Roof gallery']
export const height=14
export function liftState(){
  return {y:height,current:null,line:[],ticket:0,waiting:0,deliveries:0}
}
export function request(car,from,to,owner='Blackie'){
  if(!levels[from]||!levels[to]||from===to||!Number.isInteger(from)||!Number.isInteger(to))return false
  if(owner==='Blackie'?car.waiting:car.line.length>=3)return false
  const id=++car.ticket
  car.line.push({id,owner,from,to})
  if(owner==='Blackie')car.waiting=id
  return true
}
export const aboard=car=>!!car.waiting&&car.current?.id===car.waiting&&car.current.phase!=='pickup'
export function cancel(car){
  if(!car.waiting||aboard(car))return false
  // A car already in motion completes its empty approach, without boarding.
  if(car.current?.id===car.waiting)car.current.empty=true
  car.line=car.line.filter(job=>job.id!==car.waiting)
  car.waiting=0
  return true
}
function run(car,phase,floor){
  const start=car.y,end=floor*height
  Object.assign(car.current,{phase,start,end,t:0,n:phase==='load'||phase==='unload'?20:
    Math.max(1,Math.ceil(Math.abs(end-start)*4))})
}
export function moveLift(car){
  if(!car.current){
    if(!car.line.length)return
    car.current=car.line.shift()
    run(car,'pickup',car.current.from)
  }
  const trip=car.current,u=++trip.t/trip.n
  car.y=trip.start+(trip.end-trip.start)*u*u*(3-2*u)
  if(trip.t<trip.n)return
  switch(trip.phase){
    case 'pickup':
      if(trip.empty)car.current=null
      else run(car,'load',trip.from)
      break
    case 'load':run(car,'ride',trip.to);break
    case 'ride':run(car,'unload',trip.to);break
    case 'unload':
      car.current=null
      if(trip.owner==='Blackie')car.waiting=0
      else car.deliveries++
      return trip
  }
}
export function queueLabel(car){
  const trips=[car.current,...car.line].filter(Boolean)
  const n=trips.findIndex(j=>j.id===car.waiting)
  if(aboard(car))return 'Freight lift · '+levels[car.current.to]
  if(n>0)return 'No. '+(n+1)+' in line · '+trips[0].owner+' → '+levels[trips[0].to]
  if(n===0)return 'Car approaching · '+Math.round(car.y)+' m'
  return trips.length?'Freight · '+trips.length+' in line':'Lift ready'
}
