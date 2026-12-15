// Input-only walkthrough. Control the display clock, never the simulation state.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const url=process.env.PLAY_URL||pathToFileURL(resolve('dist/index.html')).href
const out=process.argv[2]||'.talkie/03/frames'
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
  const pick=async (...ids)=>{
    for(const id of ids){
      const b=p.locator('[data-do^="book-"][data-do$="-'+id+'"]:visible').first()
      if(record)await p.waitForTimeout(['job','resolve','union','paper','fee','ride-3'].includes(id)?1150:600)
      if(mobile)await b.tap()
      else await b.click()
    }
  }
  const book=async (...ids)=>{
    if(mobile)await click('book')
    else await p.keyboard.press('g')
    await pick(...ids)
  }
  await p.goto(url)
  if(url.startsWith('file:'))await c.setOffline(true)
  await click('mute');await click('start')
  if(record)await p.waitForTimeout(1200)
  await click('district');await tick(1);await tick(10)
  assert.equal(await p.locator('#chart').isVisible(),flat)
  await log('platform',/E · Madison|Use · Madison/)
  await use();await pick('job');await log('terms')
  await pick(mobile?'favor':'fee');await tick(2)
  await use();await pick('ride-3');await tick(14)
  await log('step',/Boarding/)
  await tick(103);await log('ride',/Next · Clark/)
  if(!flat){await click('map');await log('streets');await click('map')}
  await use();await tick(205)
  await log('clark',/Madison · Clark/)
  await use();await pick('ride-3');await tick(164)
  await log('wells')
  await tick(291);await log('franklin',/Madison · Franklin/)
  await use();await pick('resolve');await log('press')
  await pick(mobile?'union':'paper');await tick(2)
  await log('paid',mobile?/\$10/:/\$14/)
  await book('keys','shop','quote-coupe','buy-coupe-0');await tick(2)
  await log('coupe',/Club coupé/)
  await book('keys','shop','quote-van','buy-van-1');await tick(2)
  await log('van',/Panel van/)
  await book('keys');await log('titles');await pick('back')
  if(!record){
    await click('pause');await click('mark')
    await p.reload()
    assert.equal(await p.locator('#audio').textContent(),'Sound off');await click('resume');await tick(2)
    await book('keys');assert.match(await p.locator('#card').innerText(),/Panel van[\s\S]*Club coupé[\s\S]*Panel van[\s\S]*\$4 available/i)
    await pick('select','select-coupe-2');await tick(2)
    await log('restored',/Keys · Club coupé/)
  }else{
    await book('keys','select','select-coupe-2');await tick(2)
  }
  if(!mobile){
    await move('r',88);await log('pickup',/Drive Club coupé/)
    await use();await move('w',20);await p.keyboard.press('Space')
    await p.mouse.move(480,370);await p.mouse.down()
    await p.mouse.move(284,370);await p.mouse.up();await tick(1)
    await move('w',80);await log('adams',/Franklin & Adams/)
    await move('w',55);await p.keyboard.press('Space');await tick(1)
    await log('jackson',/Franklin & Jackson/)
    await use();await tick(15);await log('parked',/Drive Club coupé/)
    await book('keys','shop','quote-racer','trade-racer-4');await tick(2)
    await log('trade',/\$0.*Lake roadster/)
    await book('keys','sell-racer-5');await tick(2)
    await book('keys','select','select-van-6');await tick(2)
    await book('keys','recall-van-7');await tick(2)
    await log('recall',/Delivered · Panel van/)
    await book('keys','sell-van-8');await tick(2)
    await log('sale',/\$11.*Sold · Panel van/)
    await move('w',40)
    await log('walk',/Franklin & Jackson/)
  }else{
    await book('keys','shop','quote-racer','trade-racer-3');await tick(2)
    await log('trade',/\$0.*Lake roadster/)
    await book('keys','sell-racer-4');await tick(2)
    await log('sale',/\$4.*Sold · Lake roadster/)
  }
  assert.deepEqual(errors,[])
  assert.ok(urls.every(u=>u===url.slice(0,130)))
  if(record)await p.waitForTimeout(800)
  const video=p.video()
  await c.close()
  if(video)await video.saveAs(out+'/Madison.webm')
  console.log(mode,'passed')
}
}finally{await browser.close()}
