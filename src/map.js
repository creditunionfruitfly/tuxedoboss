import {solids,counter,exit} from './velvet/room.js'
import {blocks,avenues,streets,target,venues} from './sim.js'
export function drawMap(canvas,s,big=false){
  if(big){
    const w=Math.floor(innerWidth*devicePixelRatio),h=Math.floor(innerHeight*devicePixelRatio)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  }
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  ctx.fillStyle='#131313';ctx.fillRect(0,0,w,h)
  if(s.room)return clubMap(ctx,s,w,h,big)
  const k=big?Math.min(w,h)*.78/180:w/162
  ctx.save();ctx.translate(w/2,h/2+(big?h*.03:0));ctx.scale(k,k)
  function text(str,x,z,n=5,color='#fff'){
    ctx.fillStyle=color;ctx.font='bold '+n+'px Georgia';ctx.textAlign='center';ctx.fillText(str,x,z)
  }
  function dot(p,size,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(p.x,p.z,size,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#505050';ctx.fillRect(-78,-78,156,156)
  for(const b of blocks){
    ctx.fillStyle=s.roof===b.i?'#888':'#202020';ctx.fillRect(b.x-12,b.z-12,24,24)
    ctx.lineWidth=.6;ctx.strokeStyle='#999';ctx.strokeRect(b.x-11,b.z-11,22,22)
    if(big){text(b.h+' m',b.x,b.z+1,3.5,'#bfbfbf');text('≡',b.ladder.x,b.ladder.z+1,6)}
  }
  if(big){
    avenues.forEach((a,i)=>text(a,(i-2)*36,-82,5))
    streets.forEach((a,i)=>text(a,0,(i-2)*36+1.5,4,'#d3d3d3'))
  }
  for(let i=0;i<venues.length;i++){
    const v=venues[i];dot(v,2.4,s.orders[i]?'#777':'#bbb')
    if(big)text(['Paw','Hat','Canary'][i],v.x,v.z-3,4.6)
  }
  const v=target(s)
  ctx.strokeStyle='#fff';ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(v.x,v.z,5+Math.sin(s.frame*.17),0,7);ctx.stroke()
  text('N',-64,-64,8);text('◆',v.x,v.z+2,6)
  if(!s.driving){ctx.fillStyle='#ccc';ctx.fillRect(s.car.x-1.9,s.car.z-3,3.8,6)}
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
