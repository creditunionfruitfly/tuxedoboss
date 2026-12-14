// The joke follows the hats. The terms always follow the current order.
const cards={
  open:{
    line:'“The Boss trusts me. He wants that in writing, too.”',
    spin:'“I asked those two to change places. They sent their hats.”',
    bypass:'“A tip from each doorman! If only the band could spend it.”',
    aside:'One tin for $3 and a receipt. You can come back.'
  },
  pip:{
    line:'“Pip’s bringing ours. That boy can outrun his own headline.”',
    spin:'“Pip’s quick, but those hats beat him by a head.”',
    bypass:'“Save that tip for Pip. He’s doing the legwork.”',
    aside:'Pip is en route with our tin. Keep yours.'
  },
  served:{
    line:'“One tin, one receipt. Only the piano takes encores.”',
    spin:'“Those hats can go round again. The tin can’t.”',
    bypass:'“They’ll tip twice. I only pay once.”',
    aside:'One receipt issued. The Paw has its tin.'
  },
  closed:{
    line:'“Even the piano’s got its lid down.”',
    spin:'“Last call was an hour ago. Why are those hats still making the rounds?”',
    bypass:'“They tip their hats good night. I wish they’d take the hint.”',
    aside:'The Paw is closed for this drop. Follow the arrow.'
  }
}

export function alma(status,gag){
  const card=Object.hasOwn(cards,status)?cards[status]:cards.closed
  const line=gag==='spin'||gag==='bypass'?card[gag]:card.line
  const choices=status==='open'
    ?[{id:'give',label:'Hand Alma a tin'},{id:'later',label:'Come back later'}]
    :[{id:'later',label:'Step away'}]
  return {title:'Alma Bell',line,aside:card.aside,choices}
}
