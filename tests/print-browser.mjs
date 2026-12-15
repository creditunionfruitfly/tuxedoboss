// Input-only walkthrough. Control the display clock, never the simulation state.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {windowTurn} from './print-motor.mjs'
const parked=process.env.PARKED||process.env.LADDER_19
const night=process.env.FINCH||process.env.PRINT_WINDOW||parked
const url=process.env.PLAY_URL||pathToFileURL(resolve('dist/index.html')).href
const out=process.argv[2]||'.talkie/04/frames'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chromium',args:process.platform==='darwin'?
  ['--use-gl=angle','--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
try{
for(const mode of (process.argv[3]||'wide,phone,landscape,flat').split(',')){
  const mobile=mode!=='wide',flat=mode==='flat'
  if(night&&flat)continue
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
      const b=p.locator('[data-do^="print-"][data-do$="-'+id+'"]:visible').first()
      if(record)await p.waitForTimeout(990)
      if(mobile)await b.tap()
      else await b.click()
    }
  }
  const office=async (...ids)=>{
    if(mobile)await click('office')
    else await p.keyboard.press('b')
    await pick(...ids)
  }
  const headline=async (id,title)=>{
    const card=p.locator('#card')
    assert.match(await card.locator('h2').textContent(),title)
    assert.ok(await card.evaluate(n=>n.scrollWidth<=n.clientWidth+1))
    await log(id)
  }
  const wait=async n=>{await tick(1);await tick(n)}
  const arrive=async()=>{
    const prompt=p.locator('#prompt')
    assert.match(await prompt.textContent(),/In the cab/)
    await tick(1)
    for(let i=0;i<180&&/In the cab/.test(await prompt.textContent());i++)await tick(10)
    assert.doesNotMatch(await prompt.textContent(),/In the cab/,'cab stalled')
  }
  const save=async()=>{
    await click('pause');await click('saveCampaign')
    assert.match(await p.locator('#card').innerText(),/Campaign saved/)
    await click('play')
  }
  const loadMutedCampaign=async()=>{
    assert.equal(await p.locator('#audio').textContent(),'Sound off')
    await click('loadCampaign')
  }
  const exit=async()=>{
    await move('s',5);await use();await wait(3)
  }
  const book=async(...ids)=>{
    await click('book')
    for(const id of ids){
      const b=p.locator('[data-do^="book-"][data-do$="-'+id+'"]:visible').first()
      if(mobile)await b.tap()
      else await b.click()
    }
    await wait(3)
  }
  const keys=(...ids)=>book('keys',...ids)
  const drag=async dx=>{
    const x=viewport.width*(dx>0?.2:.8),y=viewport.height*.45
    if(mobile){
      for(const [type,at] of [['touchStart',x],['touchMove',x+dx],['touchEnd',null]])
        await dev.send('Input.dispatchTouchEvent',{type,touchPoints:at==null?[]:[{x:at,y}]})
    }else{
      await p.mouse.move(x,y);await p.mouse.down()
      await p.mouse.move(x+dx,y);await p.mouse.up()
    }
    await tick(1)
  }
  const brake=()=>mobile?click('gag'):p.keyboard.press('Space')
  await p.goto(url)
  if(url.startsWith('file:'))await c.setOffline(true)
  await click('mute');await click('start')
  if(record)await p.waitForTimeout(1200)
  if(process.env.CAB){
    await click('printStart');await wait(6)
    await office('news','copy','rent','offer-0','sign-finch-0','taxi-home')
    await wait(4);await log('cab-rank',/In the cab.*Finch Rooms/)
    await tick(19);await log('cab-turn',/In the cab.*Finch Rooms/)
    await save()
    if(!record){
      await p.reload()
      await loadMutedCampaign();await wait(2)
      await log('cab-resume',/In the cab.*Finch Rooms/)
    }
    await arrive();await log('cab-home',/Lease & travel.*Private rooms/)
    await use();await pick('taxi-stop')
    await wait(25);await log('cab-return',/In the cab.*High Hat/)
    await arrive();await log('cab-lobby',/Enter High Hat/)
    assert.deepEqual(errors,[])
    const video=p.video()
    await c.close()
    if(video)await video.saveAs(out+'/Cab-38.webm')
    console.log(mode,'cab route passed')
    continue
  }
  if(night){
    // Reach the night-shift HUD through play. Send Pip to the Paw, keep the
    // copy on the terrace, print the story, restock and return to State.
    // Match keyboard walking speed at every width. A full forward stick runs.
    const holdKey=async(chord,n)=>{
      for(const key of chord)await p.keyboard.down(key)
      await tick(n)
      for(const key of chord)await p.keyboard.up(key)
    }
    // Read the bright collar against the dark coat in the same callback
    // as the redraw, before WebGL clears its buffer.
    const whiteMarks=(hold,landing=false)=>p.evaluate(({hold,landing})=>{
      project(hold)
      const scene=document.getElementById('scene'),w=scene.width,h=scene.height
      const crop=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
      function white(x,y,width,cols,rows){
        crop.drawImage(scene,x,h*y,width,h*.08,0,0,cols,rows)
        const pixels=crop.getImageData(0,0,cols,rows).data
        let count=0
        for(let i=0;i<pixels.length;i+=4)if(pixels[i]>200)count++
        return count
      }
      if(!landing)return [white(w*.36,.50,w*.16,80,40)]
      // The cap can be visible with the entire body missing. Check the
      // collar and paws separately and keep the HUD below both patches.
      const feet=w<h?.61:.66
      if(document.getElementById('prompt').getBoundingClientRect().top<innerHeight*(feet+.08))
        throw Error('Climb prompt overlaps the paws')
      // Projected suit stands clear of the ladder. Centre the identical
      // probes on the white collar and paws, clear of the silver rungs.
      const left=w/2+h*(w<h?.025:.039)
      return [.38,feet].map(y=>white(left,y,h*.075,60,64))
    },{hold,landing})
    await click('high');await wait(57);await holdKey('q',31)
    await click('ledger');await click('hire0')
    await use();await tick(128);await holdKey('w',64)
    await use();await tick(1);await click('copy')
    await holdKey('s',64);await tick(260);await use();await tick(126)
    for(const [key,n] of [['w',22],['r',44],['r',40],['w',44],['w',23]]){
      if(mobile)await click('gag')
      else await p.keyboard.press('Space')
      await holdKey(key,n)
    }
    assert.match(await p.locator('#prompt').textContent(),/Knock/)
    await use();await tick(39);await click('press');await tick(61)
    await click('free');await tick(3)
    await office('taxi-office');await arrive();await exit()
    await use();await tick(4)
    if(process.env.PRINT_WINDOW||parked){
      await office('news','quiet','rent','offer-0','sign-finch-0','back');await tick(1)
      // Wait for a receipt, or for the rent reminder on the glass route.
      await office('board','runner-0','quote-0-0','send-0-0-0');await tick(parked?480:2760)
      await pick('back');await tick(1)
      if(parked){
        await holdKey('q',22)
        await keys('shop','quote-coupe','buy-coupe-0')
        await use();await tick(18)
        for(const [chord,n] of windowTurn){
          if(chord==='Space')await brake()
          else await holdKey(chord.toLowerCase(),n)
        }
        await brake()
        await log('park',/Leave Club coupé.*Mind the paint/)
        await use();await tick(18)
        await log('exit',/Drive Club coupé/)
        await holdKey('d',19)
        if(process.env.LADDER_19){
          await tick(48);await holdKey('w',23);await tick(1)
          await log('foot',/Climb up.*Dearborn & Washington/)
          await use();await tick(57)
          await log('roof',/Climb down.*19 m up/i)
          await use();await tick(56)
          await log('descent',/Climbing/)
          for(const [tag,hold] of [['land',1],['idle',48],['still',48]]){
            const marks=await whiteMarks(hold,true)
            await log(tag,/Climb up.*Dearborn & Washington.*3 tins.*\$2.*The Velvet Paw/)
            assert.match(await p.locator('#verb').textContent(),/Night run.*41 m/i)
            console.log(mode,tag,'collar and paws',marks)
            assert.ok(marks.every(count=>count>35),'missing collar or paws at '+tag+' · '+marks)
          }
          await holdKey('w',24);await log('walk',/Dearborn & Washington/)
          assert.deepEqual(errors,[])
          await c.close()
          console.log(mode,'19 m landing passed')
          continue
        }
        for(const [tag,hold] of [['release',1],['still',47]]){
          const [light]=await whiteMarks(hold)
          await log(tag,/Drive Club coupé.*State & Washington.*3 tins.*\$2.*The Velvet Paw/)
          assert.match(await p.locator('#verb').textContent(),/Night run.*37 m/i)
          assert.ok(light>30,'parked car hid Blackie at '+tag+' · '+light+' bright samples')
        }
        await use();await tick(18)
        await log('board',/Leave Club coupé/)
        await move('s',5);await log('reverse',/Leave Club coupé/)
        assert.deepEqual(errors,[])
        await c.close()
        console.log(mode,'parked coupé passed')
        continue
      }
      await holdKey('r',26)
      await keys('shop','quote-coupe','buy-coupe-0')
      await holdKey('s',23);await use();await tick(18)
      await drag(196);await drag(196)
      await holdKey('s',19);await brake()
      await log('park',/Leave Club coupé/)
      await use();await tick(3);await drag(197)
      await holdKey('q',29);await holdKey('w',27)
      await log('glass',/State & Washington.*3 tins.*\$2/)
      await holdKey('a',46)
      for(const [tag,hold] of [['release',1],['still',47]]){
        // Project before sampling the WebGL buffer. Check for the dark
        // silhouette on the light pavement, independent of screen aspect.
        const ink=await p.evaluate(n=>{
          project(n)
          const scene=document.getElementById('scene'),h=scene.height
          const crop=document.createElement('canvas').getContext('2d')
          crop.drawImage(scene,scene.width/2-h*.14,h*.36,h*.28,h*.28,0,0,64,64)
          const pixels=crop.getImageData(0,0,64,64).data
          let dark=0
          for(let i=0;i<pixels.length;i+=4)if(pixels[i]<40)dark++
          return dark
        },hold)
        await log('window-'+tag,/State & Washington.*Rent due.*The Velvet Paw/)
        assert.match(await p.locator('#verb').textContent(),/Night run.*37 m/i)
        console.log(mode,tag,ink,'dark samples of 4096')
        assert.ok(ink>240,'missing Blackie at Print Room '+tag+' · '+ink+' dark samples')
      }
      await holdKey('w',3);await log('window-step')
      await holdKey('w',23);await log('window-clear')
      assert.deepEqual(errors,[])
      await c.close()
      console.log(mode,'Print Room window passed')
      continue
    }
    await office('rent','offer-0','sign-finch-0','taxi-home');await arrive();await exit()
    const door=await log('night-door',/Enter Finch apartment.*State & Washington.*3 tins.*\$2/)
    assert.match(await p.locator('#verb').textContent(),/Night run.*43 m/i)
    await office('rent','list');await headline('rooms-to-let',/Rooms to let/)
    await pick('back');await tick(1)
    await holdKey('d',42)
    for(const [tag,hold] of [['turn',1],['still',47]]){
      const [light]=await whiteMarks(hold)
      const shot=await log('night-'+tag,/Enter Finch apartment/)
      assert.equal(shot.goal,door.goal)
      assert.ok(light>30,'missing collar after Finch '+tag+' · '+light+' bright samples')
    }
    await use();await wait(3)
    await log('night-return',/Lease & travel.*Private rooms/)
    assert.deepEqual(errors,[])
    await c.close()
    console.log(mode,'Finch night return passed')
    continue
  }
  if(process.env.DRIVE){
    const side=process.env.DRIVE==='side'
    await click('play');await wait(5)
    await office('news','quiet','back');await wait(3)
    await keys('shop','quote-coupe','buy-coupe-0')
    await log('bought',/Drive Club coupé/)
    await use();await wait(17)
    if(side)await book('map','rooms','pin-hotel')
    await log('entered',/Leave Club coupé/)
    await drag(-187)
    await move('w',side?20:24)
    await brake()
    await log('turn')
    if(side){
      await drag(187)
      await move('w',16)
      await brake()
      await drag(199)
      await move('w',2)
      await log('east',/Mind the paint!.*The Clarion/)
      if(!mobile)assert.match(await p.locator('#verb').textContent(),/202 m/)
      await move('w',5)
    }else{
      await drag(-206)
      await move('w',9)
      await log('contact',/Mind the paint/)
    }
    let prev=0
    for(const n of side?[4,12,21,28,31,36,42,50]:[4,5,11,18,22,26,30]){
      await move('s',n-prev);prev=n
      await log('reverse-'+n,/Leave Club coupé/)
    }
    if(!side)await move('w',19)
    await log('clear',side?/Leave Club coupé.*Dearborn & Washington/:/Leave Club coupé/)
    assert.deepEqual(errors,[])
    assert.ok(urls.every(u=>u===url.slice(0,130)))
    const video=p.video()
    await c.close()
    if(video)await video.saveAs(out+(side?'/Motor-Works.webm':'/Washington.webm'))
    console.log(mode,'driving passed')
    continue
  }
  await click('printStart');await wait(6)
  assert.equal(await p.locator('#chart').isVisible(),flat)
  await log('press',/Dispatch desk/)
  await use();await headline('desk',/Print Room/)
  const bought=mode==='flat',extra=mode==='landscape'
  await pick('news',bought?'quiet':'copy','board','runner-0','quote-0-0','send-0-0-0',
    'runner-1','quote-1-2','send-1-2-1')
  await wait(55)
  await headline('board',/Dispatch board/)
  assert.match(await p.locator('#tape').innerText(),/Dot \d+s.*Lou \d+s/)
  await pick('back')
  await save()
  if(!record){
    await p.reload()
    await loadMutedCampaign();await wait(2)
    await log('restored',/Dot \d+s.*Lou \d+s/)
  }
  await office('board');await wait(315)
  await pick('log');await headline('slips',/Signed slips/)
  assert.match(await p.locator('#card').innerText(),/PR-0002.*PR-0001/)
  await pick('accounts')
  await headline('journal',/Cash journal/)
  assert.match(await p.locator('#card').innerText(),/Slip #2.*Slip #1/)
  await pick('back')
  await office('news');await headline('meeting',/kitchen meeting/)
  await pick(extra?'advance':'organize','publish')
  await headline('edition',bought?/Bought Edition/:extra?/Second Ledger/:/Tenants’ Press/)
  await pick('desk','rent','offer-0','sign-finch-0','taxi-home')
  await wait(18);await log('cab-finch',/In the cab.*Finch Rooms/)
  await arrive();await log('finch',/Finch Rooms/)
  await exit();await log('finch-door',/Enter Finch apartment/)
  await use();await wait(3);await log('finch-return',/Lease & travel.*Private rooms/)
  await use();await pick('lobby');await wait(3);await log('finch-lobby',/Ring the desk/)
  await use();await wait(3);await log('finch-visitor-exit',/Enter Finch apartment/)
  await use();await wait(3)
  await use();await pick('rest');await wait(125)
  await log('rest',/Rested/)
  await use();await pick('renew-finch-1','taxi-stop')
  await arrive();await log('lobby',/High Hat/)
  await office('rent','list','offer-1','sign-hotel-2','taxi-home')
  await wait(120);await log('cab-franklin',/In the cab.*Clarion/)
  await arrive();await log('clarion',/Clarion/)
  await exit();await log('franklin',/Enter apartment.*Franklin/)
  await use();await wait(3);await log('clarion-return',/Lease & travel.*Private rooms/)
  await exit()
  await office('rent','list','offer-2','sign-flats-3','taxi-home')
  await arrive();await log('arcade',/Arcade Flats/)
  await click('map');await log('plan',/Lease/)
  if(!flat)await click('map')
  await save()
  await exit();await log('adams',/Adams/)
  await office('rent','leave-flats-4','back')
  if(!record){
    // Only fault injection in the route. The older saved take is still in flight.
    await p.evaluate(()=>localStorage.setItem('talkie/print/1','torn write'))
    await p.reload()
    assert.match(await p.locator('#damage').textContent(),/Last good campaign/)
    await loadMutedCampaign();await wait(6)
    await log('recovered',/Dot \d+s.*Lou \d+s/)
    // Repeat the owner's curb approaches with a real recall at each address.
    await office('board');await wait(370)
    await pick('desk','news','advance','back')
    await office('rent','offer-0','sign-finch-0','taxi-home');await arrive()
    await keys('shop','quote-coupe','buy-coupe-0')
    await exit()
    await keys('recall-coupe-1')
    await log('finch-recall',/Delivered · Club coupé/)
    await move('d',16);await log('finch-front')
    await move('a',16);await move('w',mobile?8:12)
    await log('finch-car',/Drive Club coupé/)
    await use();await wait(14);await log('finch-wheel',/Leave Club coupé/)
    await use();await wait(3)
    await office('rent','list','offer-1','sign-hotel-1','taxi-home');await arrive()
    await exit()
    await keys('recall-coupe-3')
    await log('clarion-recall',/Delivered · Club coupé/)
    // Face the car and release the controls without taking a first step.
    await move('d',12);await log('clarion-turn')
    await move('d',5);await tick(60)
    await log('clarion-standing',/Enter apartment.*Club coupé/)
    await move('a',17);await move('w',12);await log('clarion-walk')
    await move('s',12);await move('d',17)
    await move('w',mobile?12:18)
    await log('clarion-car',/Drive Club coupé/)
    await use();await wait(14);await log('clarion-wheel',/Leave Club coupé/)
    await move('w',6);await use();await wait(3)
    await keys('sell-coupe-5');await log('sold',/Sold · Club coupé/)
  }
  assert.deepEqual(errors,[])
  assert.ok(urls.every(u=>u===url.slice(0,130)))
  if(record)await p.waitForTimeout(800)
  const video=p.video()
  await c.close()
  if(video)await video.saveAs(out+'/Print-Room.webm')
  console.log(mode,'passed')
}
}finally{await browser.close()}
