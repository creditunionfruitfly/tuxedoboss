// Two separate browser processes share only a disposable, test-owned profile.
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const profile=mkdtempSync(join(tmpdir(),'talkie-print-'))
const url=process.env.PLAY_URL||pathToFileURL(resolve('dist/index.html')).href
for(const resume of [false,true]){
  const context=await chromium.launchPersistentContext(profile,{channel:'chromium',reducedMotion:'reduce',
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
  try{
    const p=context.pages()[0],errors=[]
    p.setDefaultTimeout(15000)
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(url)
    const click=id=>p.locator('[data-do="'+id+'"]:visible').first().click()
    const pick=id=>p.locator('[data-do^="print-"][data-do$="-'+id+'"]:visible').first().click()
    await click('mute')
    if(!resume){
      await click('start');await click('printStart')
      await click('office')
      for(const id of ['news','copy','rent','offer-0','sign-finch-0','back'])await pick(id)
      await click('office')
      for(const id of ['board','runner-0','quote-0-0','send-0-0-0','back'])await pick(id)
      await click('pause');await click('saveCampaign')
      assert.match(await p.locator('#card').textContent(),/Campaign saved/)
    }else{
      await click('loadCampaign')
      await p.waitForFunction(()=>document.getElementById('feedback').textContent.includes('Dot'))
      assert.match(await p.locator('#money').textContent(),/\$0/)
      await click('office')
      await pick('rent')
      assert.match(await p.locator('#card').textContent(),/Finch Rooms.*Key 1/)
      await pick('taxi-home')
      await p.waitForFunction(()=>document.getElementById('goal').textContent==='Finch Rooms'&&
        document.getElementById('prompt').textContent.includes('Lease & travel'))
      await click('office');await pick('board')
      await p.waitForFunction(()=>document.getElementById('tape')?.textContent.includes('$3'),null,{timeout:45000})
      await pick('log')
      assert.match(await p.locator('#card').textContent(),/PR-0001.*1 paid/)
    }
    assert.deepEqual(errors,[])
  }finally{await context.close()}
}
console.log('Restart passed across two browser processes · lease, live freight and one slip')
