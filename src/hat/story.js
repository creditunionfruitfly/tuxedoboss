import {levels,queueLabel} from './lift.js'
import {journey,locate} from './routes.js'

export function routeCard(s){
  const h=s.high,at=h.floor,buttons=[]
  const add=(id,label)=>buttons.push([id,label])
  const card=(title,line,aside='')=>({title,line,aside,buttons:[...buttons,['back','Walk away']]})
  if(['stairs','escape','lift'].includes(h.panel)){
    const lift=h.panel==='lift',escape=h.panel==='escape'
    for(let i=3;i>=0;i--){
      if(i===at||!lift&&Math.abs(i-at)>1)continue
      const name=escape&&i===0?'Washington':escape&&i===3?'Roof terrace':levels[i]
      add('to'+i,(i>at?'↑ ':'↓ ')+name+' · '+i*14+' m')
    }
    if(lift){
      if(h.lift.line.length<3)add('crate','Send a crate of hats')
      return card('Freight only','“Take a number,” says the sign. Someone has taken the whole roll.',
        (h.lift.ticket||h.ticket==='seal'?queueLabel(h.lift):'One mail cart ahead')+'. Use again to cancel before boarding.')
    }
    return escape?card('Fresh air','A ladder, a lake breeze and forty-two metres of very good reasons to hold on.',
      'The escape stops at the next landing.'):card('Service stairs','The sign says “Staff only.” Blackie checks his pay and decides he qualifies.',
      'Use again on the stairs to turn back.')
  }
  if(h.panel==='parcel'){
    if(!h.box){
      add('carry','Bring it to the lobby')
      add('leave','Leave it with the host')
      return card('The wrong hat','The roof host lifts a silk topper. Under the brim lies a pay envelope. “Mrs. Pike at the bell desk will know whose it is.”',
        'The gallery door is on this side of the roof, toward Washington. Your tins stay in the satchel.')
    }
    return card('The wrong hat',h.box==='carry'?'“Mind the lining. That hat earns more than I do.”':'The hat rack is bare. The host carefully dusts the empty hook.')
  }
  if(h.panel==='desk'){
    if(at===0&&h.box==='carry'){
      add('seal','Hand it over sealed')
      add('lining','Show Pike the lining')
      return card('Mrs. Pike calls down','“Payroll in a hatbox? That explains why the band got a bill for mothballs.” A duplicate rent slip peeks out of the lining.',
        'Your answer changes the closing scene. It costs no tins.')
    }
    if(at===0)return card('Ring for service',h.ticket?afterword(s):'A note from Mrs. Pike reads “Missing one hatbox. Last seen on the west side of the roof. Handsome reward. Very handsome hat.”',
      'Try Gag beside the cart. Stairs on the left, freight in the middle, fire escape on the right.')
    return card(levels[at],[
      '','A ticket reads “One bowler. Two heads. No refunds.”',
      'Sixteen rent slips, sixteen addresses. The same paw signed every one.',
      'Through the terrace doors, the hatbox stand is to the west. The host takes deliveries under the big sign.'
    ][at],'Try Gag beside the cart.')
  }
  if(h.panel==='finch'){
    if(!h.key){add('wake','Ask for a wake-up call');add('privacy','Leave no name')}
    return card('Finch Rooms',h.key==='wake'?'“Your name is down for the first bell. Bring your own pillow.”':
      h.key?'“A stranger? Never seen you in my life.”':'The landlady peers through the grille. “Fellow upstairs is paying for a room by the minute. Says he only needs a second.”',
      'Visitor book · Rooms on State. No lease or charge tonight.')
  }
  if(h.panel==='motor'){
    if(!h.rumor){add('van','Ask about a panel van');add('coupe','Ask about the coupé')}
    return card('Loop Motor Works',h.rumor?'A chalk circle marks your choice on the dealer’s board.':
      'A mechanic calls from the pit. “Two specials coming in. One carries a band. The other barely carries a tune.”',
      'Browse vehicles for prices and trade-in terms. The Boss still owns the sedan.')
  }
  return card('Closed','The counter has closed.')
}

export function routeChoice(s,id){
  const h=s.high
  if(s.mode!=='route'||locate(s)?.id!==h.panel||!routeCard(s).buttons.some(row=>row[0]===id))return false
  if(id!=='back'){
    if(['stairs','lift','escape'].includes(h.panel))journey(s,id)
    else if(h.panel==='parcel')h.box=id
    else if(h.panel==='desk'){
      h.box='returned';h.ticket=id
      s.toast=id==='seal'?'Pike stamps your pass':'Duplicate rent slip found';s.ttl=60
    }else if(h.panel==='finch')h.key=id
    else if(h.panel==='motor')h.rumor=id
    s.sound.push('click')
  }
  h.panel=''
  s.mode='play'
  s.cut=s.frame
  return true
}

export function afterword(s){
  const h=s.high
  if(h.ticket==='lining')return s.ending==='press'?'Pip prints the duplicate slip under the headline. Mrs. Pike buys the whole edition.':
    'Mrs. Pike pins the duplicate rent slip to the front door. By dawn there is a line of tenants.'
  if(h.ticket==='seal')return 'Mrs. Pike punches a lift pass for Blackie. The band finds its missing pay under the brim.'
  if(h.box==='leave')return 'The roof host passes the hat a second time. This time, the wages fall out.'
  if(h.box==='carry')return 'Back at the lobby, the bell keeps ringing. Blackie is still wearing somebody’s payroll.'
  if(h.key==='wake')return 'At six, a bell rings at Finch Rooms. Blackie has yet to go to bed.'
  if(h.key==='privacy')return 'The Finch register has a blank line where Blackie ought to be.'
  if(h.rumor)return 'The mechanic leaves a '+(h.rumor==='van'?'panel van':'coupé')+' advertisement under the sedan’s wiper.'
  return ''
}
