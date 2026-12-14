// All positions and occupancy checks come from the simulation. Time is in ticks.
export function velvetState(){
  return {room:null,encounter:0,events:[],act:null,gag:'',lastPawReceipt:-1}
}

function emit(s,type,actor='Blackie'){
  s.events.push({type,tick:s.frame,room:'velvet',actor,encounter:s.encounter})
}

function place(s,{x,z,yaw=0}){
  Object.assign(s,{x,z,y:0,yaw,speed:0,walk:0,travel:0,cool:0,dodge:0,stun:0,act:null,gag:''})
}

export function enter(s,spawn){
  if(s.room||s.mode!=='play'||s.driving||s.climb||s.roof!==null||s.stun)return false
  place(s,spawn)
  s.room='velvet'
  s.encounter++
  emit(s,'enter')
  return true
}

export function leave(s,point,failed=false){
  if(s.room!=='velvet')return false
  if(!failed&&(s.mode!=='play'||(s.act&&s.act.kind!=='bypass')))return false
  place(s,point)
  s.room=null
  emit(s,failed?'recover':'exit')
  return true
}

export function service(s){
  if(s.free)return s.stock>=1&&s.bonus%3===0?'open':'closed'
  if(s.orders[0])return 'served'
  if(s.crew?.to===0)return 'pip'
  return s.stock>=2?'open':'closed'
}

// Called after the simulation commits. Keep only an event watermark, so draining
// the FIFO or changing scenes can never cause a replay of the same payment.
export function receipt(s,actor){
  const id=s.free?s.bonus:0
  if(actor!=='Blackie'&&actor!=='Pip')return false
  if(s.free){
    if(id%3!==1||actor!=='Blackie')return false
  }else if(!s.orders[0])return false
  if(id<=s.lastPawReceipt)return false
  s.lastPawReceipt=id
  emit(s,'receipt',actor)
  return true
}

function start(s,kind){
  s.act={kind,t:0,x:s.x,z:s.z}
  emit(s,kind==='spin'?'approach':kind)
}

export function begin(s,kind,clear=true){
  if(s.room!=='velvet'||s.act)return false
  if(kind==='trade'){
    if((s.mode!=='play'&&s.mode!=='alma')||service(s)!=='open')return false
  }else{
    if(s.mode!=='play'||s.gag||!['spin','bypass'].includes(kind))return false
    if(!clear)kind='bypass'
  }
  start(s,kind)
  return true
}

function settle(s){
  if(s.act.kind==='spin')s.pts++
  if(s.act.kind!=='trade')s.gag=s.act.kind
  s.act=null
  emit(s,'settle')
}

export function updateAct(s,{interrupt=false,clear=true,pay}={}){
  const a=s.act
  if(!a||(s.mode!=='play'&&s.mode!=='ledger'))return
  const t=++a.t
  if(a.kind==='spin'){
    if(t<=6&&(interrupt||!clear))return start(s,'bypass')
    if(t===6)emit(s,'spin')
    if(t===16)emit(s,'contact')
    if(t===36)settle(s)
  }else if(a.kind==='bypass'){
    if(t===18)settle(s)
  }else{
    // A due Pip order is applied before this tick. A refused trade must not
    // show the player receiving a slip even for a single exposure.
    if(t===14&&(service(s)!=='open'||!pay()))return settle(s)
    if(t===30)settle(s)
  }
}
