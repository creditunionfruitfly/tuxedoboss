// Replay the terrace approach and turns in the built game with film wear off.
// Measure the image itself, tracking points on the ground as the camera turns.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium,webkit} from 'playwright'
import {PerspectiveCamera,Vector3} from 'three'
import {roofCamera} from '../src/hat/camera.js'
import {roofDoor} from '../src/hat/routes.js'

const url=process.env.PLAY_URL||pathToFileURL(resolve('dist/index.html')).href
const out=process.argv[2]
if(out)mkdirSync(out,{recursive:true})
const width=1324,height=780,k=Math.sqrt(1650000/(width*height))
const lens=new PerspectiveCamera(61,Math.floor(width*k)/Math.floor(height*k),.07,300)
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({channel:'chromium',
  args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    let draw,t=0
    window.requestAnimationFrame=f=>{draw=f;return 1}
    window.project=n=>{
      while(n>0){
        const d=Math.min(n,3)
        draw((t+=d)*1000/24)
        n-=d
      }
    }
  })
  const tick=n=>page.evaluate(n=>window.project(n),n)
  const click=id=>page.locator('[data-do="'+id+'"]:visible').first().click()
  const use=()=>page.keyboard.press('e')
  const move=async(key,n)=>{await page.keyboard.down(key);await tick(n);await page.keyboard.up(key)}
  await page.goto(url)
  await click('mute');await click('start');await click('high');await tick(1);await tick(20)
  await use();await tick(2);await move('w',32)
  await use();await click('route-to3');await tick(410)
  await move('s',32);await use();await tick(2)
  assert.match(await page.locator('#prompt').textContent(),/Enter Roof gallery/)
  assert.ok(await page.locator('#scene').isVisible())
  await move('w',13);await move('a',17)
  const pace=5.7/24
  const pose={x:roofDoor.x,z:roofDoor.z+13*pace,yaw:Math.PI-17*.094}
  const rows=[]
  async function inspect(){
    const v=roofCamera(pose)
    lens.position.set(v.x,v.y,v.z);lens.lookAt(v.tx,v.ty,v.tz);lens.updateMatrixWorld()
    function point(x,z){
      const p=new Vector3(x,42.0405,z).project(lens)
      const u=Math.floor((p.x+1)*width/2),w=Math.floor((1-p.y)*height/2)
      // Skip hidden samples, the HUD and the central silhouette of Blackie.
      if(Math.abs(p.z)>=1||u<165||u>=width-165||w<105||w>=height-115)return null
      if(w>height*.43&&Math.abs(u-width/2)<112)return null
      return [u,w]
    }
    // Both sides of the former seam at x=17.79 now belong to one material.
    const pairs=[15.45,15.8,16.15,16.5,16.85,17.2].map(z=>[point(17.69,z),point(17.89,z)])
    const path=out?out+'/'+String(rows.length).padStart(3,'0')+'.png':undefined
    const png=await page.screenshot({path,scale:'css',type:'png'})
    const row=await page.evaluate(async({image,pairs})=>{
      const img=new Image()
      img.src='data:image/png;base64,'+image
      await img.decode()
      const canvas=document.createElement('canvas')
      canvas.width=img.width;canvas.height=img.height
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      ctx.drawImage(img,0,0)
      function mean([x,y]){
        const {data}=ctx.getImageData(x-2,y-2,5,5)
        let sum=0
        for(let i=0;i<data.length;i+=4)sum+=data[i]
        return sum/25
      }
      return pairs.map(([a,b])=>a&&b?mean(a)-mean(b):null)
    },{image:png.toString('base64'),pairs})
    rows.push(row)
  }
  await inspect()
  for(const [key,n] of [['w',22],['s',14],['d',10],['a',15],['d',5],['w',15],['a',16],['w',12],['d',33],['w',17]]){
    await page.keyboard.down(key)
    for(let i=0;i<n;i++){
      await tick(1)
      if(key==='a'||key==='d')pose.yaw+=key==='d'?.094:-.094
      else{
        const step=key==='w'?pace:-pace
        pose.x+=Math.sin(pose.yaw)*step
        pose.z-=Math.cos(pose.yaw)*step
      }
      await inspect()
    }
    await page.keyboard.up(key)
  }
  assert.deepEqual(errors,[])
  const contrasts=rows.flat().filter(Number.isFinite).map(Math.abs),changes=[]
  for(let i=1;i<rows.length;i++)rows[i].forEach((v,j)=>{
    const prev=rows[i-1][j]
    if(v!==null&&prev!==null)changes.push(Math.abs(v-prev))
  })
  const seam=Math.max(...contrasts),jump=Math.max(...changes)
  console.log(browser.version(),{frames:rows.length,pairs:contrasts.length,comparisons:changes.length,seam,jump})
  assert.ok(contrasts.length>380&&changes.length>340)
  assert.ok(seam<5&&jump<6,'visible seam or flicker on the Hat Check crossing')
}finally{await browser.close()}
