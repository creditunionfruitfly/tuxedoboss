// Scott Joplin, The Entertainer (John Stark, 1902).
// Shortened first strain in C, piano reduction with optional octave doublings.
// Each row is a 2/4 bar in sixteenth-note cells. No sampled recording.
const right=[
  [62,63,64,72,0,64,72,0],[64,72,0,0,72,74,75,76],
  [0,72,74,76,0,71,74,0],[72,0,0,0,0,0,0,0],
  [62,63,64,72,0,64,72,0],[64,72,0,0,69,67,66,69],
  [72,0,76,0,74,72,69,74],[0,0,0,0,0,0,0,0],
  [62,63,64,72,0,64,72,0],[64,72,0,0,72,74,75,76],
  [0,72,74,76,0,71,74,0],[72,0,0,0,0,0,0,0],
  [72,74,76,72,74,76,0,72],[74,72,76,0,74,72,74,76],
  [72,74,76,72,74,72,69,71],[72,0,0,0,0,0,0,0]
]
const c=[52,55,60],g=[50,53,59],f=[53,57,60],d=[50,54,60]
const left=[[36,c,43,c],[36,c,43,c],[41,f,43,g],[36,c,43,c],
  [36,c,43,c],[36,c,43,c],[38,d,45,d],[43,g,38,g],
  [36,c,43,c],[36,c,43,c],[41,f,43,g],[36,c,43,c],
  [36,c,43,c],[41,f,36,c],[38,d,43,g],[36,c,36,c]]
export class Pit {
  muted=false
  start(){
    if(!globalThis.AudioContext)return
    if(!this.ctx){
      const a=this.ctx=new AudioContext()
      const high=a.createBiquadFilter(),low=a.createBiquadFilter()
      high.type='highpass';high.frequency.value=115
      low.type='lowpass';low.frequency.value=3950
      this.master=a.createGain();this.master.gain.value=this.muted?0:.58
      this.bus=high;high.connect(low);low.connect(this.master);this.master.connect(a.destination)
      this.master.channelCountMode='explicit';this.master.channelCount=1
      this.noise=a.createBuffer(1,a.sampleRate,a.sampleRate)
      const ch=this.noise.getChannelData(0)
      for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1
      this.at=a.currentTime+.05;this.index=0
    }
    this.ctx.resume().catch(()=>{})
  }
  toggle(){
    this.muted=!this.muted
    if(this.master)this.master.gain.setTargetAtTime(this.muted?0:.58,this.ctx.currentTime,.015)
  }
  note(n,t,loud,reed=false){
    const a=this.ctx,hz=440*2**((n-69)/12)
    for(const [ratio,gain,decay] of reed?[[1,1,.33],[3,.19,.24]]:[[1,1,.66],[2.002,.42,.28],[3.008,.18,.19],[4.02,.09,.1]]){
      const osc=a.createOscillator(),amp=a.createGain()
      osc.frequency.value=hz*ratio
      amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(gain*loud,t+(reed?.047:.004))
      amp.gain.exponentialRampToValueAtTime(.00004,t+decay)
      osc.connect(amp);amp.connect(this.bus);osc.start(t);osc.stop(t+decay+.01)
    }
  }
  cue(full){
    const a=this.ctx
    if(!a||this.muted||a.state!=='running')return
    if(this.at<a.currentTime)this.at=a.currentTime+.012
    while(this.at<a.currentTime+.12){
      const b=Math.floor(this.index/8),i=this.index%8,n=right[b][i]
      if(n){
        this.note(n,this.at,.093)
        if(full)this.note(n-12,this.at,.04,true)
      }
      if(i%2===0){
        const chord=left[b][i/2]
        for(const m of [chord].flat())this.note(m,this.at,Array.isArray(chord)?.023:.069)
        if(full&&!Array.isArray(chord))this.note(chord,this.at,.036,true)
      }
      this.index=(this.index+1)%128;this.at+=60/94/4
    }
  }
  effect(name){
    const a=this.ctx
    if(!a||this.muted)return
    const burst=(offset,freq,length,gain,q=1)=>{
      const source=a.createBufferSource(),filter=a.createBiquadFilter(),amp=a.createGain(),t=a.currentTime+offset
      filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;source.buffer=this.noise
      amp.gain.setValueAtTime(gain,t);amp.gain.exponentialRampToValueAtTime(.0001,t+length)
      source.connect(filter);filter.connect(amp);amp.connect(this.bus)
      source.start(t,Math.random()*.3);source.stop(t+length)
    }
    if(name==='clap')for(let i=0;i<58;i++)burst(Math.random()*.86,780+Math.random()*1700,.104,.18)
    else if(name==='laugh')for(let j=0;j<7;j++)for(let i=0;i<4;i++)burst(.12+Math.random()*.098+i*(.133+j*.006),570+Math.random()*480,.24,.24,3)
    else if(name==='bang'){burst(0,350,.37,1.8);burst(.02,1200,.15,.7)}
    else if(name==='swish')burst(0,1450,.39,.39)
    else burst(0,1970,.09,.33)
  }
}
