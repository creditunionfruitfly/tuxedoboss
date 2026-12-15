// Input-only walkthrough. Control the display clock, never the simulation state.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const url=process.env.PLAY_URL||pathToFileURL(resolve('dist/index.html')).href
const out=process.argv[2]||'.talkie/02/frames'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chromium',args:process.platform==='darwin'?
  ['--use-gl=angle','--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
try{
for(const mode of (process.argv[3]||'wide,phone,landscape,flat').split(',')){
  const mobile=mode!=='wide',flat=mode==='flat'
  const viewport={wide:{width:1280,height:720},narrow:{width:320,height:568},
    landscape:{width:844,height:390}}[mode]||{width:390,height:844}
  const record=!!process.env.RECORD&&mode==='wide'
  const c=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',
    ...(record?{recordVideo:{dir:out,size:viewport}}:{})})
  const p=await c.newPage(),errors=[],urls=[]
  const dev=await c.newCDPSession(p)
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.on('console',m=>{
    if(!['error','warning'].includes(m.type()))return
    const message=m.text().slice(0,170)
    if(flat&&/WebGL context|Using overhead view/i.test(message))return
    errors.push(message)
  })
  p.on('request',r=>urls.push(r.url().slice(0,130)))
  await p.addInitScript(flat=>{
    let cb,t=0
    window.requestAnimationFrame=fn=>{cb=fn;return 1}
    window.project=n=>{
      while(n>0){
        const d=Math.min(n,3)
        cb((t+=d)*1000/24)
        n-=d
      }
    }
    if(flat){
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:get.call(this,k,...args)}
    }
  },flat)
  const tick=n=>record?p.evaluate(async n=>{
    const start=performance.now()
    for(let i=1;i<=n;i++){
      project(1)
      await new Promise(r=>setTimeout(r,Math.max(0,start+1000*i/24-performance.now())))
    }
  },n):p.evaluate(n=>window.project(n),n)
  const click=async id=>{
    const el=p.locator('[data-do="'+id+'"]:visible').first()
    if(mobile)await el.tap()
    else await el.click()
  }
  const move=async (key,n)=>{
    if(!mobile){
      await p.keyboard.down(key);await tick(n);await p.keyboard.up(key);return
    }
    const [dx,dy]={a:[-1,0],d:[1,0],s:[0,1],w:[0,-1]}[key]
    const b=await p.locator('#stick').boundingBox()
    assert.ok(b,'Touch stick hidden')
    const point={x:b.x+b.width*(.5+dx*.396),y:b.y+b.height*(.5+dy*.396)}
    await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
    await tick(n)
    await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  const use=async()=>{if(mobile)await click('use');else await p.keyboard.press('e')}
  const log=async (id,pattern)=>{
    const info=await p.evaluate(()=>Object.fromEntries(['prompt','road','money','feedback','goal'].map(i=>[i,document.getElementById(i).textContent])))
    console.log(mode,id,Object.values(info).join(' | '))
    if(record)await p.waitForTimeout(460)
    await p.screenshot({path:out+'/'+mode+'-'+id+'.png'})
    if(pattern)assert.match(Object.values(info).join(' '),pattern)
    return info
  }
  const open=async (high=true)=>{
    await p.goto(url)
    if(url.startsWith('file:'))await c.setOffline(true)
    if(await p.locator('#audio').textContent()==='Sound on')await click('mute')
    await click('start')
    if(record)await p.waitForTimeout(1200)
    await click(high?'high':'play');await tick(1)
    assert.equal(await p.locator('#chart').isVisible(),flat)
  }
  await open()
  await tick(22)
  const start=await log('marquee',/Enter High Hat lobby/)
  assert.equal(start.feedback,'')
  await use();await tick(2)
  await log('lobby',/High Hat lobby/)
  if(!record&&!flat){
    await click('map');await log('floor-plan');await click('map')
  }
  await move('w',14);await move('a',22)
  if(mobile)await click('gag');else await p.keyboard.press('Space')
  await tick(13);await log('hats',/Hats away/)
  await tick(24);await move('w',18)
  await log('stair-door',/Service stairs/)
  // Optional comparison with the archived Phase 4 file. At 36 ticks the
  // walk reaches the first turn below Millinery. Compare the next exposure
  // with the same turn below in the continuous well.
  if(process.env.LEGACY_STAIRS==='1'){
    await use();await click('route-to1');await tick(145)
    await use();await click('route-to0');await tick(35)
    await log('down-before',/Service stairs/)
    await tick(1);await log('down-turn',/Service stairs/)
    await tick(1);await log('down-after',/Service stairs/)
    assert.deepEqual(errors,[])
    await c.close()
    continue
  }
  await use();await tick(2)
  const up=n=>move('w',mobile?n/2:n)
  await log('foot',/Enter Lobby/)
  await up(94);await log('first-flight',/Service stairs/)
  await up(18);await log('turn',/Service stairs/)
  await up(32);await log('second-flight',/Service stairs/)
  await move('s',48);await log('reverse',/Service stairs/)
  await up(66)
  const before=await log('stairs',/Service stairs/)
  await tick(24)
  assert.equal(await p.locator('#road').textContent(),before.road)
  await click('pause');await click('mark')
  await log('mark')
  if(!record){
    await p.reload()
    assert.equal(await p.locator('#audio').textContent(),'Sound off')
  }
  await click('resume');await p.locator('[data-do="pause"]:visible').waitFor()
  const resumed=await log('restored')
  assert.equal(resumed.road,before.road)
  await tick(2);await up(286);await log('millinery-door',/Enter Millinery/)
  await use();await tick(2);await log('millinery',/Millinery/)
  await use();await move('s',94);await log('down-before',/Service stairs/)
  await move('s',18);await log('down-turn',/Service stairs/)
  await move('s',20);await log('down-after',/Service stairs/)
  await up(132);await use();await tick(2)
  await move('d',22);await use()
  await log('call')
  if(record)await p.waitForTimeout(1000)
  await click('route-to3');await tick(40)
  await log('queue',/Cancel lift/)
  await tick(182);await log('lift',/In transit/)
  await tick(87);await log('gallery',/Roof gallery/)
  await move('s',32)
  await use();await tick(2)
  await log('terrace',/Enter Roof gallery/)
  if(!record&&!flat){
    await click('map');await log('roof-plan',/Roof gallery/);await click('map')
  }
  await move('w',40);await log('check',/Hatbox check/)
  await use();await click('route-carry');await tick(2)
  await log('cargo',/Hatbox/)
  if(!mobile){
    await move('q',27);await use();await tick(4)
    await click('copy');await tick(30)
    await log('paid',/2 tins.*\$5/)
    await move('s',56)
    await log('escape',/Climb down/)
    await use();await tick(12);await use();await tick(17)
    await log('descent',/Climbing/)
    await tick(14);await log('mail',/Mail room/)
    await use();await click('route-to1');await tick(43)
    await use();await click('route-to0');await tick(43)
    await log('street-return',/2 tins.*\$5/)
    await move('q',31);await use();await tick(2)
  }else{
    await move('s',40);await use();await tick(1)
    await move('w',32);await use();await click('route-to0');await tick(215)
    await move('s',18);await move('a',22)
  }
  if(!mobile){await move('w',14);await move('a',22)}
  await log('return',/Return hatbox/)
  await use();await click(mobile?'route-seal':'route-lining');await tick(2)
  await log('stamp',/slip found|stamps/)
  await move('d',22);await move('s',14);await use();await tick(2)
  await log('out',/Enter High Hat lobby/)
  if(!mobile&&!record){
    for(const place of ['finch','motor']){
      await open(false)
      if(place==='finch'){await move('s',42);await move('q',24)}
      else{await move('q',63);await move('w',32)}
      await log(place+'-outside',/Enter/)
      await use();await tick(1);await move('w',32)
      await log(place,/Ring|trade board/)
      await use();await click(place==='finch'?'route-wake':'route-van')
      await move('s',32);await use();await tick(2);await log(place+'-exit',/Enter/)
    }
  }
  assert.deepEqual(errors,[])
  assert.ok(urls.every(u=>u===url.slice(0,130)))
  if(record)await p.waitForTimeout(800)
  const video=p.video()
  await c.close()
  if(video)await video.saveAs(out+'/High-Hat.webm')
  console.log(mode,'passed')
}
}finally{await browser.close()}
