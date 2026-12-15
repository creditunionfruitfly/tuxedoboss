import {post} from '../print/dispatch.js'
import {site} from './district.js'
import {intertitle,storySchedule} from './dialogue.js'
export {storySchedule}

// River work has its own cargo. The satchel, dispatch stock and High Hat parcel
// remain with their original ledgers. Every deadline is a simulation tick.
const second=24, grace=150*second, extension=30*second
const counters=['pike','wharf','payroll','pip','pressman','lot','theatre','beds']
const ways=['stairs','lift','ramp']
const fresh=(origin,since)=>({
  origin,since,book:[],hat:false,duplicate:'',payDue:0,wages:'',paidBack:false,punch:false,
  bundle:'',down:'',proof:false,up:'',paperDue:0,edition:'',dividend:false,
  lot:false,key:'',beds:'',curtain:false,debt:origin==='chorus'?1:0,encore:false,lastFare:-1
})

export function beginRiver(s){
  if(s.riverStory)return false
  s.riverStory=fresh(s.ending,s.frame)
  return true
}

export const parade=s=>!!s.riverStory?.bundle&&!s.riverStory.edition
export function liftFare(s){
  const r=s.riverStory
  return r&&r.origin!=='boss'&&(r.wages==='late'||r.wages==='float'&&!r.paidBack)?1:0
}
function next(r){
  if(!r.hat)return ['pike','II · Meet Pike']
  if(!r.duplicate)return ['wharf','II · Check ticket 16']
  if(!r.wages)return ['payroll','II · Lower Wacker']
  if(!r.bundle)return ['pip','III · Upper Wacker']
  if(!r.proof)return ['pressman',r.down?'III · Take proofs':'III · Go down']
  if(!r.edition)return ['pip',r.up?'III · File copy':'III · Go up']
  if(!r.lot)return ['lot','IV · Meet Alma']
  if(!r.key)return ['theatre','IV · Find the key']
  if(!r.beds)return ['beds','IV · Six beds']
  if(!r.curtain)return ['theatre','IV · Curtain call']
}
export function storyTarget(s){
  const goal=s.riverStory&&next(s.riverStory)
  return goal?{id:goal[0],name:site(goal[0]).name,action:goal[1]}:null
}
export function storyHint(s){
  const r=s.riverStory
  if(!r)return ''
  const left=due=>Math.ceil((due-s.frame)/second)+'s'
  if(r.duplicate&&!r.wages)return s.frame>=r.payDue?'Pay window · Late returns accepted':'Wages due · '+left(r.payDue)
  if(parade(s)){
    if(s.frame>=r.paperDue)return 'Small page still open'
    const route=r.proof?(r.up?'Find Pip':'Go up'):(r.down?'Rotary Press':'Go down')
    return 'Parade · '+route+' · '+left(r.paperDue)
  }
  if(r.key&&!r.curtain)return r.beds?'Return to the Moonlight':'Six players need beds'
  return ''
}
export function storySummary(s){
  const r=s.riverStory
  if(!r)return ''
  const target=storyTarget(s)
  const ahead=target?target.action+' · '+target.name:'IV complete'
  const wage={pass:'Wages returned',late:'Late wages',float:r.paidBack?'Advance repaid':'$3 advance due'}
  const page={front:'Front page',inside:'Names withheld',late:'Late edition'}
  const key={coop:'Company key',boss:'Boss lease',fold:'Show folded'}
  return [wage[r.wages],r.wages&&(liftFare(s)?'$1 lift':'Free lift'),page[r.edition],key[r.key],
    r.beds&&'Six beds',r.debt&&'$'+r.debt+' due to Boss',ahead].filter(Boolean).join(' · ')
}

// A signed dispatch issued after the advance earns a dollar off its repayment.
// The order's closure tick makes this test replayable on a later, fuller book.
function carried(s,at){
  const loan=s.riverStory.book.find(b=>b.choice==='float')
  return loan&&s.print?.orders.some(o=>o.phase==='paid'&&o.issued>=loan.at&&o.closed<=at)
}
function roomKey(s,at,replay){
  const p=s.print
  if(!p)return false
  if(!replay)return p.lease?.until>p.age
  const age=at-(s.frame-p.age)
  return p.leases.some((h,i)=>h.at<=age&&age<h.until&&(p.leases[i+1]?.at??Infinity)>=age)
}

