import {inside,roomName} from './print/homes.js'
import {runnerPosition,order,names,shop} from './print/dispatch.js'
import {bounds,elevated,extensions,places,stops} from './loop/grid.js'
import {east,south} from './loop/measurements.js'
import {cars} from './loop/motion.js'
import {special,doors,roomSpots} from './hat/routes.js'
import {scenery} from './hat/camera.js'
import {levels} from './hat/lift.js'
import {solids,counter,exit} from './velvet/room.js'
import {blocks,avenues,streets,target,venues} from './sim.js'
export function drawMap(canvas,s,big=false){
  const ratio=globalThis.devicePixelRatio||1
  if(big&&globalThis.innerWidth){
    const w=Math.floor(innerWidth*ratio),h=Math.floor(innerHeight*ratio)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  }
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  ctx.fillStyle='#131313';ctx.fillRect(0,0,w,h)
  if(special(s)||inside(s))return insideMap(ctx,s,w,h)
  if(big&&s.roof===10)return terraceMap(ctx,s,w,h)
  if(s.room)return clubMap(ctx,s,w,h,big)
  const {left,right,top,bottom}=bounds
  const k=big?Math.min(w/367,h/(w<h?456:h/ratio<550?442:394)):w/118
  ctx.save();ctx.translate(w/2,h*(big&&w<h?.493:.5));ctx.scale(k,k)
  ctx.translate(big?-(left+right)/2-9:-s.x,big?-(top+bottom)/2+3:-s.z)
  function text(str,x,z,n=5,color='#fff',max=44){
    ctx.fillStyle=color;ctx.font='bold '+n+'px Georgia';ctx.textAlign='center';ctx.fillText(str,x,z,max)
  }
  function dot(p,size,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(p.x,p.z,size,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#575757';ctx.fillRect(left,top,right-left,bottom-top)
  for(const b of extensions){
    ctx.fillStyle='#242424';ctx.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
  }
  for(const b of blocks){
    ctx.fillStyle=s.roof===b.i?'#888':'#1c1c1c';ctx.fillRect(b.x-12,b.z-12,24,24)
    ctx.lineWidth=.6;ctx.strokeStyle='#999';ctx.strokeRect(b.x-11,b.z-11,22,22)
    if(big){
      if(![5,6,9,10].includes(b.i))text(b.h+' m',b.x,b.z+1.6,5,'#bfbfbf')
      text('≡',b.ladder.x,b.ladder.z+1.3,6)
    }
  }
  ctx.lineWidth=1.55;ctx.strokeStyle='#bfbfbf';ctx.setLineDash([2.9,1.8]);ctx.beginPath()
  for(let i=0;i<elevated.length;i+=2){
    const a=elevated.at(i)
    ctx.lineTo(a.x,a.z)
  }
  ctx.closePath();ctx.stroke();ctx.setLineDash([])
  dot(elevated.at(s.frame*.49),1.95,'#e1e1e1')
  ctx.strokeStyle='#dedede';ctx.lineWidth=1.2;ctx.beginPath()
  ctx.moveTo(-194,36);ctx.lineTo(-6,36);ctx.stroke()
  for(const p of stops){
    dot(p,2.35,'#fff')
    if(big)text(p.name,p.center,49,6,'#fff',25)
  }
  const t=s.loop.tram
  ctx.fillStyle='#111';ctx.fillRect(t.x-7.6,33.6,15.2,4.8)
  ctx.fillStyle='#fff';ctx.fillRect(t.x-6.8,34.3,13.6,3.4)
  if(big){
    avenues.forEach((a,i)=>text(a,east[i],top-6,8.1,'#fff',31))
    streets.forEach((a,i)=>text(a,right+20,south[i]+2,8.1,'#ddd',35))
    for(const a of places.slice(4,9)){
      dot(a,2.15,'#eee')
      text(({hotel:'Clarion',flats:'Flats',depot:'Depot'})[a.id]||a.name,
        a.x+(a.x<-100?17:0),a.z+(a.id==='depot'?-8:a.id==='flats'?9:2),6,'#fff',26)
    }
    text('N ↑',left+8,bottom+10,7)
    if(w/ratio>=360)text('28    MADISON     ━━━       /       ELEVATED    ┄┄┄',(right+left)/2,bottom+10,6,'#ccc',225)
  }
  for(let i=0;i<venues.length;i++){
    const v=venues[i];dot(v,2.4,s.orders[i]?'#777':'#bbb')
    if(big)text(['Paw','Hat','Canary'][i],[15,18,18][i],[-24,24,-14][i],6,'#fff',21)
  }
  for(const d of doors)text('▣',d.x,d.z+1.2,4)
  if(big){
    text('Motor',-18,-12,5.5)
    text('Finch',-18,16,5.5)
    text('Lobby',18,14,5.4)
  }else text('N',s.x-50,s.z-48,7)
  function car(a,c){
    ctx.save();ctx.translate(a.x,a.z);ctx.rotate(a.yaw)
    ctx.fillStyle=c;ctx.fillRect(-1.52,-2.4,3.04,4.8)
    ctx.restore()
  }
  for(const m of s.loop.traffic)car(cars[m.path].at(m.m),'#151515')
  for(const v of Object.values(s.loop.garage.parked))car(v,'#aaa')
  if(!s.driving)car(s.car,'#eee')
  if(s.print){
    dot(shop,2.1,'#fff')
    if(big)text('Press',-18,4,5.5)
    for(const [i,a] of s.print.runners.entries())if(a.ticket){
      const pos=runnerPosition(s.print,order(s.print,a.ticket))
      dot(pos,3.5,'#fff');text(names[i][0],pos.x,pos.z+1.7,5,'#111')
    }
  }
  const v=target(s)
  ctx.strokeStyle='#fff';ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(v.x,v.z,5+Math.sin(s.frame*.17),0,7);ctx.stroke()
  text('◆',v.x,v.z+2,6)
  for(const r of s.rivals)if(!r.down)text('×',r.x,r.z+2,8,'#eee')
  ctx.translate(s.x,s.z);ctx.rotate(s.yaw)
  ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4.5,4);ctx.lineTo(0,2.3);ctx.lineTo(-4.5,4);ctx.closePath()
  ctx.fillStyle='#fff';ctx.strokeStyle='#111';ctx.lineWidth=1.15;ctx.stroke();ctx.fill();ctx.restore()
}

function clubMap(ctx,s,w,h,big){
  const scale=big?Math.min(w/12,h/15):w/12
  ctx.save()
  ctx.translate(w/2,h/2)
  ctx.scale(scale,scale)
  const fill=(color,x,z,w,h)=>{
    ctx.fillStyle=color
    ctx.fillRect(x-w/2,z-h/2,w,h)
  }
  const text=(label,x,z,size=.5)=>{
    ctx.fillStyle='#fff';ctx.textAlign='center'
    ctx.font='bold '+size+'px Georgia'
    ctx.fillText(label,x,z+size*.32)
  }
  fill('#eee',0,0,11.15,10.15)
  fill('#595959',0,0,11,10)
  for(const b of solids)fill('#202020',b.x,b.z,b.w,b.d)
  for(const x of [-4.45,4.45]){
    for(const z of [-1.5,1.35]){
      ctx.fillStyle='#888';ctx.beginPath();ctx.arc(x,z,.49,0,7);ctx.fill()
    }
  }
  text('ALMA  BELL',0,-4,.69)
  fill('#222',0,exit.z,2.8,.94);text('EXIT',0,exit.z,.66)
  if(big)text('HAT CHECK',0,-.87,.42)
  const t=s.act?.t||0,spin=s.act?.kind==='spin',trade=s.act?.kind==='trade'
  ctx.save()
  ctx.rotate(-Math.PI*(s.gag==='spin'?1:spin?Math.min(1,Math.max(0,(t-6)/10)):0))
  fill('#bbb',0,0,2.56,.11)
  for(const side of [-1,1]){
    const x=side*1.28,c=side<0?'#fff':'#111'
    const y=s.act?.kind==='bypass'?-.36*Math.sin(Math.PI*t/18):0
    fill('#999',x,y,.94,.62)
    fill(c,x,y,.79,.52);fill(c,x,y+.23,1,.13)
  }
  ctx.restore()
  const goal=target(s)
  if(!trade)text('◆',goal.x,goal.z+(goal.z===counter.z?0:-.82),.55)
  if(trade)text(t<14?'TIN':'$3',0,-2.78-.6*Math.sin(t/30*Math.PI),.47)
  ctx.translate(s.x,s.z);ctx.rotate(s.yaw)
  ctx.beginPath();ctx.moveTo(0,-.57);ctx.lineTo(.44,.4);ctx.lineTo(0,.26);ctx.lineTo(-.44,.4);ctx.closePath()
  ctx.strokeStyle='#111';ctx.lineWidth=.12;ctx.stroke();ctx.fillStyle='#fff';ctx.fill()
  ctx.restore()
}

function insideMap(g,s,w,h){
  g.save()
  g.translate(w*.5,h*.53)
  const k=Math.min(w/14,h/15)
  g.scale(k,k)
  function label(str,x,z,n=.44){
    g.fillStyle='#fff';g.textAlign='center';g.font='bold '+n+'px Georgia'
    g.fillText(str,x,z+n*.33)
  }
  g.fillStyle='#888';g.fillRect(-6.36,-4.4,12.72,8.8)
  g.fillStyle='#424242';g.fillRect(-6.3,-4.34,12.6,8.68)
  if(s.room==='hat'){
    for(const i of [-1,1]){
      g.fillStyle='#252525';g.fillRect(5.97*i-.55,.08,1.1,1.84)
    }
    for(let i=0;i<4;i++)label((s.high.floor===i?'◆ ':'')+levels[i],(i-1.5)*3.3,-5,.45)
  }else for(const i of [-1,1]){
    g.fillStyle='#191919';g.fillRect(4.9*i-1.42,-4.3,2.84,6.15)
  }
  if(inside(s)){
    label(roomName(s),0,-5,.62)
    label(s.room==='press'?'TYPE':'BED',-4.65,-1)
    label(s.room==='press'?'PRESS':'CAB',4.65,-1)
    label(s.room==='press'?'DISPATCH':'LEASE',0,-3.45,.56)
    label('EXIT',0,3.82,.52)
  }else for(const p of roomSpots(s)){
    const name={stairs:'STAIRS',lift:'LIFT',escape:'ESCAPE',desk:'DESK',ship:'SHIPPING',door:'EXIT',finch:'BELL',motor:'BOARD'}[p.id]
    g.fillStyle='#171717';g.fillRect(p.x-1.6,p.z-1.24,3.2,.78)
    label(name,p.x,p.z-.87)
  }
  const t=target(s)
  label('◆',t.x+.68,t.z,.45)
  if(s.high.stairs||s.high.lift.waiting){
    const y=s.y/42
    g.fillStyle='#999';g.fillRect(-4,.35,8,.11)
    label(Math.round(s.y)+' m',0,-.44,.74);label('◆',8*y-4,.4,.58)
  }
  if(s.high.joke)label('♛',s.x+Math.sin(s.high.joke*.16)*2,s.z-.6,.85)
  g.translate(s.x,s.z);g.rotate(s.yaw);label('▲',0,0,.85);g.restore()
}

function terraceMap(g,s,w,h){
  const k=Math.min(w/27,h/37)
  g.save()
  g.translate(w/2,h/2)
  g.scale(k,k);g.translate(-18,-18)
  g.fillStyle='#777';g.fillRect(6,6,24,24)
  g.fillStyle='#4c4c4c';g.fillRect(16,7.5,4,17);g.fillRect(10.1,11,2.8,11)
  g.fillRect(11,15,6,2)
  g.fillStyle='#252525'
  for(const b of scenery)g.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
  function tag(name,x,z){
    g.fillStyle='#161616';g.fillRect(x-2.73,z-.74,5.46,1.48)
    g.fillStyle='#fff';g.textAlign='center';g.font='bold .88px Georgia'
    g.fillText(name,x,z+.28,4.94)
  }
  tag('Gallery',11.5,9.27);tag('Escape',18,6.63)
  tag('Hats',11.5,23.08);tag('High Hat',18,25.26)
  const t=target(s)
  g.strokeStyle='#fff';g.lineWidth=.14;g.beginPath();g.arc(t.x,t.z,1.26,0,Math.PI*2);g.stroke()
  g.translate(s.x,s.z);g.rotate(s.yaw)
  g.beginPath();g.moveTo(0,-.96);g.lineTo(.72,.74);g.lineTo(0,.42);g.lineTo(-.72,.74);g.closePath()
  g.strokeStyle='#111';g.fill();g.stroke()
  g.restore()
}
