// Diagnostic only. Measure WebGL submissions at wall-clock speed with the production loop.
import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chromium',args:process.platform==='darwin'?
  ['--use-gl=angle','--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
try{
  for(const viewport of [{width:1280,height:720},{width:390,height:844}]){
    const page=await browser.newPage({viewport})
    await page.addInitScript(()=>{
      const gl=WebGL2RenderingContext.prototype
      let draws=0,triangles=0
      window.framesSeen=[]
      for(const key of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){
        const original=gl[key]
        gl[key]=function(...args){
          const value=original.apply(this,args)
          const count=args[key.startsWith('drawElements')?1:2]
          draws++
          if(args[0]===this.TRIANGLES)triangles+=count/3*(key.endsWith('Instanced')?args.at(-1):1)
          if(count===6&&this.getParameter(this.DRAW_FRAMEBUFFER_BINDING)===null){
            framesSeen.push({ms:performance.now(),draws,triangles})
            draws=triangles=0
          }
          return value
        }
      }
    })
    const click=key=>page.locator('[data-do="'+key+'"]:visible').first().click()
    const measure=async scene=>{
      await page.waitForTimeout(700)
      await page.evaluate(()=>{window.framesSeen=[]})
      await page.waitForTimeout(4200)
      const frames=await page.evaluate(()=>window.framesSeen)
      assert.ok(frames.length>2)
      const delta=frames.slice(1).map((f,i)=>f.ms-frames[i].ms).sort((a,b)=>a-b)
      console.log({scene,width:viewport.width,
        submissionsPerSecond:+(1000*delta.length/(frames.at(-1).ms-frames[0].ms)).toFixed(2),
        p95GapMs:+delta[Math.floor(.95*delta.length)].toFixed(2),
        peakDraws:Math.max(...frames.map(f=>f.draws)),
        peakTriangles:Math.max(...frames.map(f=>f.triangles))})
    }
    await page.goto(pathToFileURL(resolve('dist/index.html')).href)
    await click('mute')
    await click('start')
    await page.locator('[data-do="play"]:visible').first().waitFor()
    await measure('Loan')
    await click('play')
    await measure('State')
    await page.reload()
    await click('mute')
    await click('start')
    await click('district')
    await page.waitForFunction(()=>document.getElementById('prompt').textContent.includes('Madison · State'))
    await page.keyboard.press('e')
    await page.locator('[data-do$="-ride-3"]').click()
    await measure('Madison')
    await page.close()
  }
}finally{await browser.close()}
