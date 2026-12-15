// The two shifts share their tickets. Following the handover changes the clerk
// and the business on screen, without stranding a player at an empty counter.
export function storySchedule(s,id){
  const r=s.riverStory,relief=Math.floor(s.frame/720)%2
  const post=(actor,name,shift='On duty')=>({actor,name,shift})
  const below=r?.bundle&&!r.proof
  switch(id){
    case 'pike':return post('roof-host','Mrs. Pike','Ticket window')
    case 'wharf':return relief?post('porter-east','Nell','Relieving Ned'):post('porter-west','Ned','Pier watch')
    case 'payroll':return relief?post('keys','Miss Watts','Counting the night pay'):post('bass','Mr. Quill','Counting the day pay')
    case 'pip':return below?post('brass','Parade marshal','Mind the rope'):post('pip','Pip','Selling the Star')
    case 'pressman':return below?post('pip','Pip','Reading proof'):post('keys','Linotype Joe','Setting the Star')
    case 'lot':return r?.lot?post('brass','The cornet player','Holding the fort'):post('alma','Alma Bell','Taking the air')
    case 'theatre':return !r?.lot?post('porter-west','Watchman'):
      r.key==='boss'?post('the-boss','The Boss','Lessor'):post('alma','Alma Bell',r.key==='fold'?'Packing up':'Calling the show')
    case 'beds':return relief?post('porter-west','Mr. Finch','Night bell'):post('porter-east','Mrs. Finch','Housekeeper')
  }
}
const card=(title,line,aside='')=>({title,line,aside})
const legacy={
  boss:'The Boss sent his private lift pass. Alma wants a dollar in advance.',
  chorus:'Alma left the stage door open for you. The Boss wants his dollar back.',
  press:'The cooperative has your share. A rival is buying up the newsprint.'
}
const printResult={
  front:['Sixteen landlords, one hat','They sell out before the parade gets round the corner. One fellow buys sixteen copies and tries to evict himself.'],
  inside:['Names withheld','The tenants recognize their own windows in the photograph. Nobody else can tell which bell to ring.'],
  late:['Late edition','Pip fits the story between the tides and the want ads. The landlord puts in for the position.']
}
const lodging={
  wash:'The sheets come back with a crease down the middle. So does Blackie.',
  rooms:'Six feather beds. The drummer takes the one with the best bounce.',
  voucher:'The tenants pay the bill with a clipping from the inside page.',
  tenant:'One key vouches for six guests. Your lease stays in your pocket.'
}
const settlement={
  coop:['A house divided six ways','The company takes a vote on who gets the key. They hang it on a string. Six paws go up. So does the curtain.'],
  boss:['A long lease','The Boss signs the lease. His signature runs off the paper, down the aisle and into the best seat in the house.'],
  fold:['A room for everyone','No opening tonight. The sleepers snore in six different keys. Alma taps the bedpost and brings them in together.']
}
const encore={
  coop:'The members put a chair in the box office for every shareholder. Ticket buyers now have to come in single file.',
  boss:'The Boss puts Blackie on the night watch. “Watch closely. The seats have been going for a song.”',
  fold:'Rain takes the paint off the scenery. Underneath, six fine dining tables are waiting to be sold.'
}
const road={stairs:'service stairs',lift:'freight car',ramp:'ramp'}

