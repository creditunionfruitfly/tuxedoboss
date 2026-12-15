import {riverStart,riverChoice,riverPanel,riverHint,interior,inDistrict,transit} from './river/rooms.js'
import {site} from './river/district.js'
import {readCampaign,saveCampaign} from './print/archive.js'
import {printCard,printChoice,openDesk,startPrint,boardLive,printHint,editorNote,boardRows} from './print/desk.js'
import {inside,busy,roomName} from './print/homes.js'
import {names,order,clubs} from './print/dispatch.js'
import {startStreet,openBook,bookCard,bookChoice,streetHint,jobEnd} from './loop/book.js'
import {waitTicks} from './loop/motion.js'
import {special,floorName,doors,routeStatus,locate} from './hat/routes.js'
import {routeCard,afterword} from './hat/story.js'
import {mark,readMark} from './hat/mark.js'
import {screenTests} from './cast/screen.js'
import {loadStreetcar} from './loop/scene.js'
import {loadCast} from './cast/library.js'
import {storyPanels} from './cast/story.js'
import {service} from './velvet/state.js'
import {alma} from './velvet/dialogue.js'
import {playVelvet} from './velvet/cues.js'
import {openRoad,atRack,recoverRoom,create,HZ,advance,step,use,choose,dispatch,pratfall,action,dist,wrap,clamp,target,streetName,venues,endings} from './sim.js'
import {projector} from './projector.js'
import {drawMap} from './map.js'
import {Pit} from './pit.js'

