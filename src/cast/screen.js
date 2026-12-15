import {inventory} from './library.js'

// Local screening room. Seeks the same cached glTF takes as the live picture,
// with no simulation, audio, wardrobe generation or independent playback clock.
export function screenTests(card,project,paused){
  const state={mode:'screen',angle:0,portrait:false,detail:0}
  const by=id=>card.querySelector('#'+id)
  card.innerHTML=`
    <div class="slug">The players · Reel I</div><h2>Screen tests</h2>
    <div class="fleur"><i></i>◆<i></i></div>
    <div class="takes">
      <label>Player<select id="player"></select></label>
      <label>Action<select id="action"></select></label>
      <label>Camera<select id="lens"><option>Full figure</option><option>Portrait</option></select></label>
      <label>Detail<select id="level"><option>Close</option><option>Room</option><option>Street</option></select></label>
    </div>
    <label>Turntable<input id="angle" type="range" min="-180" max="180" value="0"></label>
    <label><span id="counter"></span><input id="tick" type="range" min="0" value="0"></label>
    <div class="choices"><button id="run"></button><button data-do="art">Back to the cast</button></div>`
  const entries=inventory()
  const actor=by('player'),action=by('action'),seek=by('tick')
  let t=0,n
  const label=name=>name.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ')
  for(const name of entries.keys())actor.add(new Option(label(name),name))
  actor.value='blackie'
  function draw(){
    seek.value=t
    by('counter').textContent='Tick '+t+' / '+n+' · 24 fps'
    by('run').textContent=paused?'Play action':'Pause action'
    project(state,true,t)
  }
  action.onchange=()=>{
    state.take=action.value
    n=entries.get(state.actor).get(state.take)
    seek.max=n
    t=0
    draw()
  }
  actor.onchange=()=>{
    state.actor=actor.value
    action.replaceChildren()
    for(const name of entries.get(state.actor).keys())action.add(new Option(name.replace(/([a-z])([A-Z])/g,'$1 $2'),name))
    action.value='Idle'
    action.onchange()
  }
  by('angle').oninput=e=>{state.angle=+e.target.value*Math.PI/180;draw()}
  by('level').onchange=e=>{state.detail=e.target.selectedIndex;draw()}
  by('lens').onchange=e=>{state.portrait=!!e.target.selectedIndex;draw()}
  by('run').onclick=()=>{paused=!paused;draw()}
  seek.oninput=()=>{paused=true;t=+seek.value;draw()}
  actor.onchange()
  return {draw,advance(){if(!paused){t=(t+1)%n;draw()}}}
}