export function intertitle(s,id,fare){
  const r=s.riverStory,{name,shift}=storySchedule(s,id)
  const seconds=due=>Math.ceil((due-s.frame)/24)+'s'
  const terms=r.origin==='boss'?'The Boss’s private pass still rides free.':
    fare?'Freight lift $1 a ride. Stairs free.':'Your pass rides free.'
  if(id==='pike'){
    if(!r.hat)return card('II · The Wrong Hat',
      '“Which one of you is wearing my husband’s hat?” Mrs. Pike opens a hatbox. Six pay envelopes. Across the river, another courier waves ticket 16.',
      [legacy[r.origin],s.high?.ticket?'“A fresh payroll, Blackie. I remember the last one.”':'','Take ticket 16 across State Bridge to Kinzie Wharf.'].filter(Boolean).join(' '))
    if(!r.duplicate)return card('Pike counts the hats','“One more makes a dozen. Where do they keep the heads?”','Cross State Bridge. Meet the other courier inside Kinzie Wharf.')
    if(!r.wages)return card('The pay bell','“The hat can wait. The Peoria players are sitting on their suitcases.”','Pay Window on Lower Wacker. Take the stairs or freight car.')
    if(r.wages==='float'&&!r.paidBack)return card('Pike puts down the punch','“Three dollars missing. Funny, it makes a hole exactly the size of a lift pass.”',terms+' Repay at the Pay Window.')
    return card(r.wages==='late'?'Lost and found':'Pike punches your ticket',
      r.wages==='late'?'“The clerk’s gone home. There’s work here sorting left gloves from right.”':
        'Pike punches the ticket, the counter and a passing sleeve. “That one’s good for two.”',
      terms+(r.punch?' Pike’s extra dollar is in the book.':''))
  }
  if(id==='wharf'){
    if(!r.hat)return card('Waiting at the wharf',name+' is holding ticket 16 up to the light. “I’ll trade you this for the hat that goes with it.”','Ask Mrs. Pike on Upper Wacker.')
    if(!r.duplicate)return card('Two hats for one head',
      name+' bows. The two brims lock. Inside the lining, two rent bills for the same six rooms on Kinzie.',
      shift+' · Exchange hats to hold the pay window. Keep the receipt to save Pip time. Base allowance for each run is 150s.')
    return card(name+' · '+shift,r.duplicate==='swap'?'The other courier wears a hat two sizes too large. A paw comes out from under it to wave.':
      '“I like the fit. It’s two dollars lighter without that rent bill.”',r.wages?'The envelope is accounted for.':'Cross back to Wacker and go down to the Pay Window.')
  }
  if(id==='payroll'){
    if(!r.duplicate)return card(name+' · '+shift,'“Six envelopes. Six hats. I’ll start counting when somebody tells me which is which.”','Pike’s tickets are checked at Kinzie Wharf.')
    if(!r.wages){
      if(s.frame>=r.payDue)return card('After the bell',name+' slides a night box under the grille. “Money through the slot, please. Hats round the back.”',
        (r.origin==='boss'?terms:'Late returns put the freight lift on $1 cash terms. Stairs free.')+' Pike has a dollar’s work upstairs.')
      return card(name+' · '+shift,'“All six envelopes for a pass. Or borrow three dollars out of the last one to cover a delivery.”',
        seconds(r.payDue)+' left. '+(r.origin==='boss'?terms:'Borrow and the lift costs $1 per trip until repaid.')+' Next, see Pip on Upper Wacker.')
    }
    if(r.wages==='float'&&!r.paidBack)return card('An envelope on account',name+' holds the envelope up to one eye. “I can see three silver dollars’ worth of daylight.”',
      terms+' Send a courier in Print. A signed slip on a new delivery cuts your repayment to $2.')
    return card('Paid in full',r.wages==='late'?'“Handsome of you to bring it. The day clerk’s been asleep on the adding machine. Look at all the nines.”':
      'Six paws come through the grille. A seventh starts through and thinks better of it.',terms+(r.punch?'':' Call at Pike’s window for extra work.'))
  }
  if(id==='pip'){
    if(!r.wages)return card('Pip at the rope','“Come back when you know who drew those wages. There’s a morning edition in it.”','The parade forms on Upper Wacker.')
    if(!r.bundle)return card('III · Two Floors Down',
      '“A parade! The street’s shut. Take this down to the Rotary Press. I’ll race you there. Bring me the proof back up here.”',
      (r.duplicate==='lining'?'180s with the duplicate. ':'150s round trip. ')+(r.origin==='press'?'The paper rival wants $1 for plates. ':'')+
      'Front page pays $3. Match the uphill route for $1 extra. '+terms)
    if(!r.proof)return card('Mind the rope','“Pip? He went down so fast his shadow’s still here.”','Go downstairs east of the parade. Walk west along Lower Wacker to the Rotary Press.')
    if(!r.up)return card('Where’s the proof?','“I’ve got a hole the shape of a front page.”','Bring the proof up the stairs, freight lift or ramp.')
    if(!r.edition){
      if(s.frame>=r.paperDue)return card('The big type is put away','“I saved you a space,” says Pip. He turns the sheet sideways. “There. A little wider.”','The small page still pays $1. The company is waiting across the river.')
      return card('Hot off the '+road[r.up],
        '“Those Peoria players paid twice for rooms on Kinzie.” Pip starts setting names. “How much do we tell the landlord?”',
        seconds(r.paperDue)+' left. Front page cuts the room bill. Inside page earns a tenants’ voucher at the Rotary Press.')
    }
    return card(...printResult[r.edition],r.dividend?'The press has settled your share.':'Go back to the Rotary Press for your share.')
  }
  if(id==='pressman'){
    if(r.edition)return card(...printResult[r.edition],r.dividend?'Your share has been entered.':'The foreman saved something for the messenger.')
    if(!r.bundle)return card('Linotype Joe','“We set yesterday’s news ahead of time. Beats staying up all night.”','Call on Pip at the Parade Stand upstairs.')
    if(!r.down)return card('Where’s the copy?','Joe holds out a ruler. “This whole column’s missing.”','Bring the copy down the service stairs, freight lift or ramp.')
    if(!r.proof)return card('Pip beats the lift',
      'Pip pulls a proof. Blackie pulls the other end. Out comes a handbill twice as tall as either of them.',
      'Leave by the loading door. Go east underneath the parade, then up to Pip. '+(s.frame>=r.paperDue?'The late page is open.':
      (r.bundle==='light'?'Use the stairs':'Use the freight car')+' for the bonus. '+seconds(r.paperDue)+' left.'))
    return card('Ink on the paws','“Pip’s gone back to his stand. You can follow his footprints.”','Go east downstairs and take the proof up to the Parade Stand.')
  }
  if(id==='lot'){
    if(!r.edition)return card('A promise on paper','Alma studies a slip. “Warm rooms. Running water. The water’s running right across the sidewalk.”','Pip is following up the address.')
    if(!r.lot)return card('IV · A Room for Everyone',
      '“I promised six players from Peoria a warm house,” says Alma. A sign stands in an empty lot. The drummer knocks on it. Someone knocks back.',
      (r.edition==='front'?'Pip’s headline brought in donations. ':'')+'Look for the landlord’s address on the back.')
    return card('The vacant lot','The cornet player sticks his head out from behind the sign. “Who’s there?”','Try the shuttered Moonlight Theatre, west on Kinzie.')
  }
  if(id==='theatre'){
    if(!r.lot)return card('The shutters are up','“No bookings till somebody finds the key. Last I heard it went out on tour.”','Look for Alma at the vacant lot on Kinzie.')
    if(!r.key)return card('Who keeps the key?',
      'Alma finds the key nailed to the back of the sign. “We can buy shares together. Or the Boss can lease us the place and keep the key.”',
      [legacy[r.origin],'The lease adds $2 of debt. Even if the show folds, all six need beds.'].filter(Boolean).join(' '))
    if(!r.beds)return card('Six suitcases',r.key==='fold'?'“The show’s off,” says Alma. “The rain’s still on.”':'“Before the curtain goes up, find somewhere to put all those feet.”',
      'Calico House is on Illinois. Take the rear door or go around the block.')
    if(!r.curtain)return card(...settlement[r.key],lodging[r.beds]+' Come back to the Moonlight for the accounts.')
    return card('After the curtain',encore[r.key],(r.encore?'Your pay is in the book. ':'')+(r.debt?'The Boss is owed $'+r.debt+'.':'The Boss has no claim on your pay.'))
  }
  if(!r.key)return card(name+' · '+shift,'“Six guests? Tell the theatre we have five beds and an exceptionally comfortable piano.”','Speak to the company at the Moonlight.')
  if(!r.beds)return card('Calico House',name+' rings for a porter. Six noses appear. “That’s the company,” says Blackie. “You can count them again in the morning.”',
    (r.edition==='front'?'The headline earns a discount. ':'')+'A current apartment key will do. Laundry work covers all six beds.')
  return card('Quiet, please',lodging[r.beds],r.curtain?'Paid in full.':'The company is settled. Return to the Moonlight for the curtain.')
}
