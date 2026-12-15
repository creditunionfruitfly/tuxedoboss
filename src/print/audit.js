import {clubs,live} from './dispatch.js'
import {address,inside,term,floorClear,validTrip} from './homes.js'
import {fleet} from '../loop/motor.js'

const otherCash={club:[300],pip:[-100],reel:[-400],night:[300],proofs:[800,1200],typesetting:[100],errand:[100]}
const natural=n=>Number.isSafeInteger(n)&&n>=0
function titles(g){
  const keys=new Map()
  let seq=0
  for(const a of g.sales){
    if(!natural(a.id)||a.id<=seq||a.id>g.seq||!natural(a.balance))return false
    seq=a.id
    const {key,old,command,paid,allowance}=a
    if(!['buy','trade','sell'].includes(command)||key==='boss'||!Object.hasOwn(fleet,key))return false
    if(old!=='boss'&&!keys.has(old))return false
    if(command!=='buy'){
      if(!keys.has(old)||allowance!==keys.get(old).paid-1)return false
      keys.delete(old)
    }else if(allowance)return false
    if(command!=='sell'){
      if(keys.has(key)||old===key||![fleet[key].cost,fleet[key].cost-2].includes(paid))return false
      keys.set(key,a)
    }else if(key!==old||paid)return false
  }
  if(keys.size!==Object.keys(g.titles).length)return false
  for(const [key,a] of keys){
    const t=g.titles[key]
    if(!t||t.id!==a.id||t.paid!==a.paid)return false
  }
  return true
}
// Match journal entries to events by domain and ticket, independent of draw order.
export function reconciled(s){
  const p=s.print,g=s.loop.garage
  if(!titles(g)||!natural(s.frame)||!s.orders.every(done=>typeof done==='boolean'))return false
  if(s.crew&&(![0,1].includes(s.crew.to)||s.orders[s.crew.to]||s.free||!natural(s.crew.time)||
    !s.crew.time||s.crew.time>s.crew.duration||s.crew.duration!==(s.crew.to?768:504)))return false
  if(p===null)return !inside(s)
  if(!p||p.page!==''||![p.age,p.serial,p.opening,p.motorStart,p.stock,p.printed,p.next,p.parcel,p.rest,p.work].every(natural)||
    p.age>s.frame||p.motorStart>g.sales.length||p.stock>4||p.rest>120||p.work>120||
    ![p.clubs,p.orders,p.runners,p.book,p.leases].every(Array.isArray)||p.clubs.length!==3||p.runners.length!==2||
    p.next!==p.orders.length||p.printed<4)return false
  if(inside(s)&&(s.driving||s.roof!==null||s.climb||!floorClear(s.x,s.z)))return false
  if(s.room==='home'&&!p.lease||p.rest&&s.room!=='home'||[p.trip,p.rest,p.work].filter(Boolean).length>1)return false
  if(!validTrip(s))return false
  const expected=new Map()
  const charge=(kind,id,n,balance)=>expected.set(kind+'/'+id,{cents:n*100,balance})
  for(const row of s.riverStory?.book||[])if(row.dollars&&row.posted)charge('river',row.seq,row.dollars)
  for(const a of g.sales.slice(p.motorStart))charge('motor',a.id,a.allowance-a.paid,a.balance*100)
  const loads=[0,0],revisions=[0,0],paid=[0,0,0]
  let carried=0,transit=0
  for(const [i,o] of p.orders.entries()){
    if(![0,1].includes(o.r)||![0,1,2].includes(o.club)||o.id!==i+1||o.revision!==++revisions[o.r]||
      o.fee!==1||![3,4,5,6].includes(o.pay)||![o.left,o.issued,o.total,o.due].every(natural)||
      o.issued>s.frame||o.total<240||o.left>o.total)return false
    charge('freight',o.id,-1)
    if(['waiting','out','return'].includes(o.phase)){
      if(!o.left||loads[o.r])return false
      loads[o.r]=o.id;transit++
    }else if(o.left)return false
    else if(o.phase==='paid'){
      if(o.stamp!=='PR-'+String(o.id).padStart(4,'0')||!natural(o.closed)||o.closed<o.issued||o.closed>s.frame)return false
      charge('receipt',o.id,o.pay)
      paid[o.club]++
    }else if(o.phase==='hand'&&!carried)carried=o.id
    else if(o.phase==='cancelled')charge('refund',o.id,1)
    else if(o.phase!=='returned')return false
    if(o.phase!=='paid'&&o.stamp)return false
  }
  if(carried!==p.parcel||p.runners.some((r,i)=>r.ticket!==loads[i]||r.revision!==revisions[i]||
    !natural(r.fatigue)||r.fatigue>4))return false
  let count=p.stock+transit+Number(!!carried)
  for(const [i,c] of p.clubs.entries()){
    const interval=clubs[i].interval
    if(![c.on,c.trust,c.missed,c.used,c.due].every(natural)||c.trust>5||c.on>2||
      c.on+c.used!==1+paid[i]||c.missed+c.used!==Math.floor(p.age/interval)||
      c.due!==(c.used+c.missed+1)*interval||c.on+p.orders.filter(o=>live(o)&&o.club===i).length>2)return false
    count+=c.on+c.used
  }
  if(count!==p.printed+3)return false
  let key='',until=0,age=0
  for(const [i,a] of p.leases.entries()){
    const h=address(a.id)
    if(!h||a.number!==i+1||a.from!==key||!natural(a.at)||a.at<age||a.at>p.age||
      !['sign','renew','leave'].includes(a.verb)||(a.verb==='sign')===(a.id===key))return false
    age=a.at
    key=a.verb==='leave'?'':a.id
    until=key?Math.max(age,a.verb==='renew'?until:0)+term:0
    const discount=h.id==='flats'&&p.tenants==='organize'
    if(a.until!==until||!(key?[h.rent,h.rent-Number(discount)]:[0]).includes(a.rent))return false
    charge('lease',a.number,-a.rent)
  }
  if(key?p.lease?.key!==p.leases.length||key!==p.lease.id||until!==p.lease.until:p.lease!==null)return false
  const slips=paid.reduce((a,b)=>a+b)
  if(!['','copy','quiet'].includes(p.source)||!['','organize','advance'].includes(p.tenants)||
    !['','union','extra','boss'].includes(p.ending)||p.tenants&&(!p.source||!slips)||!!p.proof!==!!p.ending)return false
  if(p.source==='quiet')charge('negative',0,2)
  if(p.tenants==='advance')charge('advance',0,2)
  if(p.ending){
    if(!p.tenants||!natural(p.proof.slips)||!p.proof.slips||p.proof.slips>slips||
      !natural(p.proof.stocked)||p.proof.stocked>3||typeof p.proof.evidence!=='boolean')return false
    if(p.ending!=='union')charge('edition',0,p.ending==='extra'?4:2)
  }
  let balance=p.opening,at=s.frame-p.age
  for(const e of p.book){
    if(!natural(e.at)||e.at<at||e.at>s.frame||!natural(e.id)||!Number.isSafeInteger(e.cents))return false
    at=e.at;balance+=e.cents
    if(e.balance!==balance||!natural(balance))return false
    const token=e.kind+'/'+e.id,event=expected.get(token)
    if(event){
      if(e.cents!==event.cents||event.balance!==undefined&&balance!==event.balance)return false
      expected.delete(token)
    }else if(!Object.hasOwn(otherCash,e.kind)||!otherCash[e.kind].includes(e.cents))return false
  }
  return !expected.size&&balance===s.cash*100
}
