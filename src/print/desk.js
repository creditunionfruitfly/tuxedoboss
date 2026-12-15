import {enterHall} from '../hat/routes.js'
import {shop,clubs,names,newOffice,post,quote,reserve,cancel,settleOrder,takeParcel,receiptCount,inbound,order,onFoot} from './dispatch.js'
import {homes,current,late,price,available,lease,trip,canRide,busy,enterSet,inside} from './homes.js'

const seconds=t=>Math.ceil(t/24)+'s'
export const edition={
  union:['The Tenants’ Press','The clubs bankroll a press in the arcade. Every tenant gets a key. Every new freight contract pays an extra dollar.'],
  extra:['The Second Ledger','Two versions of the same rent roll land on the mayor’s desk. The editor pays Blackie $4 for the scoop.'],
  boss:['A Bought Edition','The landlord buys every copy before breakfast. Blackie gets $2. The tenants start passing the news by telephone.']
}
export const editorNote=s=>s.print?.ending?edition[s.print.ending][1]:''
export function evidence(s){
  return !!(s.print.source==='copy'||s.choice==='copy'||s.high.ticket==='lining'||s.loop.job.end==='paper')
}
export function outcome(s){
  const p=s.print
  if(!evidence(s))return 'boss'
  const stocked=p.clubs.filter(c=>c.on>0).length
  return p.tenants==='organize'&&stocked>=2&&new Set(p.orders.filter(o=>o.phase==='paid').map(o=>o.club)).size>=2?'union':'extra'
}
export function startPrint(s){
  s.print=newOffice(s);enterSet(s,'press');s.mode='play'
}
export function openDesk(s,page='desk'){
  if(s.mode!=='play'||s.loop.ride||s.climb||s.stun||s.act||s.high.stairs||s.high.lift.waiting||busy(s))return
  const p=s.print??=newOffice(s)
  p.page=page;p.serial++
  s.mode='edition';s.travel=0;s.speed=0
}
export const boardLive=s=>s.mode==='edition'&&s.print?.page==='board'
export function printHint(s){
  const p=s.print
  if(!p)return ''
  if(p.trip)return p.trip.wait?'Cab 38 · Waiting for traffic':'Courtesy cab 38 · '+Math.floor(p.trip.d)+' m'
  if(p.work||p.rest)return (p.work?'Type case':'Catnap')+' · '+seconds(p.work||p.rest)
  if(p.parcel)return 'Consignment · '+clubs[order(p,p.parcel).club].name+' · B'
  if(p.lease&&late(p))return 'Rent due · Print Room'
  if(inside(s)||p.runners.some(a=>a.ticket)){
    return p.runners.map((a,i)=>names[i]+' '+(a.ticket?seconds(order(p,a.ticket).left):'free')).join('  ·  ')
  }
  return ''
}
export function boardRows(p){
  return p.clubs.map((c,i)=>[clubs[i].name,c.on+' / 2',inbound(p,i),seconds(c.due-p.age),c.trust])
}
export function printCard(s){
  const p=s.print,h=current(p),buttons=[],page=p.page
  const add=(key,label)=>buttons.push([key,label])
  const card=(title,line,aside='',rows)=>({title,line,aside,rows,buttons:[...buttons,['back',inside(s)?'Back to the room':'Return to play']]})
  if(page==='desk'){
    add('board','Dispatch board')
    add('news',p.ending?'Read the edition':'The editor’s desk')
    add('rent',h?'My apartment':'Apartments')
    if(s.room!=='press'&&canRide(s))add('taxi-office','Visit the Print Room')
    if(!s.cash&&canRide(s))add('work','Set type · earn $1')
    if(p.parcel&&onFoot(s,clubs[order(p,p.parcel).club]))add('hand','Deliver the consignment')
    return card('The Print Room','“Print the truth,” says the foreman. “Unless it takes more than one column.”',
      '$'+s.cash+' cash · '+p.stock+' freight tins · '+receiptCount(p)+' signed slips. '+(s.y<0?'Hail a cab on Upper Wacker.':'Your story tins stay sealed.'))
  }
  if(page==='board'){
    for(const [r,a] of p.runners.entries()){
      const o=order(p,a.ticket)
      add('runner-'+r,names[r]+'  /  '+(o?clubs[o.club].name:'Choose a club'))
    }
    if(p.parcel){
      const c=clubs[order(p,p.parcel).club]
      if(onFoot(s,c))add('hand','Hand over at '+c.name)
      else add('pin','Carry to '+c.name)
    }
    if(!s.cash&&canRide(s))add('work','Set type · earn $1')
    add('log','Signed slips')
    add('desk','Office')
    return card('Dispatch board','Choose a courier. Review the fare before sending a sealed tin.',
      'Live · checked every 5s. “In” counts tins en route. A missed service raises the next offer.',boardRows(p))
  }
  if(page==='log'){
    add('accounts','Cash journal')
    add('board','Dispatch board')
    const list=p.orders.filter(o=>o.phase==='paid').slice(-4).reverse()
    return card('Signed slips',list.map(o=>o.stamp+' · '+clubs[o.club].name+' +$'+o.pay).join(' / ')||'No freight delivered yet.',
      receiptCount(p)+' paid · Latest four shown · $'+s.cash+' in hand')
  }
  if(page==='accounts'){
    add('board','Dispatch board')
    const descriptions={freight:'Freight',refund:'Refund',receipt:'Slip',lease:'Key',motor:'Title',
      proofs:'Proofs',club:'Club',pip:'Pip',night:'Night run',reel:'Final tin',negative:'Negative',
      advance:'Advance',edition:'Edition',typesetting:'Type',river:'River',errand:'Errand'}
    const lines=p.book.slice(-5).reverse().map(e=>descriptions[e.kind]+(e.id?' #'+e.id:'')+
      '  '+(e.cents<0?'−':'+')+'$'+(Math.abs(e.cents)/100).toFixed(2))
    return card('Cash journal',lines.join('  /  ')||'No entries yet.',
      'Opened with $'+p.opening/100+' · Latest five entries · Balance $'+s.cash)
  }
  const [section,a,b]=page.split('-'),r=Number(a),i=Number(b)
  if(section==='runner'){
    const runner=p.runners[r],o=order(p,runner.ticket)
    if(o){
      if(['out','waiting'].includes(o.phase))add('cancel-'+o.id,o.phase==='waiting'?'Cancel and refund $1':'Call back with the tin')
      if(o.phase==='return'&&!p.parcel&&!o.collect&&(s.room==='press'||onFoot(s,shop)))add('take-'+o.id,'Meet the runner at the press')
      add('board','Dispatch board')
      return card(names[r]+' · '+clubs[o.club].name,
        o.phase==='return'?(o.collect?'Wait at the press to take over.':'Returning to the press with one tin.'):
        o.phase==='waiting'?'Packing at the press. Cancel now for a full refund.':'The fee is spent. Call back to recover the tin.',
        seconds(o.left)+' remaining · ticket '+o.id)
    }
    for(const [j,c] of clubs.entries()){
      const q=quote(s,r,j)
      add('quote-'+r+'-'+j,c.name+' · '+(q.reason||seconds(q.ticks)+' / $'+q.pay))
    }
    add('board','Dispatch board')
    return card(names[r]+'’s route','One sealed tin per run. Choose the delivery address.',
      '$'+s.cash+' available · '+p.stock+' at the press · Fatigue adds '+runner.fatigue+'s')
  }
  if(section==='quote'){
    const q=quote(s,r,i),c=clubs[i]
    if(!q.reason)add('send-'+r+'-'+i+'-'+p.next,'Send '+names[r]+' · pay $1')
    add('board','Dispatch board')
    return card(c.name,q.reason||((q.rush?'Rush order. ':'')+'One tin via '+c.door+'. Pay $1 now, collect $'+q.pay+' on arrival.'),
      seconds(q.ticks)+' travel including '+seconds(q.wait)+' lift delay · Service due in '+seconds(p.clubs[i].due-p.age))
  }
  if(page==='news'){
    if(p.ending){
      add('desk','Office')
      return card(...edition[p.ending],p.proof.slips+' slips at press time · '+p.proof.stocked+' clubs supplied')
    }
    if(!p.source){
      add('copy','Keep a carbon copy')
      add('quiet','Sell the negative · $2')
      return card('One set of figures','“Two rent bills for every flat,” says the editor. “Our landlord will pay to have one mislaid.”',
        'Keep evidence for an exposé, or take cash. A copy from Pip or the High Hat lining also counts.')
    }
    if(!p.tenants){
      if(!receiptCount(p)){
        add('board','Send a courier')
        return card('No ink on the books','“Give me one signed freight slip,” says the tenants’ secretary. “Then we can talk.”',
          'The editor has put your name down for Finch Rooms on State.')
      }
      add('organize','Give tenants a share')
      add('advance','Take the landlord’s $2')
      return card('The kitchen meeting','“The press keeps the deposit,” says the landlady. “Who gets the keys when the lease is up?”',
        'Sharing saves $1 a term at Arcade Flats and opens a cooperative edition. Taking the advance closes that route.')
    }
    add('publish','Run this edition')
    add('board','Hold for more deliveries')
    return card('Last call for copy','Tonight’s headline · '+edition[outcome(s)][0],
      (evidence(s)?'Evidence on file. ':'No surviving copy. ')+(p.tenants==='organize'?'Tenants have shares. ':'Landlord paid. ')+
      'A tenants’ press needs evidence, shares, slips from two different clubs and two stocked clubs. Printing settles the dispute.')
  }
  if(page==='rent'){
    if(h){
      if(canRide(s)&&!late(p))add(s.room==='home'?'taxi-stop':'taxi-home',s.room==='home'?'Courtesy cab → '+h.ride:'Ride home')
      if(s.room==='home'&&!late(p))add('rest','Rest · 5 seconds')
      if(s.room==='home'&&h.id==='finch')add('lobby','Visit Finch lobby')
      if(s.cash>=price(p,h))add('renew-'+h.id+'-'+p.leases.length,'Renew · $'+price(p,h))
      if(s.room!=='home'){
        add('list','Move to a new address')
        add('leave-'+h.id+'-'+p.leases.length,'Surrender the lease')
      }
      if(s.cash<price(p,h)&&canRide(s))add('work','Set type · earn $1')
      return card(h.name,h.street+' · Key '+p.lease.key+' · '+(late(p)?'Rent overdue':seconds(p.lease.until-p.age)+' left'),
        '$'+s.cash+' in hand · $'+price(p,h)+' to renew. '+(late(p)?'Renew to restore travel or exit to surrender. No interest or repossession.':
          s.y<0?'Hail a cab on Upper Wacker.':'Two minutes per term. Exit the room before moving. Rest clears heat and courier fatigue.'))
    }
  }
  if(page==='rent'||page==='list'){
    for(const [j,v] of homes.entries())if(v!==h)add('offer-'+j,v.name+' · '+v.street+' · '+(available(s,v)?'$'+price(p,v):'Locked'))
    add('desk','Office')
    return card('Rooms to let','“Rent in advance. No dogs. No questions about the dogs.”',
      '$'+s.cash+' in hand · Each lease includes a different cab connection. Renewal is manual.')
  }
  if(section==='offer'){
    const v=homes[r],rent=price(p,v)
    if(available(s,v)&&s.cash>=rent&&s.room!=='home')add('sign-'+v.id+'-'+p.leases.length,(h?'Move in':'Sign lease')+' · $'+rent)
    add('list','All addresses')
    return card(v.name,available(s,v)?v.street+' · $'+rent+' for two minutes. Courtesy trip to '+v.ride+'.':v.need,
      '$'+s.cash+' available. '+(h?'Moving replaces your key without a refund.':'No automatic charges.'))
  }
  return card('Closed','Return to the office.')
}
export function printChoice(s,id,serial){
  const p=s.print
  if(s.mode!=='edition'||serial!==p.serial||!printCard(s).buttons.some(b=>b[0]===id))return false
  const [verb,a,b,c]=id.split('-')
  let next='',ok=true
  if(verb==='send'){ok=reserve(s,+a,+b,+c);next='board'}
  else if(verb==='cancel'){ok=cancel(s,+a);next='board'}
  else if(verb==='take'){ok=takeParcel(s,+a)}
  else if(verb==='hand')ok=settleOrder(s,p.parcel)
  else if(verb==='pin')p.route=true
  else if(['copy','quiet'].includes(id)){
    p.source=id;if(id==='quiet')post(s,2,'negative')
    next='desk'
  }else if(['organize','advance'].includes(id)){
    p.tenants=id;if(id==='advance')post(s,2,'advance')
    next='news'
  }else if(id==='publish'){
    p.ending=outcome(s)
    p.proof={slips:receiptCount(p),stocked:p.clubs.filter(c=>c.on).length,evidence:evidence(s)}
    if(p.ending!=='union')post(s,p.ending==='extra'?4:2,'edition')
    next='news'
  }else if(['sign','renew','leave'].includes(verb)){
    ok=lease(s,a,verb,+b);next='rent'
  }else if(verb==='taxi')ok=trip(s,a)
  else if(id==='lobby')enterHall(s,0,undefined,'finch')
  else if(verb==='rest')p.rest=120
  else if(verb==='work')p.work=120
  else if(id!=='back')next=id
  if(!ok)return false
  p.page=next;p.serial++
  if(!next){s.mode='play';s.cut=s.frame}
  s.sound.push('click')
  return true
}
