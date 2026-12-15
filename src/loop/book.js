import {openRiver} from '../river/rooms.js'
import {post} from '../print/dispatch.js'
import {stops,leads,places,placeById,spot} from './grid.js'
import {trafficState,lineState,board,rideName} from './motion.js'
import {fleet,newGarage,settle,cost,credit} from './motor.js'

export function streetState(){
  return {tram:lineState(),traffic:trafficState(),ride:null,garage:newGarage(),job:{deal:'',end:''},
    visited:0,leads:0,pin:'',page:'',serial:0}
}
export function startStreet(s){
  Object.assign(s,{x:stops[0].x,z:stops[0].z,yaw:Math.PI})
  s.loop.pin='m0'
}
export function openBook(s,page='book'){
  if(s.print?.trip||s.loop.ride||s.climb||s.stun||s.mode!=='play')return
  s.loop.page=page
  s.loop.serial++
  s.mode='street'
  s.travel=0
}
export function guide(s){
  const l=s.loop
  if(l.ride)return {...stops[l.ride.to],action:'Madison • 28'}
  if(s.room||s.roof!==null||s.climb)return
  if(l.pin==='car'&&!s.driving)return {...s.car,name:fleet[l.garage.selected].name,action:'Keys'}
  const p=placeById(l.pin)
  if(p)return {...p,action:p.center?'Madison • 28':'Street book'}
}
export function streetHint(s){
  if(s.loop.ride)return rideName(s.loop)
  if(s.driving)return fleet[s.loop.garage.selected].name
  if(s.loop.job.deal&&!s.loop.job.end&&!s.room&&s.roof===null)return 'Dispatch · Bring the proofs to Franklin'
  return ''
}
export function spotAction(s){
  const p=spot(s)
  if(p?.center)return 'Madison · '+p.name
  return p?.name
}
export function jobEnd(s){
  const {end,deal}=s.loop.job
  if(!end)return ''
  const line=end==='paper'?'The night edition outs the landlord. The Clarion strikes a month off every bill.':
    'The tenants buy the plates. Arcade Flats turns the cellar into a union hall.'
  return line+(deal==='favor'?' The mechanic keeps a spare key.':' The press pays in full.')
}
function stopCard(s,p,add,card){
  const l=s.loop,c=l.tram,i=stops.indexOf(p)
  if(!l.job.deal&&i===0)add('job','Take the proofs')
  if(l.job.deal&&!l.job.end&&i===3)add('resolve','Deliver the proofs')
  stops.forEach((stop,j)=>{
    if(i===j)return
    const ready=!c.n&&c.at===i&&c.dir===Math.sign(j-i)
    add('ride-'+j,(ready?'Board':'Wait & ride')+' → '+stop.name)
  })
  const here=!c.n&&c.at===i
  return card('Madison at '+p.name,here?'“All aboard. Mind the step, and mind whose shoes you step on.”':
    'The next car will pick you up here. The clock runs faster while you wait.',
    'Car 28 · '+(c.n?'bound for '+stops[c.at+c.dir].name:'standing at '+stops[c.at].name)+
    ' · Press pass rides free. Use on board to ring for an earlier stop.')
}
export function bookCard(s){
  const l=s.loop,g=l.garage,p=spot(s),choices=[]
  const add=(key,label)=>choices.push([key,label])
  const card=(title,line,aside='')=>({title,line,aside,buttons:[...choices,['back','Close book']]})
  const page=l.page
  if(page==='place'&&p){
    if(p.center)return stopCard(s,p,add,card)
    const n=leads.indexOf(p)
    if(n>=0){
      if(!(l.leads&(1<<n)))add('note','Keep the address')
      return card(p.name,n?'“Two rooms over the arcade. The pianola’s downstairs, but the wrong notes come up here.”':
        '“One room on Franklin. Two windows, if you count the one in the door.”',
        'Lodging notice · '+p.street+' · '+(l.leads&(1<<n)?'Address saved.':'No lease or charge tonight.'))
    }
    add('map','Choose another address')
    return card(p.name,{
      exchange:'The market closes at four. The fellow selling yesterday’s prices stays open all night.',
      quincy:'A porter at the elevated counts three suitcases, four passengers and five excuses.',
      depot:'“All night printing. Extra charge for anything that happens tomorrow.”'
    }[p.id],'Route stamp collected · '+p.name)
  }
  if(page==='job'&&p===stops[0]&&!l.job.deal){
    add('fee','Ask for $12 cash')
    add('favor','Take $8 and a dealer discount')
    return card('The late edition','“Take these proofs to Franklin,” says Pip. “The tenants paid their rent twice. I want the second half back.”',
      'Cash pays more tonight. A favor saves $2 on every new title once you deliver. Walk, drive or take car 28.')
  }
  if(page==='resolve'&&p===stops[3]&&l.job.deal&&!l.job.end){
    add('paper','Run the extra edition')
    add('union','Give the plates to the tenants')
    return card('Stop the presses','The night editor holds up a plate. “Expose the landlord in print, or let the tenants bargain with the proof?”',
      'Both choices pay your agreed fee. Each opens a different lodging lead and changes the final scene.')
  }
  if(page==='book'){
    add('map','Street directory')
    add('river','River Book · Reels II–IV')
    if(!s.driving&&s.roof===null)add('keys','Keys & titles')
    add('case','Read the dispatch')
    if(l.pin)add('pin-none',s.riverStory?'Follow river story':'Follow Reel I')
    return card('Street book','“The city’s an open book,” says Pip. “If you can afford the cover.”',
      Object.keys(g.titles).length+' personal titles · $'+s.cash+' · '+(l.leads&1?'Clarion on file. ':'')+(l.leads&2?'Arcade on file.':''))
  }
  if(page==='case'){
    if(!l.job.end)add(l.job.deal?'pin-m3':'pin-m0',l.job.deal?'Mark Franklin':'Mark State on Madison')
    else add(l.job.end==='paper'?'pin-hotel':'pin-flats','Mark the lodging lead')
    return card('The late edition',l.job.end?jobEnd(s):l.job.deal?'The proofs are in the satchel. Give them to the editor at the Franklin stop.':
      'Meet Pip at the State stop on Madison. A second set of rent receipts has turned up at the printers.',
      l.job.deal==='favor'?'Terms · $8 and a $2 title discount':l.job.deal?'Terms · $12 on delivery':'An optional street job. The final tin stays reserved.')
  }
  if(page==='map'){
    add('line','28 · Madison line')
    add('addresses','Loop addresses')
    add('rooms','Room notices')
    add('pin-none',s.riverStory?'Follow river story':'Follow Reel I')
    return card('Street directory','Mark a destination for the compass. Use the overhead map to see the streets.','The active delivery stays in the ledger.')
  }
  if(['line','addresses','rooms'].includes(page)){
    for(const a of places){
      const group=a.center?'line':leads.includes(a)||a.id==='finch'?'rooms':'addresses'
      if(group===page)add('pin-'+a.id,a.name+(a.center?' • Madison':a.street?' • '+a.street:''))
    }
    return card(page==='line'?'Madison stops':page==='rooms'?'Room notices':'Loop addresses','Choose a mark for your compass.')
  }
  if(page==='keys'){
    add('shop','Order or trade')
    add('select','Choose a vehicle')
    add('recall-'+g.selected+'-'+g.seq,'Recall to curb')
    if(g.selected!=='boss')add('sell-'+g.selected+'-'+g.seq,'Sell selected · +$'+credit(g,g.selected))
    const page=card('Keys & titles','Selected · '+fleet[g.selected].name,
      '$'+s.cash+' available · '+(g.selected==='boss'?'The Boss retains his sedan.':'Order by telephone. Step outside to drive.'))
    const titles=Object.keys(g.titles)
    if(titles.length)page.papers=titles.map(k=>({...g.titles[k],name:fleet[k].name}))
    return page
  }
  if(page==='select'){
    for(const k of ['boss',...Object.keys(g.titles)])add('select-'+k+'-'+g.seq,(g.selected===k?'◆ ':'')+fleet[k].name)
    return card('Key rack','Select a title to mark its last parking spot. Recall it from Keys & titles.')
  }
  if(page==='shop'){
    for(const k of ['coupe','van','racer']){
      if(!g.titles[k])add('quote-'+k,fleet[k].name+' · $'+cost(s,k))
    }
    add('keys','My titles')
    return card('Loop Motor Works',s.high.rumor&&!g.titles[s.high.rumor]?
      '“Kept that '+fleet[s.high.rumor].name+' for you. Sign here and it’s yours.”':'“Everything runs. Even the previous owner.”',
      '$'+s.cash+' available · '+(l.job.deal==='favor'&&l.job.end?'Pip’s discount included.':'Take the dispatch at State & Madison for cash.'))
  }
  if(page.startsWith('quote-')){
    const k=page.slice(6),price=cost(s,k),allowance=credit(g,g.selected),delta=price-allowance
    add('buy-'+k+'-'+g.seq,'Buy for $'+price)
    if(g.selected!=='boss')add('trade-'+k+'-'+g.seq,'Trade selected · '+(delta<0?'receive $'+(-delta):'pay $'+delta))
    add('shop','Other stock')
    return card(fleet[k].name,{van:'Low gearing and room for an entire rhythm section.',coupe:'A tight turning circle for narrow streets.',racer:'The fastest thing on the lakefront until the bill arrives.'}[k],
      '$'+s.cash+' available · '+(g.selected==='boss'?'The loan car cannot be sold.':'Selected title worth $'+allowance+'.'))
  }
  return card('Closed','The office has closed for the night.')
}
export function bookChoice(s,id,serial,road){
  const l=s.loop,p=spot(s)
  if(s.mode!=='street'||serial!==l.serial||!bookCard(s).buttons.some(b=>b[0]===id))return false
  const [verb,key,seq]=id.split('-')
  l.serial++
  if(id==='river'){l.page='';openRiver(s);return true}
  if(verb==='ride')board(s,stops.indexOf(p),Number(key))
  else if(verb==='pin')l.pin=key==='none'?'':key
  else if(['fee','favor'].includes(id)){
    l.job.deal=id;l.pin='m3'
    s.toast='Proofs packed · Franklin';s.ttl=40
  }else if(['paper','union'].includes(id)){
    const pay=l.job.deal==='fee'?12:8
    post(s,pay,'proofs');l.job.end=id;l.pin=''
    l.leads|=id==='paper'?1:2
    s.toast=(id==='paper'?'Extra edition':'Tenants united')+' · +$'+pay;s.ttl=72
  }else if(id==='note'){
    l.leads|=1<<leads.indexOf(p);l.pin='';s.toast='Address saved';s.ttl=34
  }else if(seq!==undefined){
    if(!settle(s,verb,key,Number(seq),road)){
      s.toast=verb==='recall'?'No clear curb · Try another street':'No deal · Check cash and curb space'
      s.ttl=60
    }
  }else if(id!=='back'){l.page=id;return true}
  s.mode='play';s.cut=s.frame;l.page='';s.sound.push('click')
  return true
}
