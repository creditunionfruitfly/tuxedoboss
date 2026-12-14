import {blocks,avenues,streets,target,venues} from './sim.js'
export function drawMap(canvas,s,big=false){
  if(big){
    const w=Math.floor(innerWidth*devicePixelRatio),h=Math.floor(innerHeight*devicePixelRatio)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  }
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  ctx.fillStyle='#131313';ctx.fillRect(0,0,w,h)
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
