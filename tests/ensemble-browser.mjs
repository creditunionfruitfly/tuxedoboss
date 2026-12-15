// Exercise the built picture through public controls. No scene injection or teleports.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const out=process.argv[2]||'.talkie/ensemble/screen'
mkdirSync(out,{recursive:true})
const url=process.env.PLAY_URL||pathToFileURL(resolve('dist/index.html')).href
const browser=await chromium.launch({channel:'chromium',args:process.platform==='darwin'
  ?['--use-gl=angle','--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
try{
  for(const ending of ['press','boss','chorus']){
    const viewport=ending==='boss'?{width:390,height:844}:ending==='chorus'?{width:844,height:390}:{width:1280,height:720}
    const page=await browser.newPage({viewport,reducedMotion:'reduce'})
    page.setDefaultTimeout(8000)
    const requests=[],errors=[]
    page.on('request',r=>requests.push(r.url().slice(0,100)))
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text().slice(0,200))})
    await page.addInitScript(()=>{
      let render,ms=0
      window.requestAnimationFrame=cb=>{render=cb;return 1}
      window.roll=n=>{
        while(n>0){
          const ticks=Math.min(n,5)
          render(ms+=ticks*1000/24)
          n-=ticks
        }
      }
    })
    const opened=Date.now()
    await page.goto(url)
    await page.context().setOffline(true)
    const click=id=>page.locator('[data-do="'+id+'"]:visible').first().click()
    const roll=n=>page.evaluate(n=>window.roll(n),n)
    const log=async(tag,n=0)=>{
      await roll(n)
      const info=await page.evaluate(()=>({
        title:document.querySelector('#card h2')?.textContent,
        action:document.getElementById('prompt').textContent,
        cash:document.getElementById('money').textContent,
        stage:document.getElementById('scene').getBoundingClientRect().width,
        flat:!document.getElementById('chart').hidden
      }))
      assert.ok(!info.flat&&info.stage>250,JSON.stringify({info,errors}))
      console.log(ending,tag,info.action,info.cash,info.title)
      await page.screenshot({path:out+'/'+ending+'-'+tag+'.png'})
      return info
    }
    const key=async(k,n,avoid=false)=>{
      await page.keyboard.down(k)
      while(n>0){
        if(avoid)await page.keyboard.press('Space')
        await roll(Math.min(44,n))
        n-=44
      }
      await page.keyboard.up(k)
    }
    const use=()=>page.keyboard.press('e')
    await click('mute')
    await click('art')
    await click('screen')
    await page.locator('#player').waitFor()
    console.log('Local navigation through first screen test, ms',Date.now()-opened)
    const select=(id,value)=>page.selectOption('#'+id,value)
    const scrub=(id,value)=>page.locator('#'+id).evaluate((input,t)=>{
      input.value=t
      input.dispatchEvent(new Event('input'))
    },value)
    const study=async tag=>page.screenshot({path:out+'/'+ending+'-'+tag+'.png'})
    await select('lens','Portrait')
    await study('eyes')
    await select('lens','Full figure')
    await select('action','Run')
    await scrub('tick',4)
    await scrub('angle',36)
    await study('run')
    assert.match(await page.textContent('#counter'),/4 \/ 16/)
    await select('player','the-boss')
    await select('action','Sneer')
    await scrub('tick',19)
    await scrub('angle',-24)
    await study('sneer')
    if(ending==='press'){
      const count=await page.evaluate(()=>{
        const player=document.querySelector('#player')
        const action=document.querySelector('#action')
        let n=0
        for(const item of player.options){
          player.value=item.value
          player.onchange()
          for(const opt of action.options){
            action.value=opt.value
            action.onchange()
            ++n
          }
        }
        return n
      })
      console.log('Screened',count,'clips')
      assert.equal(count,113)
    }
    await page.keyboard.press('Escape')
    await click('front')
    await click('start')
    await page.locator('[data-do="play"]:visible').first().waitFor()
    await log('loan',24)
    await click('play')
    await roll(1)
    await key('r',17)
    await key('w',154)
    assert.match((await log('door')).action,/Enter/)
    await use()
    await key('d',15)
    await key('w',36)
    await key('a',15)
    await roll(6)
    await use()
    await log('alma',27)
    await click('give')
    await roll(1)
    await log('trade',11)
    await roll(19)
    await log('book',28)
    await click(ending==='press'?'copy':'quiet')
    await roll(1)
    await key('a',15)
    await key('s',36)
    await key('d',15)
    await use()
    await key('d',17)
    await key('s',146,true)
    await key('r',84,true)
    await key('s',50,true)
    assert.match((await log('ladder')).action,/Climb up/)
    await use()
    await log('ascent',59)
    await roll(67)
    await key('w',65)
    assert.match((await log('roof')).action,/Deliver/)
    await use()
    assert.match((await log('roof-drop',12)).cash,/1 tin.*\$8/)
    await roll(15)
    await key('s',65)
    await use()
    await roll(126)
    await key('w',22)
    await key('r',84,true)
    await key('w',67,true)
    assert.match((await log('canary')).action,/Knock/)
    await use()
    await log('decision',39)
    assert.equal(await page.locator('[data-do="press"]').count(),ending==='press'?1:0)
    await click(ending)
    const curtain=await log('curtain',ending==='press'?61:29)
    assert.equal(curtain.title,{boss:'A Seat at the Table',chorus:'The House Wins',press:'Extra! Extra!'}[ending])
    if(ending==='press'){
      await click('free')
      assert.match((await log('night',3)).cash,/0 tins/)
      await click('book')
      await page.locator('[data-do^="book-"][data-do$="-river"]').click()
      await page.locator('[data-do^="river-"][data-do$="-continue"]').click()
    }else await click('nextReel')
    assert.match((await log('river',3)).cash,/0 tins/)
    assert.match(await page.locator('#goal').textContent(),/Ticket Office/)
    await page.keyboard.press('Escape')
    await click('saveCampaign')
    assert.match(await page.locator('#card').textContent(),/Campaign saved/)
    await click('play')
    await roll(1)
    if(ending==='press'){
      await page.keyboard.press('Escape')
      await click('confirm')
      await click('front')
      await click('start')
      await click('play')
      await roll(1)
      await click('ledger')
      await click('hire0')
      await key('r',17)
      await key('w',154)
      await use()
      await roll(321)
      const serving=await log('newsboy')
      assert.match(serving.cash,/2 tins.*\$1/)
      await roll(13)
      assert.equal((await log('hired',10)).title,'Pip, the newsboy')
      await click('copy')
      await roll(2)
      assert.match((await log('receipt')).cash,/2 tins.*\$4/)
    }
    assert.deepEqual(errors,[])
    assert.equal(requests.length,1)
    await page.close()
  }
}finally{await browser.close()}