// Build the visible offers and the exact state change together. Posting a choice
// removes its offer, including the one-time follow-ups at the original counters.
function offers(s,id,at,replay=false){
  const r=s.riverStory,list=[]
  function add(choice,label,patch,dollars=0,cue='click'){
    const price=dollars?' · '+(dollars>0?'+$':'−$')+Math.abs(dollars):''
    list.push({choice,label:label+price,patch,dollars:dollars||0,cue})
  }
  if(id==='pike'){
    if(!r.hat)add('accept','Take the payroll hatbox',{hat:true})
    if(r.wages&&!r.punch){
      if(r.wages==='pass'||r.paidBack)add('punch','Punch in for the night bonus',{punch:true},1)
      else if(r.wages==='late')add('punch','Sort the lost gloves for a fare',{punch:true},1)
    }
  }
  if(id==='wharf'&&r.hat&&!r.duplicate){
    add('swap','Swap hats · 30s more for wages',{duplicate:'swap',payDue:at+grace+extension},0,'laugh')
    add('lining','Keep the duplicate · 30s more for Pip',{duplicate:'lining',payDue:at+grace},0,'swish')
  }
  if(id==='payroll'&&r.duplicate){
    if(!r.wages){
      const late=at>=r.payDue
      add('return',late?'Return the late envelope':'Return the wages · lift pass',{wages:late?'late':'pass'})
      if(!late)add('float','Float a short delivery',{wages:'float'},3)
    }else if(r.wages==='float'&&!r.paidBack){
      add('settle','Repay for a lift pass',{paidBack:true},-3)
      if(carried(s,at))add('slip','Present a paid dispatch slip',{paidBack:true},-2)
    }
  }
  if(id==='pip'&&r.wages){
    if(!r.bundle){
      const paperDue=at+grace+(r.duplicate==='lining'?extension:0)
      add('light','One sheet · stair bonus',{bundle:'light',paperDue})
      add('plates','Photo plates · lift bonus',{bundle:'plates',paperDue},r.origin==='press'?-1:0)
    }else if(r.proof&&r.up&&!r.edition){
      const bonus=r.bundle==='light'?r.up==='stairs':r.up==='lift'
      if(at<r.paperDue){
        add('front','Name the owners · front page',{edition:'front'},bonus?4:3,'clap')
        add('inside','Shield the tenants · inside page',{edition:'inside'},1)
      }else add('late','File for the late edition',{edition:'late'},1)
    }
  }
  if(id==='pressman'&&r.down){
    if(!r.proof)add('proof','Carry the proof back to Pip',{proof:true},0,'swish')
    if(r.edition&&!r.dividend){
      if(r.edition==='front')add('ads','Collect the advertising share',{dividend:true},2)
      if(r.edition==='inside')add('coupon',r.beds?'Cash the tenants’ room voucher':'Keep the tenants’ room voucher',{dividend:true},r.beds?2:0)
      if(r.edition==='late')add('type','Set tomorrow’s weather',{dividend:true},1)
    }
  }
  if(id==='lot'&&r.edition&&!r.lot)add('sign','Turn the sign over',{lot:true},0,'laugh')
  if(id==='theatre'&&r.lot){
    if(!r.key){
      const fee=Number(!['press','chorus'].includes(r.origin)&&r.edition!=='front')+Number(r.origin==='boss')
      add('coop',r.origin==='chorus'?'Use Alma’s stage door':'Pool the company’s shares',{key:'coop'},-fee)
      add('lease','Call the Boss · owe $2',{key:'boss',debt:r.debt+2})
      add('fold','Cancel the show',{key:'fold'})
    }else if(r.beds&&!r.curtain){
      const label={coop:'Open the house',boss:'Hand over the key',fold:'Tuck in the company'}
      add('curtain',label[r.key],{curtain:true},0,r.key==='fold'?'swish':'clap')
    }else if(r.curtain){
      if(!r.encore){
        if(r.key==='coop')add('share','Collect your share',{encore:true},3)
        if(r.key==='boss')add('wage','Collect the night watch pay',{encore:true},2)
        if(r.key==='fold')add('salvage','Sell the rain-soaked scenery',{encore:true},1,'laugh')
      }
      if(r.debt)add('debt','Clear the Boss’s account',{debt:0},-r.debt)
    }
  }
  if(id==='beds'&&r.key&&!r.beds){
    if(roomKey(s,at,replay))add('tenant','Vouch with your apartment key',{beds:'tenant'})
    if(r.dividend&&r.edition==='inside')add('voucher','Use the tenants’ voucher',{beds:'voucher'})
    add('rooms','Take the best rooms',{beds:'rooms'},r.edition==='front'?-1:-2)
    add('wash','Wash six sets of sheets',{beds:'wash'},0,'laugh')
  }
  // Travel is recorded by the crossing controller, never by an intertitle.
  if(id==='lift'&&r.lastFare!==at)add('fare','',{lastFare:at},-liftFare(s))
  if(id==='crossing'&&parade(s)){
    const leg=r.proof?'up':'down'
    if(!r[leg])for(const way of ways)add(way,'',{[leg]:way})
  }
  return list
}

