import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  for(const mobile of [false,true]){
    const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile})
    p.setDefaultTimeout(25000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await p.goto(process.env.PLAY_URL||pathToFileURL(resolve('dist/index.html')).href)
    const entry=p.url()
    assert.ok(await p.locator('#front [data-do="start"]').isVisible())
    assert.equal(await p.locator('#motor-review').count(),0)
    const click=async key=>p.locator('[data-do="'+key+'"]:visible').first().click()
    await click('art');await p.locator('#card img').evaluate(img=>img.decode());await click('front')
    await click('start');await click('play')
    await p.locator('#scene:visible').waitFor()
    await p.waitForFunction(()=>document.getElementById('goal').textContent==='The Velvet Paw')
    // Former camera comparison keys must never select a take or change pages.
    for(const key of ['0','1','2','3','4','h','.'])await p.keyboard.press(key)
    assert.equal(p.url(),entry)
    assert.equal(await p.locator('#motor-review').count(),0)
    assert.equal(await p.locator('#goal').textContent(),'The Velvet Paw')
    if(mobile)assert.ok(await p.locator('#stick').isVisible())
    await click('ledger');await click('hire1')
    await p.waitForFunction(()=>document.getElementById('money').textContent.includes('$1'))
    await click('map');await p.locator('#chart:visible').waitFor();await click('map')
    await click('pause');await click('wear');await click('play')
    await p.screenshot({path:mobile?'phone.png':'loop.png'})
    assert.deepEqual(errors,[])
    await p.close()
  }
}finally{await browser.close()}