const $=id=>document.getElementById(id),pit=new Pit()
let s=create(),render,overhead=false,flatOnly=false,clean=matchMedia('(prefers-reduced-motion: reduce)').matches
let started=false,panel='front',clock={},pressed=new Set(),look=0,joy={x:0,y:0},drag=null,stickId=null
const label=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str}
let tests,storyClock={},exposure=0,loading=false
// Exhibition preferences belong to this projection, separate from the take.
try{
  if(sessionStorage.getItem('talkie/muted')==='1'){pit.toggle();label('audio','Sound off')}
  if(sessionStorage.getItem('talkie/clean')==='1')clean=true
}catch{}
function remember(key,value){
  try{sessionStorage.setItem('talkie/'+key,value?'1':'0')}catch{}
}
$('resume').hidden=!readMark()
let saved=''
function frontSave(){
  const archive=readCampaign()
  $('campaign').hidden=!archive.state
  $('damage').hidden=!archive.damage
  label('damage',archive.state?'Damaged save · Last good campaign available':'Damaged save · Try a tab checkpoint')
}
frontSave()
const castReady=Promise.all([loadCast(),loadStreetcar()]).catch(error=>{console.warn('Using overhead view',error);flatOnly=true})
function clear(){
  stickId=null;pressed.clear();joy={x:0,y:0};look=0;drag=null
  $('stick').firstElementChild.style.transform=''
}
function show(id){
  clear();panel=id
  if(id==='pause'&&boardLive(s))s.print.page=''
  if(started)s.mode=id
  const screening=id==='screen'
  const cinema=screening||started&&!overhead&&storyPanels.has(id)
  if(!started)$('scene').hidden=!screening
  document.body.classList.toggle('cinema',cinema)
  storyClock={};exposure=0
  const modal=id!=='front'&&id!=='play'
  document.body.classList.toggle('modal',modal)
  document.body.classList.toggle('playing',started)
  $('front').hidden=started||screening;$('hud').hidden=!started
  $('overlay').hidden=!modal
  $('card').className=id==='edition'?'edition':id==='art'?'cast':screening?'audition':id==='route'||id==='street'||id==='river'?'route':''
  const btn=(doit,title)=>'<button data-do="'+doit+'">'+title+'</button>'
  function card(kicker,title,body,buttons){
    $('card').innerHTML='<div class="slug">'+kicker+'</div><h2>'+title+'</h2><div class="fleur"><i></i>◆<i></i></div>'+body+'<div class="choices">'+buttons+'</div>'
    $('card').scrollTop=0
  }
  const back=btn(started?'pause':'front','Back')
  const go=btn('play',inDistrict(s)||inside(s)?'Back to the room':special(s)?'Back to the floor':s.room?'Back to the club':'Back to the street')
  switch(id){
    case 'guide':
      card('The Loop · Field notes','How to play',
        '<p class="aside">Follow the rotating arrow. The white diamond marks your next stop. You can make the two deliveries in either order. Inside the Paw, move with the arrows or stick. Spin the rack with Gag or walk around it. Use at the bar and exit. A side exit also opens behind each counter or at the lower right of a room. The High Hat lobby is west of the Washington ladder. Use the service stairs, hold ↑ or ↓ or move the stick, release to stop, then Use at a landing. G → River Book marks the new shops. Take either exit. Reach Lower Wacker by stairs, lift or the LaSalle and Wabash ramps. Press Use on the ladder to stop at the next landing. Press G or Streets to mark a destination, get keys or read the dispatch. Take car 28 along Madison. B or Print opens freight, rentals and news. On the live board the clock runs. Pause to save a campaign on this device or a checkpoint in this tab.</p>'+
        '<table><tr><td>W / S · ↑ / ↓</td><td>Forward / back. Hold Shift to run.</td></tr><tr><td>A / D · ← / →</td><td>Turn or steer. Drag to look. Q / R sidestep.</td></tr><tr><td>E · Use</td><td>Deliver, take the sedan, climb or descend.</td></tr><tr><td>Space · Gag</td><td>Spin past a doorman or brake the car.</td></tr><tr><td>L · M · Esc</td><td>Dispatch Pip, toggle map, pause.</td></tr></table>'+
        '<p class="aside">On touchscreens, push up to move and roll left or right to steer. Drag the scene to turn. Map symbols include × for rivals and ≡ for ladders.</p>'+$('source').innerHTML,back);break
    case 'art':
      card('The players','Blackie & The Boss','<img src="art/cast.png" alt="Charcoal studies of Blackie in his courier cap and the broad pinstriped Boss">',(!flatOnly?btn('screen','Screen tests'):'<p>Screen tests require WebGL 2.</p>')+back);break
    case 'screen':tests=screenTests($('card'),render,clean);break
    case 'brief':
      card('Reel I · The last tin','The Boss',
        '<p>“Three tins, kid. One for the Velvet Paw. One for the High Hat. Bring the last to the Blind Canary. And keep your nose out of my books.”</p>'+
        '<p class="aside">Go north on State. Follow ◆ and use E at the door. The sedan is just ahead on your left. Press L to hire Pip for one drop.</p>',btn('play','Take the satchel')+btn('high','Start at High Hat')+btn('district','Street Department')+btn('printStart','Print Room')+btn('riverStart','River Business · Reels II–IV'));break
    case 'river':{
      const {title,line,aside,buttons}=riverPanel(s)
      card('River Business   ◆   Chicago   ◆   1928',title,'<p>'+line+'</p><p class="aside">'+(aside||'')+'</p>',
        buttons.map(([key,name])=>btn('river-'+s.loop.serial+'-'+key,name)).join(''))
      break
    }
    case 'edition':{
      const {title,line,aside,buttons,rows}=printCard(s)
      const sheet=rows?'<table><thead><tr><th>Club</th><th>Tins</th><th>In</th><th>Due</th><th>Trust</th></tr></thead><tbody>'+
        rows.map((row,i)=>'<tr>'+row.map((n,j)=>'<td id="cell-'+i+'-'+j+'">'+n+'</td>').join('')+'</tr>').join('')+
        '</tbody></table><div id="tape"></div>':''
      card('The Daily Star   ◆   Chicago   ◆   1928',title,'<p>'+line+'</p>'+sheet+'<p class="aside">'+aside+'</p>',
        buttons.map(([key,name])=>btn('print-'+s.print.serial+'-'+key,name)).join(''))
      if(rows)updateBoard()
      break
    }
    case 'street':{
      const {title,line,aside,buttons,papers}=bookCard(s)
      const titleSlip=papers?'<div class="deed"><b>Loop Motor Works &nbsp; ◆ &nbsp; 1928</b>'+
        '<div>Registered to Blackie</div>'+papers.map(p=>'<div>No. '+p.id+' &nbsp; '+p.name+' &nbsp; $'+p.paid+'</div>').join('')+'</div>':''
      card('Chicago   /   Street Department',title,'<p>'+line+'</p>'+titleSlip+(aside?'<p class="aside">'+aside+'</p>':''),
        buttons.map(([key,name])=>btn('book-'+s.loop.serial+'-'+key,name)).join(''))
      break
    }
    case 'route':{
      const {title,line,aside,buttons}=routeCard(s)
      card((special(s)?floorName(s):'The High Hat')+' · '+Math.round(s.y)+' m',title,
        '<p>'+line+'</p>'+(aside?'<p class="aside">'+aside+'</p>':''),
        (s.high.panel==='motor'?btn('dealer','Browse vehicles'):'')+buttons.map(([key,name])=>btn('route-'+key,name)).join(''))
      break
    }
    case 'alma':{
      const {title,line,aside,choices}=alma(service(s),s.gag)
      card('The Velvet Paw · Bandleader',title,'<p>'+line+'</p><p class="aside">'+aside+'</p>',
        choices.map(c=>btn(c.id,c.label)).join(''))
      break
    }
    case 'ledger':ledger();break
    case 'pact':
      card('An unexpected enclosure','Pip, the newsboy',
        '<p>“This rent book says he owns every club on the block. Funny thing, Blackie. Yesterday he couldn’t afford a paper.”</p>'+
        '<p class="aside">The copy gives Pip something to print at the Canary.</p>',btn('copy','“Run off a copy, Pip.”')+btn('quiet','“You saw nothing.”'));break
    case 'final':
      card('The Blind Canary','One tin left',
        '<p>The band hasn’t been paid. The Boss holds out his paw. In the back, Pip waits by the telephone.</p>',
        btn('boss','Give it to The Boss')+btn('chorus','Pay the house band')+(s.choice==='copy'&&s.cash>=4?btn('press','Send Pip to press · $4'):''));break
    case 'end':
      card('End of Reel I · '+s.pts+' gags · $'+s.cash,endings[s.ending][0],'<p>'+endings[s.ending][1]+'</p>'+(afterword(s)?'<p class="aside">'+afterword(s)+'</p>':'')+(editorNote(s)?'<p class="aside">'+editorNote(s)+'</p>':'')+(jobEnd(s)?'<p class="aside">'+jobEnd(s)+'</p>':''),
        btn('nextReel','Reel II · The Wrong Hat')+btn('free','Keep running the Loop')+btn('restart','Play another take')+btn('front','Title screen'));break
    case 'pause':
      card('Projection stopped',inDistrict(s)?districtName():inside(s)?roomName(s):special(s)?floorName(s):s.room?'The Velvet Paw':streetName(s),'<p class="aside">'+(flatOnly?'Overhead mode · WebGL 2 unavailable':s.riverStory?'River Business · 24 frames per second':'Reel I · 24 frames per second')+'<br>Instrumental excerpt from Scott Joplin’s The Entertainer (1902).<br>'+ (saved||'Mark this tick to return with the same cargo and cash.')+'</p>',
      go+btn('saveCampaign','Save campaign · device')+(readCampaign().state?btn('loadCampaign',readCampaign().damage?'Recover campaign':'Load campaign'):'')+btn('mark','Save checkpoint')+(readMark()?btn('resume','Load checkpoint'):'')+btn('guide','How to play')+btn('wear',clean?'Enable grain & weave':'Disable grain & weave')+btn('mute',pit.muted?'Turn sound on':'Turn sound off')+btn('confirm','End this run'));break
    case 'confirm':card('The projection booth','End this run?','<p>Returning to the title will end this take. A marked checkpoint stays in this tab.</p>',btn('pause','Stay')+btn('front','Return to title'));break
  }
  if(cinema&&!screening){
    $('scene').hidden=false
    render(s,clean,0)
  }else if(started&&id==='play')paint()
  if(modal)$('card').querySelector('button')?.focus({preventScroll:true})
  if(id==='play')document.activeElement?.blur()
}
function updateBoard(){
  const p=s.print
  boardRows(p).forEach((row,i)=>row.forEach((n,j)=>label('cell-'+i+'-'+j,String(n))))
  const couriers=p.runners.map((a,r)=>{
    const o=order(p,a.ticket)
    const b=$('card').querySelector('[data-do$="-runner-'+r+'"]')
    const text=names[r]+'  /  '+(o?clubs[o.club].name:'Choose a club')
    if(b.textContent!==text)b.textContent=text
    return names[r]+' '+(o?Math.ceil(o.left/24)+'s':'free')
  })
  const work=$('card').querySelector('[data-do$="-work"]')
  if(work)work.hidden=!!s.cash
  label('tape','$'+s.cash+'   ·   '+p.stock+' at press   ·   '+couriers.join('   ·   '))
}
function ledger(){
  const orders=venues.map((v,i)=>'<tr><td>'+v.name+'</td><td>'+v.road+'</td><td>'+(s.free?'Night run':i===2?'Last tin':s.orders[i]?'Served':s.crew?.to===i?'Pip':'Open')+'</td></tr>').join('')
  const row=(!s.free&&!s.crew&&s.stock>=2&&s.act?.kind!=='trade')?s.orders.map((done,i)=>done?'':'<button data-do="hire'+i+'">Pip → '+venues[i].name+' · $1</button>').join(''):''
  $('card').innerHTML='<div class="slug">The delivery ledger</div><h2>'+s.stock+' tins &nbsp; · &nbsp; $'+s.cash+'</h2><table>'+orders+'</table><p class="aside" id="timer">'+
    (s.act?.kind==='trade'?'Alma is writing your receipt.':s.free?'Deliver to the marked club. Collect fresh tins at the print shop.':s.crew?'Pip is en route.':'Pip can carry one tin for $1. Each drop pays $3. The street clock keeps running here.')+
    '</p><div class="choices"><button data-do="play">Back to the '+(special(s)?'floor':s.room?'club':'street')+'</button>'+row+'</div>'
}
async function start(screening=false,fromMark=null){
  if(loading)return
  loading=true
  if(!screening)pit.start()
  await castReady
  loading=false
  if(screening&&panel!=='art')return
  if(!render&&!flatOnly){
    try{render=projector($('scene'))}
    catch(e){console.warn('Using overhead view',e);flatOnly=overhead=true}
  }
  if(screening)return show(flatOnly?'art':'screen')
  started=true;s=fromMark||create();clock={};overhead=flatOnly;saved=''
  show(fromMark?'play':'brief');if(overhead&&!fromMark)paint()
}
function command(id){
  if(id==='saveCampaign'&&panel==='pause'){
    saved=saveCampaign(s);frontSave();show('pause');return
  }
  if(id==='loadCampaign'&&['front','pause'].includes(panel)){
    const archive=readCampaign()
    if(archive.state)return start(false,archive.state)
    frontSave();return
  }
  if(id==='riverStart'&&panel==='brief'||id==='nextReel'&&panel==='end'){
    riverStart(s,id==='riverStart');show('play');return
  }
  if(id.startsWith('river-')&&panel==='river'){
    const [,serial,...bits]=id.split('-')
    riverChoice(s,bits.join('-'),Number(serial));show(s.mode);return
  }
  if(id==='printStart'&&panel==='brief'){startPrint(s);show('play');return}
  if(id==='office'&&panel==='play'){if(!s.high.joke&&!transit(s))openDesk(s);show(s.mode);return}
  if(id.startsWith('print-')&&panel==='edition'){
    const [,serial,...bits]=id.split('-')
    if(printChoice(s,bits.join('-'),Number(serial)))show(s.mode)
    return
  }
  if(['office','book'].includes(id)&&transit(s))return
  if(id==='book'&&busy(s))return
  if(id==='mark'&&panel==='pause'){
    saved=mark(s);$('resume').hidden=false;show('pause');return
  }
  if(id==='resume'&&(panel==='pause'||panel==='front')){
    const checkpoint=readMark()
    if(checkpoint)return start(false,checkpoint)
    return
  }
  if(id==='district'&&panel==='brief'){startStreet(s);show('play');return}
  if(id==='dealer'&&panel==='route'&&s.high.panel==='motor'){
    choose(s,'back');openBook(s,'shop');show(s.mode);return
  }
  if(id==='book'&&panel==='play'){openBook(s);show(s.mode);return}
  if(id.startsWith('book-')&&panel==='street'){
    const [,serial,...bits]=id.split('-')
    bookChoice(s,bits.join('-'),Number(serial),openRoad);show(s.mode);return
  }
  if(id==='high'&&panel==='brief'){
    s.high.first=true;s.x=doors[0].x;s.z=doors[0].z-.95;s.yaw=Math.PI
    // Give the player time to read the entrance cue before the Washington patrol arrives.
    s.rivals[2].x=doors[1].x
    show('play');return
  }
  if(id.startsWith('route-')&&panel==='route'){choose(s,id.slice(6));show(s.mode);return}
  if(id==='play')saved=''
  if(id==='mute'){pit.toggle();remember('muted',pit.muted);label('audio',pit.muted?'Sound off':'Sound on');if(panel==='pause')show('pause');return}
  if(id==='screen')return start(true)
  if(id==='start'||id==='restart')return start()
  if(id==='front'){started=false;$('scene').hidden=$('chart').hidden=true;show('front');return}
  if(id==='wear'){clean=!clean;remember('clean',clean);show('pause');return}
  if(id==='free'){s.free=true;s.stock=0;show('play');return}
  if(id==='hire0'||id==='hire1'){dispatch(s,Number(id.at(-1)));show('play');return}
  if(['give','later','copy','quiet','boss','chorus','press'].includes(id)){choose(s,id);show(s.mode);return}
  if(id==='map'){
    if(!flatOnly)overhead=!overhead
    else{s.toast='Overhead view · WebGL 2 unavailable';s.ttl=64}
    paint();return
  }
  if(id==='use'){
    const room=s.room
    use(s)
    if(s.room!==room){clear();paint()}
    if(s.mode!==panel)show(s.mode)
    return
  }
  if(id==='gag'){pratfall(s);return}
  show(id)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)command(b.dataset.do)})
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.code
  if(k==='Escape'){
    if(panel==='river')command('river-'+s.loop.serial+'-back')
    else if(panel==='edition')command('print-'+s.print.serial+'-back')
    else if(panel==='street')command('book-'+s.loop.serial+'-back')
    else if(panel==='route')command('route-back')
    else if(panel==='screen')show('art')
    else if(panel==='alma')command('later')
    else if(panel==='play'||panel==='pause'||panel==='ledger')show(panel==='play'?'pause':'play')
    else if(panel==='guide'||panel==='art'||panel==='confirm')show(started?'pause':'front')
    return
  }
  if(panel==='front'&&k==='Enter'&&document.activeElement===document.body){e.preventDefault();return start()}
  if(panel==='ledger'&&k==='KeyL'&&!e.repeat){show('play');return}
  if(panel!=='play')return
  e.preventDefault()
  if(e.repeat)return
  const c={KeyB:'office',KeyG:'book',KeyE:'use',KeyL:'ledger',KeyM:'map',Space:'gag',KeyP:'pause'}[k]
  if(c)command(c);else pressed.add(k)
})
addEventListener('keyup',e=>pressed.delete(e.code))
addEventListener('blur',()=>{clear();clock={};if(panel==='play'||panel==='ledger'||boardLive(s))show('pause')})
document.addEventListener('visibilitychange',()=>{clock={};if(document.hidden&&(panel==='play'||panel==='ledger'||boardLive(s)))show('pause')})
for(const id of ['chart','scene']){
  const c=$(id)
  c.onpointerdown=e=>{if(panel==='play'){c.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX}}}
  c.onpointermove=e=>{if(drag?.id===e.pointerId){look+=(e.clientX-drag.x)*.008;drag.x=e.clientX}}
  c.onlostpointercapture=()=>drag=null
}
const stick=$('stick')
function steer(e){
  const r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(.38*r.width),y=(e.clientY-r.top-r.height/2)/(.38*r.height)
  const len=Math.max(1,Math.hypot(x,y))
  joy={x:x/len,y:y/len}
  stick.firstElementChild.style.transform='translate('+joy.x*30+'px,'+joy.y*30+'px)'
}
stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e)}
stick.onpointermove=e=>{if(stickId===e.pointerId&&stick.hasPointerCapture(e.pointerId))steer(e)}
stick.onlostpointercapture=e=>{if(stickId!==e.pointerId)return;stickId=null;joy={x:0,y:0};stick.firstElementChild.style.transform=''}
const held=(...keys)=>Number(keys.some(k=>pressed.has(k)))
function tick(){
  const crew=!!s.crew,stock=s.stock,trade=s.act?.kind==='trade'
  const count=waitTicks(s)
  for(let i=0;i<count&&(!i||s.loop.ride?.phase==='wait');i++)step(s,{forward:clamp(held('KeyW','ArrowUp')-held('KeyS','ArrowDown')-joy.y,-1,1),
    turn:clamp(held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+(Math.abs(joy.x)>.14?joy.x:0),-1,1),
    side:held('KeyR')-held('KeyQ'),run:held('ShiftLeft','ShiftRight')||joy.y<-.91,look})
  look=0
  if(s.mode!==panel)show(s.mode)
  if(panel==='ledger'&&((crew&&!s.crew)||stock!==s.stock||(trade&&!s.act)))ledger()
}
function districtName(){
  return interior(s)?site(s.shopId).name:'Wacker · '+Math.round(s.y*10)/10+' m'
}
function paint(){
  $('chart').hidden=!overhead;$('scene').hidden=overhead
  if(overhead)drawMap($('chart'),s,true)
  else{
    try{render(s,clean)}
    catch(error){
      if(!s.room)throw error
      console.warn('The club set could not be projected',error)
      recoverRoom(s);clear();overhead=flatOnly=true
      return paint()
    }
  }
  document.body.classList.toggle('club',!!s.room)
  document.body.classList.toggle('tower',special(s)||inside(s)||inDistrict(s))
  document.body.classList.toggle('plan',overhead)
  document.body.classList.toggle('motorist',s.driving)
  drawMap($('map'),s);const t=target(s),a=action(s)
  $('dir').style.transform='rotate('+wrap(Math.atan2(t.x-s.x,s.z-t.z)-(s.room?0:s.yaw))+'rad)'
  const vertical=transit(s)||s.high.stairs||s.climb?.i===10||s.high.lift.waiting
  label('goal',t.name)
  label('verb',vertical?t.action:t.action+' · '+Math.round(dist(s,t))+' m')
  label('road',inDistrict(s)?districtName():inside(s)?(s.room==='press'?'State & Washington':'Private rooms'):special(s)?(s.high.stairs?'Service stairs':s.high.lift.waiting?'Freight lift':floorName(s))+' · '+Math.round(s.y)+' m':s.room?'The Velvet Paw':streetName(s)+(s.y>0&&!s.loop.ride?' · '+Math.round(s.y)+' m up':''))
  label('money',s.stock+' tin'+(s.stock===1?'':'s')+'  ·  $'+s.cash)
  $('book').hidden=!!(transit(s)||s.loop.ride||s.climb||s.stun||s.act||busy(s))
  $('office').hidden=$('book').hidden||!!(s.high.stairs||s.high.lift.waiting||s.high.joke)
  label('feedback',s.ttl?s.toast:riverHint(s)||streetHint(s)||printHint(s)||routeStatus(s)||(s.crew?'Pip · '+Math.ceil(s.crew.time/HZ)+'s':''))
  const touch=matchMedia('(pointer: coarse)').matches
  const desk=s.room==='hat'&&locate(s)?.id==='desk'&&!(s.high.hats&(1<<s.high.floor))&&!s.high.joke
  const tip=inDistrict(s)||inside(s)||special(s)?'':atRack(s)?(touch?'Gag':'Space')+' · Spin the rack':
    s.act?.kind==='spin'?(s.act.t<6?'Use to duck out':''):
    s.room&&!s.gag&&!s.act&&s.z>1.8?'Try the rack or pass either side':''
  const useKey=touch?'Use':'E'
  const caption=s.climb?.i===10?'Climbing…'+(s.climb.frames-s.climb.t>42?' · '+useKey+' next stop':''):
    a?(transit(s)||busy(s)||s.climb||s.high.joke||['enter','exit'].includes(s.loop.ride?.phase)||a==='In transit'?'':useKey+' · ')+a+(desk?'  /  '+(touch?'Gag':'Space')+' hats':''):tip
  label('prompt',s.stun?'Getting up…':caption)
  label('keys',s.print?.trip?'Courtesy cab · E  Get out  ·  M  Map  ·  Esc  Save':inDistrict(s)?'Arrows  Walk   ·   E  Use   ·   G  River Book   ·   Esc  Save':inside(s)?'Arrows  Move   ·   E  Use   ·   B  Print   ·   Esc  Save':s.loop.ride?'28   ·   Madison Street     /     E   Bell     /     M   Map':special(s)?'Arrows  Move    ·    E  Use    ·    Esc  Checkpoint':s.room?'Arrows  Move    ·    E  Use    ·    Space  Hat check':s.driving?'W S  Drive     ·     A D  Steer     ·     Space  Brake     ·     E  Exit':'W S  Move    ·    A D  Turn    ·    Shift  Run    ·    E  Use    ·    Space  Gag')
  label('gag',s.driving?'Brake':s.cool?Math.ceil(s.cool/HZ)+'s':'Gag')
}
function frame(now){
  requestAnimationFrame(frame)
  if(panel==='screen'&&!document.hidden)advance(storyClock,now,tests.advance)
  if(!started)return
  if(panel==='play'||panel==='ledger'||boardLive(s)){
    const n=advance(clock,now,tick)
    if(n&&panel==='play')paint()
    if(n&&boardLive(s))updateBoard()
    if(panel==='ledger'&&s.crew)label('timer','Pip arrives in '+Math.ceil(s.crew.time/HZ)+' seconds. The clock is running.')
    pit.cue(s.driving||s.roof!==null||s.pts>0&&s.heat>0)
  }else clock={}
  if(!overhead&&storyPanels.has(panel)&&!document.hidden){
    const n=advance(storyClock,now,()=>exposure++)
    if(n)render(s,clean,exposure)
  }
  while(s.events.length)playVelvet(pit,s.events.shift())
  while(s.sound.length)pit.effect(s.sound.shift())
}
requestAnimationFrame(frame)
addEventListener('resize',()=>{
  if(panel==='screen')tests.draw()
  else if(started&&!overhead&&storyPanels.has(panel))render(s,clean,exposure)
})