export function storyCard(s,id){
  if(!s.riverStory||!counters.includes(id))return null
  const available=offers(s,id,s.frame)
  const {title,line,aside}=intertitle(s,id,liftFare(s))
  const buttons=available.filter(o=>s.cash+o.dollars>=0).map(o=>[o.choice,o.label])
  const short=available.filter(o=>s.cash+o.dollars<0).map(o=>o.label)
  return {title,line,aside:[aside,...short.map(offer=>'Need cash · '+offer)].filter(Boolean).join(' '),
    buttons:[...buttons,['back','Walk away']]}
}
function record(r,o,id,at,posted){
  const seq=r.book.length+1
  r.book.push({seq,id,at,choice:o.choice,dollars:o.dollars,posted})
  Object.assign(r,o.patch)
  return seq
}
function accept(s,id,choice){
  const r=s.riverStory
  const o=offers(s,id,s.frame).find(a=>a.choice===choice)
  if(!o||s.cash+o.dollars<0)return false
  const seq=record(r,o,id,s.frame,!!(o.dollars&&s.print))
  if(o.dollars)post(s,o.dollars,'river',seq)
  if(id==='crossing'||id==='lift')return true
  s.sound.push(o.cue)
  const nextStop=storyTarget(s)
  if(choice==='sign')s.toast='A key on the back · Moonlight Theatre, west on Kinzie'
  else if(choice==='curtain')s.toast='End of IV · Visit the Moonlight for pay'
  else if(nextStop)s.toast=nextStop.action+' · '+nextStop.name
  else s.toast=site(id).name+' · Accounts updated'
  s.ttl=84
  return true
}
export function storyChoice(s,id,choice){
  if(!s.riverStory||!counters.includes(id))return false
  return choice==='back'||accept(s,id,choice)
}
export function payLift(s){
  return !s.riverStory||accept(s,'lift','fare')
}
export function storyCrossing(s,way){
  return !!s.riverStory&&accept(s,'crossing',way)
}

// Reconstruct all public decisions and both traversals from the printed stubs.
// A corrupted deadline, duplicate fee, missing return or impossible branch must
// fail the archive scan so that the other intact campaign can still be loaded.
function same(a,b){
  return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k])
}
export function validStory(s){
  const saved=s.riverStory
  const journal=s.print?.book.filter(row=>row.kind==='river')||[]
  if(saved==null)return !journal.length
  if(!s.free||!Array.isArray(saved.book)||!['','boss','chorus','press'].includes(s.ending)||
    !Number.isSafeInteger(saved.since)||saved.since<0||saved.since>s.frame)return false
  const r=fresh(s.ending,saved.since),take={...s,riverStory:r}
  const opening=s.print?s.frame-s.print.age:Infinity
  let tick=r.since,n=0
  for(const row of saved.book){
    if(!row||!Number.isSafeInteger(row.at)||row.at<tick||row.at>s.frame)return false
    tick=row.at
    const o=offers(take,row.id,tick,true).find(a=>a.choice===row.choice)
    if(!o||typeof row.posted!=='boolean')return false
    if(row.posted){
      const e=journal[n++]
      if(!o.dollars||tick<opening||!e||e.at!==tick||e.id!==row.seq||e.cents!==100*o.dollars)return false
    }else if(o.dollars&&tick>opening)return false
    record(r,o,row.id,tick,row.posted)
    if(!same(row,r.book.at(-1)))return false
  }
  return n===journal.length&&same(r,{...saved,book:r.book})
}
