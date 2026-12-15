// Play the same input tape through visible controls, without writing a save
// or touching the game's state. Only presentation time is controlled here.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {playTape} from './river-input.mjs'
const url=process.env.PLAY_URL||pathToFileURL(resolve('dist/index.html')).href
const out=process.argv[2]||'.talkie/05/river'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chromium',args:process.platform==='darwin'?
  ['--use-gl=angle','--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
try{
for(const mode of (process.argv[3]||'wide,phone,landscape,narrow,flat').split(',')){
  const mobile=mode!=='wide',flat=mode==='flat',record=!!process.env.RECORD
  const viewport={wide:{width:1280,height:720},narrow:{width:320,height:568},landscape:{width:844,height:390}}[mode]||{width:390,height:844}
  const c=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',
    ...(record?{recordVideo:{dir:out,size:viewport}}:{})})
  const p=await c.newPage(),errors=[]
  const dev=await c.newCDPSession(p)
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('console',m=>{if(['warning','error'].includes(m.type())&&!(flat&&/WebGL|overhead view/i.test(m.text())))errors.push(m.text().slice(0,200))})
  p.on('request',r=>{if(!r.url().startsWith(url)&&!/^(blob|data):/.test(r.url()))errors.push(r.url().slice(0,120))})
  await p.addInitScript(flat=>{
    let cb,t=0
    window.requestAnimationFrame=fn=>{cb=fn;return 1}
    window.project=n=>{
      while(n>0){
        const d=Math.min(n,5)
        cb((t+=d)*1000/24)
        n-=d
      }
    }
    if(flat){
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:get.call(this,k,...args)}
    }
  },flat)
  const click=async selector=>{
    const el=p.locator(selector+':visible').first()
    if(mobile)await el.tap()
    else await el.click()
  }
  const choose=id=>click('[data-do="'+id+'"]')
  const edition=process.env.EDITION||'front'
  const {reel,reference}=playTape(null,24,true,edition)
  const expected=JSON.parse(reference).take
  let elapsed=0,serial=0
  const shot=async name=>{
    assert.deepEqual(errors,[])
    const hud=await p.evaluate(()=>['road','prompt','feedback','goal','money'].map(id=>document.getElementById(id).textContent))
    console.log(mode,elapsed,name,hud.join(' / '))
    if(record)await p.waitForTimeout(410)
    await p.screenshot({path:out+'/'+mode+'-'+name+'.png'})
  }
  const run=async n=>{
    if(record)await p.evaluate(async n=>{
      for(let i=0;i<n;i+=3){project(Math.min(3,n-i));await new Promise(r=>setTimeout(r,35))}
    },n)
    else await p.evaluate(n=>project(n),n)
  }
  const frames=new Map([[162,'south-head'],[196,'bridge'],[467,'southbound'],[638,'stairs'],[709,'lower'],
    [910,'lift'],[1103,'parade'],[1118,'encore'],[1340,'underpass'],[1900,'northbound'],[2101,'kinzie']])
  async function tick(input,n){
    const {look,turn,forward,run:sprint}=input||{}
    if(look){
      // Drag from the open centre of the scene. Split a long turn to fit a phone.
      let pixels=Math.round(look/.008)
      while(pixels){
        const dx=Math.sign(pixels)*Math.min(Math.abs(pixels),Math.floor(viewport.width*.54))
        const x=(viewport.width-dx)/2,y=viewport.height*.48
        await p.mouse.move(x,y);await p.mouse.down()
        await p.mouse.move(x+dx,y);await p.mouse.up()
        pixels-=dx
      }
    }
    const keys=[]
    if(forward)keys.push(forward>0?'w':'s')
    if(turn)keys.push(turn>0?'d':'a')
    if(sprint)keys.push('Shift')
    const touch=mobile&&keys.length
    if(touch){
      const b=await p.locator('#stick').boundingBox()
      assert.ok(b)
      const point={x:b.x+b.width*(.5+(turn||0)*.41),y:b.y+b.height*(.5-(forward||0)*(sprint?.41:.32))}
      await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
    }else for(const k of keys)await p.keyboard.down(k)
    const end=elapsed+n
    for(const [t,name] of frames)if(edition==='front'&&elapsed<t&&t<=end){
      await run(t-elapsed);elapsed=t;await shot(name)
    }
    if(end>elapsed)await run(end-elapsed)
    elapsed=end
    if(touch)await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else for(const k of keys)await p.keyboard.up(k)
  }
  try{
    await p.goto(url)
    await choose('mute');await choose('start');await choose('riverStart')
    await p.locator(flat?'#chart:visible':'#scene:visible').waitFor()
    await run(1);await shot('pike')
    if(!flat){await choose('map');await shot('map');await choose('map')}
    for(let i=0;i<reel.length;i++){
      const [cmd,value]=reel[i]
      if(cmd==='tick'){
        let n=1
        while(reel[i+n]?.[0]==='tick'&&JSON.stringify(value)===JSON.stringify(reel[i+n][1]))n++
        await tick(value,n);i+=n-1
      }else if(cmd==='gag'){
        if(mobile)await choose('gag')
        else await p.keyboard.press('Space')
      }else if(cmd==='use'){
        if(mobile)await choose('use')
        else await p.keyboard.press('e')
      }else if(cmd==='story'||cmd==='print'){
        if(cmd==='story')await shot(value)
        await click('[data-do^="'+(cmd==='story'?'river':'print')+'-"][data-do$="-'+value+'"]')
      }else if(cmd==='desk')await choose('office')
      else if(cmd==='save'){
        await shot('stop-'+(++serial))
        if(!record&&(serial===4||serial===10||serial===14)){
          await choose('pause');await choose('saveCampaign')
          assert.match(await p.locator('#card').textContent(),/saved on this device/)
          await p.reload()
          assert.equal(await p.locator('#audio').textContent(),'Sound off')
          await choose('loadCampaign')
          await p.locator(flat?'#chart:visible':'#scene:visible').waitFor()
          await run(1);await shot('resumed-'+serial)
        }
      }
    }
    await shot('final')
    assert.ok((await p.locator('#money').textContent()).endsWith('$'+expected.cash))
    await choose('book');await click('[data-do^="book-"][data-do$="-river"]')
    await shot('ledger')
    assert.match(await p.locator('#card').textContent(),/IV complete/)
    assert.deepEqual(errors,[])
    console.log(mode,edition,'passed',elapsed,expected.cash)
    if(process.env.TOUR&&edition==='front'){
      const use=()=>mobile?choose('use'):p.keyboard.press('e')
      const back=()=>click('[data-do^="river-"][data-do$="-back"]')
      const walk=(n,look=0)=>tick({forward:1,run:true,look},n)
      async function shift(id,caption){
        await shot(id+'-door')
        await use();await tick({forward:1},22)
        assert.equal(await p.locator('#road').textContent(),caption)
        await use();await shot(id+'-offer')
        await click('[data-do^="river-"][data-do$="-job"]')
        await tick({},13);await shot(id+'-gag')
        await tick({},37);await use();await shot(id+'-return')
        assert.match(await p.locator('#card').textContent(),/Paid in full/)
        await back()
        await tick({turn:1},24);await tick({forward:1},4)
        await use()
        await tick({},1);await shot(id+'-alley')
      }
      await back()
      await walk(13);await walk(114,1.568);await walk(13,1.568)
      await shift('hats','Hat Renovatory')
      await walk(13);await walk(114,-1.568);await walk(13,1.568)
      await shift('rope','Knot & Sons')
      assert.ok((await p.locator('#money').textContent()).endsWith('$14'))
      await walk(13);await walk(49,-1.568);await walk(2,-1.568)
      await shot('grand');await walk(202);await shot('wells')
      await walk(80);await shot('wells-south')
      assert.equal(await p.locator('#road').textContent(),'Wells Bridge')
      await walk(74);await walk(127,-1.568);await walk(55)
      await shot('upper-west')
      await walk(69);await walk(104,1.568)
      await walk(126,1.568);await walk(50,1.568)
      await shot('lasalle-ramp')
      assert.match(await p.locator('#road').textContent(),/ramp/)
      await walk(54);await shot('freight')
      assert.match(await p.locator('#road').textContent(),/Lower Wacker/)
      console.log(mode,'tour passed',elapsed)
    }
  }catch(e){
    await p.screenshot({path:out+'/'+mode+'-failure.png'})
    console.error(mode,elapsed,await p.locator('body').innerText(),errors)
    throw e
  }finally{
    await c.close()
    if(record)await p.video().saveAs(out+'/'+mode+'.webm')
  }
}
}finally{await browser.close()}
