// Original non-musical Foley. Shape the project's white noise through the
// existing mono 115–3950 Hz pit, leaving the piano and its clock alone.
// Each tap is [delay (s), centre (Hz), decay (s), peak, Q].
const latch=[[0,540,.105,.66,2],[.073,1450,.07,.42,1]]
const cues={
  enter:latch,exit:latch,
  approach:[[0,470,.075,.52,2]],               // shoe on parquet
  spin:[[0,1720,.33,.33,.65],[.13,930,.24,.29,1]],
  contact:[[0,380,.17,.92,2],[.054,790,.111,.62,2]], // two felt brims
  bypass:[[0,1360,.11,.25,.7],[.22,1770,.11,.25,.7]],
  trade:[[.21,720,.14,.68,6],[.22,2160,.09,.46,8]], // tin on bar
  receipt:[[0,2700,.22,.52,.6],[.109,3200,.135,.44,1],[.168,890,.065,.63,3]]
}
// Settle and recover are silent. A drained event is never queued on resume.
const voices=new WeakMap()
export function playVelvet(pit,event){
  const a=pit.ctx
  if(!a||a.state!=='running'||pit.muted||!Object.hasOwn(cues,event.type))return 0
  let count=0
  for(const [delay,hz,length,gain,q] of cues[event.type]){
    if(voices.get(a)>=8)break
    const source=a.createBufferSource(),filter=a.createBiquadFilter(),amp=a.createGain()
    const t=a.currentTime+delay
    filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q
    source.buffer=pit.noise
    amp.gain.setValueAtTime(gain,t)
    amp.gain.exponentialRampToValueAtTime(.0001,t+length)
    source.connect(filter);filter.connect(amp);amp.connect(pit.bus)
    voices.set(a,(voices.get(a)||0)+1)
    source.onended=()=>voices.set(a,voices.get(a)-1)
    source.start(t);source.stop(t+length)
    count++
  }
  return count
}
