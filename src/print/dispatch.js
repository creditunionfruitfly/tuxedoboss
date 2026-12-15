// The press sells its own sealed stock. No transfer is allowed from the Boss's satchel.
export const shop={id:'press',x:-4,z:3,name:'Print Room'}
export const clubs=[
  {name:'Velvet Paw',x:3.3,z:-29.5,interval:600,route:'paw',door:'State'},
  {name:'High Hat',x:12,z:4.7,interval:840,route:'hat',door:'Washington'},
  {name:'Blind Canary',x:31.4,z:-16,interval:720,route:'canary',door:'Wabash'}
]
export const names=['Dot','Lou']
export function newOffice(s){
  return {age:0,serial:0,page:'',next:0,opening:s.cash*100,motorStart:s.loop.garage.sales.length,book:[],stock:4,printed:4,orders:[],
    clubs:clubs.map(c=>({on:1,used:0,trust:3,missed:0,due:c.interval})),
    runners:names.map(()=>({ticket:0,fatigue:0,revision:0})),parcel:0,
    lease:null,leases:[],source:'',tenants:'',ending:'',proof:null,trip:null,work:0,rest:0}
}
// Integer cents in the journal, whole-dollar prices on the original HUD.
export function post(s,dollars,kind,id=0){
  if(!Number.isSafeInteger(dollars)||s.cash+dollars<0)throw Error('Bad payment')
  s.cash+=dollars
  const p=s.print
  if(p)p.book.push({at:s.frame,kind,id,cents:dollars*100,balance:s.cash*100})
}
export const receiptCount=p=>p.orders.filter(o=>o.phase==='paid').length
export const live=o=>['waiting','out','hand'].includes(o.phase)
export const inbound=(p,i)=>p.orders.filter(o=>o.club===i&&live(o)).length
export const shortage=(p,i)=>Math.max(0,2-p.clubs[i].on-inbound(p,i))
export const order=(p,id)=>p.orders[id-1]
export function quote(s,r,i){
  const p=s.print,runner=p.runners[r],c=p.clubs[i]
  if(!runner||!c)return
  const lift=s.high.lift
  const wait=i===1?(lift.line.length+Number(!!lift.current))*48:0
  const ticks=240+48*i+24*r+wait+24*runner.fatigue
  const rush=c.missed>0&&!c.on
  const pay=(rush?5:3)+(p.ending==='union'?1:0)
  const reason=runner.ticket?'Runner out':!shortage(p,i)?'Covered':!p.stock?'Press empty':!s.cash?'Need $1':''
  return {ticks,pay,fee:1,rush,reason,wait}
}
export function reserve(s,r,i,expected){
  const p=s.print,q=quote(s,r,i)
  if(!q||q.reason||expected!==p.next)return false
  const a=p.runners[r],id=++p.next
  p.orders.push({id,r,club:i,phase:'waiting',left:q.ticks,total:q.ticks,pay:q.pay,
    fee:q.fee,due:p.clubs[i].due,issued:s.frame,revision:++a.revision})
  a.ticket=id;p.stock--;post(s,-q.fee,'freight',id)
  return true
}
export function cancel(s,id){
  const p=s.print,o=order(p,id)
  if(!o||!['waiting','out'].includes(o.phase)||p.runners[o.r].ticket!==id)return false
  if(o.phase==='waiting'){
    p.stock++;p.runners[o.r].ticket=0;o.phase='cancelled';o.left=0
    post(s,o.fee,'refund',id)
  }else{
    o.phase='return';o.left=Math.max(1,o.total-o.left-48)
  }
  return true
}
export function takeParcel(s,id){
  const p=s.print,o=order(p,id)
  if(!o||o.collect||o.phase!=='return'||p.parcel||!(s.room==='press'||onFoot(s,shop)))return false
  // A returning runner must reach the press before handing the load to Blackie.
  o.collect=true
  return true
}
export function onFoot(s,v){
  return !s.print?.trip&&!s.driving&&!s.room&&!s.climb&&!s.loop.ride&&s.roof===null&&Math.hypot(s.x-v.x,s.z-v.z)<3.6
}
export function settleOrder(s,id){
  const p=s.print,o=order(p,id)
  if(!o)return false
  const hand=o.phase==='hand'
  if(hand?p.parcel!==id||!onFoot(s,clubs[o.club]):
    o.phase!=='out'||o.left!==0||p.runners[o.r].ticket!==id)return false
  if(hand){p.parcel=0;p.route=false}
  else p.runners[o.r].ticket=0
  const c=p.clubs[o.club]
  o.phase='paid';o.stamp='PR-'+String(id).padStart(4,'0');o.closed=s.frame
  c.on++;c.trust=Math.min(5,c.trust+1)
  post(s,o.pay,'receipt',id)
  s.toast=o.stamp+' · '+clubs[o.club].name+' +$'+o.pay;s.ttl=56;s.sound.push('clap')
  return true
}
export function runnerPosition(p,o){
  const v=clubs[o.club],fraction=o.phase==='waiting'?0:Math.min(1,
    (o.phase==='return'?o.left:o.total-o.left-48)/(o.total-48))
  // Washington first, then turn at State or Wabash. The High Hat uses its lobby.
  const length=Math.abs(v.x-shop.x)+Math.abs(v.z)+shop.z
  let d=fraction*length
  if(d<shop.z)return {x:shop.x,z:shop.z-d}
  d-=shop.z
  if(d<v.x-shop.x)return {x:shop.x+d,z:0}
  return {x:v.x,z:Math.sign(v.z)*(d-v.x+shop.x)}
}
export function tickMarket(s){
  const p=s.print
  if(!p)return
  p.age++
  for(const a of p.runners){
    if(!a.ticket){
      if(p.age%120===0)a.fatigue=Math.max(0,a.fatigue-1)
      continue
    }
    const o=order(p,a.ticket)
    o.left--
    if(o.phase==='waiting'&&o.left<=o.total-48)o.phase='out'
    if(o.left)continue
    a.fatigue=Math.min(4,a.fatigue+1)
    if(o.phase==='return'){
      a.ticket=0
      if(o.collect&&!p.parcel&&shortage(p,o.club)&&(s.room==='press'||onFoot(s,shop))){
        o.phase='hand';p.parcel=o.id
        s.toast='Consignment · '+clubs[o.club].door
      }else{
        p.stock++;o.phase='returned'
        s.toast=names[o.r]+' returned a sealed tin'
      }
      s.ttl=48
    }else settleOrder(s,o.id)
  }
  if(p.age%120)return
  for(const [i,c] of p.clubs.entries()){
    if(c.due>p.age)continue
    c.due+=clubs[i].interval
    if(c.on){c.on--;c.used++}
    else{c.missed++;c.trust=Math.max(0,c.trust-1)}
  }
  if(p.age%360===0&&p.stock+p.runners.filter(a=>a.ticket).length+Number(!!p.parcel)<4){
    p.stock++;p.printed++
  }
}
