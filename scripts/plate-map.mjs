// Derive the plate from the same measured axes, addresses and rooftop indices as play.
import {writeFileSync} from 'node:fs'
import {blocks,venues,depot,create} from '../src/sim.js'
import {doors} from '../src/hat/routes.js'
import {avenues,streets,extensions,elevated,stops,places} from '../src/loop/grid.js'
import {east,south} from '../src/loop/measurements.js'
const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1100" viewBox="0 0 1440 1100" role="img" aria-label="Loop field guide. Forty-nine blocks, sixteen ladders, the elevated circuit and four Madison stops.">']
const rect=(x,y,w,h,c)=>parts.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>')
const type=(x,y,s,size=19,anchor='start',font='Georgia,serif',color='#222')=>parts.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" text-anchor="'+anchor+'" font-family="'+font+'">'+s+'</text>')
const k=2.85,X=x=>732+x*k,Y=z=>369+z*k
rect(0,0,1440,1100,'#efefef')
for(const a of [15,23])parts.push('<rect x="'+a+'" y="'+a+'" width="'+(1440-2*a)+'" height="'+(1100-2*a)+'" stroke="#333" stroke-width="'+(a===15?2:1)+'" fill="none"/>')
type(58,76,'THE   LOOP     /     PRINT   ROOM',31)
type(1380,74,'PROJECT TALKIE     •     CHICAGO     1928',17,'end','sans-serif')
rect(55,91,1330,2,'#333')
for(let i=0;i<8;i++){
  type(X(east[i]),129,avenues[i],18,'middle')
  type(119,Y(south[i])+5,streets[i],14,'end')
  rect(X(east[i])-.5,145,1,836,'#bdbdbd');rect(132,Y(south[i])-.5,822,1,'#bdbdbd')
}
for(const b of extensions)rect(X(b.x-b.w/2),Y(b.z-b.d/2),b.w*k,b.d*k,'#d4d4d4')
for(const b of blocks){
  rect(X(b.x-12),Y(b.z-12),24*k,24*k,b.i===10?'#555':'#bfbfbf')
  type(X(b.x),Y(b.z)+4,b.h+' m',14,'middle','sans-serif',b.i===10?'#fff':'#444')
  for(let j=-1;j<=1;j++)rect(X(b.x)-7,Y(b.ladder.z)+j*3,14,1.7,'#111')
}
const rail=Array.from({length:Math.ceil(elevated.length/2)},(_,i)=>{
  const a=elevated.at(i*2)
  return X(a.x).toFixed(1)+','+Y(a.z).toFixed(1)
}).join(' ')
parts.push('<polygon points="'+rail+'" fill="none" stroke="#323232" stroke-width="6" stroke-dasharray="6 4"/>')
for(const d of doors){
  rect(X(d.x)-5,Y(d.z)-5,10,10,'#fff')
  rect(X(d.x)-3,Y(d.z)-3,6,6,'#111')
}
type(X(-17),Y(-10),'Motor',12,'middle')
type(X(-18),Y(13),'Finch',12,'middle')
type(X(13),Y(12),'Lobby',11,'middle','Georgia','#fff')
type(X(24),Y(12),'Ship',11,'middle','Georgia','#fff')
function token(x,y,id,r=13){
  parts.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="#eee" stroke-width="1.5" fill="#171717"/>')
  type(x,y+5,id,14,'middle','sans-serif','#fff')
}
for(const d of [-1,1])rect(X(-194),Y(36)+d*2,188*k,1.75,'#171717')
for(const p of stops){
  token(X(p.x),Y(36),'28')
  type(X(p.center),Y(30),p.name,14,'middle')
}
const entries=[[create(),'S','Start on State','The Boss’s sedan is ahead.'],
  [venues[0],'1','The Velvet Paw','Enter on State. Ask for Alma.'],
  [venues[1],'2','The High Hat','Lift, stairs or escape.'],
  [venues[2],'3','The Blind Canary','Meet beneath the tracks.'],
  [depot,'P','The Print Room','Freight, leases and night refills.'],
  ...places.slice(4,9).map((p,i)=>[p,'ABCDE'[i],p.name,['Franklin · $2, cab to Madison.',
    'Adams · $3, cab to the Canary.','LaSalle south of Randolph.','On Wells under the elevated.','Printing depot west of State.'][i]]),
  [doors.find(d=>d.room==='finch'),'F','Finch Rooms','State · $1, cab to the High Hat.']]
for(const [i,[v,id,name,hint]] of entries.entries()){
  const y=148+i*65
  token(X(v.x)+(id==='S'?7:id==='P'?-7:id==='F'?-7:0),Y(v.z),id,11)
  token(1016,y,id)
  type(1043,y+5,name,23);type(1043,y+29,hint,16,'start','sans-serif','#555')
}
type(1002,902,'▪    Walk-in door      ≡    Roof ladder',20)
type(1002,935,'┄┄  Elevated circuit',20)
type(1002,968,'═   Madison line   /   28   Stop',20)
rect(55,1006,1330,1,'#777')
type(60,1044,'NORTH IS UP    /    BLOCKS COMPRESSED    /    HEIGHTS IN GAME METRES    /    FICTIONAL ADDRESSES',15,'start','sans-serif')
type(1378,1044,'Plate 04',18,'end');parts.push('</svg>')
writeFileSync('art/loop.svg',parts.join('\n')+'\n')
