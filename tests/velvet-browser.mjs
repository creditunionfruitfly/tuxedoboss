// Instrument only scheduling and resource counters. All progress is via public input.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.argv[2]||'.talkie/01/walkthrough'
const url=process.env.PLAY_URL||pathToFileURL(resolve('dist/index.html')).href
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chromium',args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
try{
for(const mode of (process.argv[3]||'walk,drive,phone,flat,fault').split(',')){
  const touch=mode==='phone'||mode==='flat',flat=mode==='flat',drive=mode==='drive'
  const viewport=touch?flat?{width:844,height:390}:{width:390,height:844}:{width:1280,height:720}
  const c=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1,
    ...(touch?{reducedMotion:'reduce'}:{}),...(drive||mode==='walk'?{recordVideo:{dir:out,size:viewport}}:{})})
  const p=await c.newPage(),errors=[],requests=[]
  const dev=await c.newCDPSession(p)
  p.setDefaultTimeout(4500)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('request',r=>requests.push(r.url().slice(0,100)))
  await p.addInitScript(({flat,fault})=>{
    let callback,n=0
    window.requestAnimationFrame=cb=>{callback=cb;return 1}
    window.roll=t=>{for(let i=0;i<t;i++)callback(++n*1000/24)}
    const resources=window.resources={buffers:0,textures:0,programs:0,handlers:0,missing:0}
    for(const [k,v] of Object.entries({createBuffer:'buffers',createTexture:'textures',createProgram:'programs'})){
      const orig=WebGL2RenderingContext.prototype[k]
      WebGL2RenderingContext.prototype[k]=function(...a){resources[v]++;return orig.apply(this,a)}
    }
    const add=EventTarget.prototype.addEventListener
    EventTarget.prototype.addEventListener=function(...a){resources.handlers++;return add.apply(this,a)}
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(kind,...a){
      if(flat&&kind==='webgl2')return null
      if(fault&&this.width===1408&&this.height===1280){
        resources.missing++;throw Error('fixture: parquet unavailable')
      }
      return get.call(this,kind,...a)
    }
    const make=BaseAudioContext.prototype.createBiquadFilter
    window.filters=[]
    BaseAudioContext.prototype.createBiquadFilter=function(){
      const f=make.call(this);filters.push(f);return f
    }
  },{flat,fault:mode==='fault'})
  await p.goto(url)
  if(url.startsWith('file:'))await c.setOffline(true)
  const button=id=>p.locator('[data-do="'+id+'"]:visible').first()
  const click=async id=>{if(touch)await button(id).tap();else await button(id).click()}
  const paced=!!process.env.PACED&&(drive||mode==='walk')
  const step=async n=>paced?p.evaluate(async n=>{
    const start=performance.now()
    for(let i=1;i<=n;i++){
      roll(1)
      await new Promise(r=>setTimeout(r,Math.max(0,start+i*1000/24-performance.now())))
    }
  },n):p.evaluate(n=>roll(n),n)
  const key=async(k,n)=>{await p.keyboard.down(k);await step(n);await p.keyboard.up(k)}
  const press=async(k,n=1)=>{await p.keyboard.press(k);await step(n)}
  const use=async()=>{if(touch){await click('use');await step(1)}else await press('e')}
  const log=async name=>{
    const status=await p.evaluate(()=>Object.fromEntries(['goal','prompt','money','road','feedback'].map(id=>[id,document.getElementById(id).textContent])))
    console.log(mode,name,status)
    await p.screenshot({path:out+'/'+mode+'-'+name+'.png'})
    return status
  }
  const stick=async(x,y,n)=>{
    const b=await p.locator('#stick').boundingBox()
    const point={x:b.x+b.width*(.5+.39*x),y:b.y+b.height*(.5-.39*y)}
    await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
    await step(n)
    await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  const move=(x,y,n)=>touch?stick(x,y,n):key(x>0?'d':x<0?'a':y>0?'w':'s',n)
  if(touch)await click('mute')
  await click('start');await click('play');await step(1)
  if(drive){
    await key('w',17);await press('e',0);await key('w',53)
    await press('Space',0);await press('e',0)
    await key('r',20);await key('s',25)
  }else if(touch){
    await stick(1,0,1)
    await stick(0,1,42);await click('gag');await stick(0,1,51)
  }else{
    await key('r',17);await key('w',154)
  }
  assert.match((await log('door')).prompt,/Enter/)
  if(mode==='walk')await p.keyboard.down('w')
  await use()
  if(mode==='walk'){
    await step(8)
    await p.keyboard.up('w')
  }
  if(mode==='fault'){
    assert.equal(await p.evaluate(()=>resources.missing),1)
    assert.match((await log('recover')).money,/3 tins.*\$2/)
    await use()
  }
  assert.match((await log('room')).prompt,/Exit|Leave/)
  if(mode==='walk'){
    await move(0,1,12);await press('Space',11)
    await log('duck');await step(5);await log('spin');await step(22)
  }
  await move(1,0,15)
  await move(0,1,40)
  await move(-1,0,15);await step(12)
  assert.match((await log('counter')).prompt,/Alma/)
  await use();await log('card')
  assert.equal(await p.locator('#prompt').isVisible(),false)
  if(paced)await p.waitForTimeout(1100)
  await click('give');await step(10);await log('tin')
  await p.evaluate(()=>dispatchEvent(new Event('blur')))
  await step(40)
  assert.equal(await p.locator('#card h2').isVisible(),true)
  await click('play');await step(11);await log('slip');await step(15)
  if(paced)await p.waitForTimeout(950)
  await click('copy');await step(2)
  assert.match((await log('paid')).money,/2 tins.*\$5/)
  await move(1,0,15);await move(0,-1,38);await move(-1,0,15)
  await use()
  assert.equal((await log('street')).road,'State & Randolph')
  if(mode==='walk'){
    const counts=()=>p.evaluate(()=>({...resources,heap:performance.memory?.usedJSHeapSize}))
    await dev.send('HeapProfiler.collectGarbage')
    const before=await counts()
    for(let i=0;i<20;i++){
      await use()
      if(i===3){await press('Escape');await step(5);await click('play');await step(2)}
      assert.match(await p.locator('#prompt').textContent(),/Exit|Leave/)
      await use()
      assert.match(await p.locator('#prompt').textContent(),/Enter/)
    }
    await dev.send('HeapProfiler.collectGarbage')
    const after=await counts()
    console.log({before,after})
    for(const k of ['buffers','textures','programs','handlers'])assert.equal(before[k],after[k])
    writeFileSync(out+'/resources.json',JSON.stringify({before,after},null,2))
  }
  const sound=await p.evaluate(()=>filters.filter(f=>f.frequency.value===2700).length)
  console.log({mode,sound,requests,errors})
  assert.equal(sound,touch?0:1)
  assert.deepEqual(errors,[])
  assert.equal(requests.length,1)
  const recording=p.video()
  await c.close()
  if(recording){await recording.saveAs(out+'/'+mode+'.webm');await recording.delete()}
}
}finally{await browser.close()}
