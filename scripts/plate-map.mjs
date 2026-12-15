// Draw the same x/z game space used by the projector, including rooftop access.
import {doors} from '../src/hat/routes.js'
import {writeFileSync} from 'node:fs'
import {avenues,streets,blocks,venues,depot,create} from '../src/sim.js'
const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="870" viewBox="0 0 1200 870" role="img" aria-label="Diagram of the playable Loop with five avenues and five cross streets, three clubs and ladders">']
const rect=(x,y,w,h,c)=>parts.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>')
const type=(x,y,s,size=19,anchor='start',font='Georgia,serif',color='#222')=>parts.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" text-anchor="'+anchor+'" font-family="'+font+'">'+s+'</text>')
const X=x=>440+x*4.28,Y=z=>459+z*4.28
rect(0,0,1200,870,'#eee');rect(14,14,1172,842,'none')
parts.push('<rect x="15" y="15" width="1170" height="840" stroke="#333" stroke-width="2" fill="none"/><rect x="23" y="23" width="1154" height="824" stroke="#333" fill="none"/>')
type(58,76,'THE   LOOP     /     REEL   I',31);type(1144,74,'PROJECT TALKIE     •     CHICAGO     1928',17,'end','sans-serif')
rect(55,91,1090,2,'#333')
for(let i=-2;i<3;i++){
  type(X(i*36),127,avenues[i+2],18,'middle')
  type(114,Y(i*36)+5,streets[i+2],13,'end')
  rect(X(i*36)-.5,151,1,616,'#aaa');rect(132,Y(i*36)-.5,616,1,'#aaa')
}
for(let i=-1;i<=1;i+=2)rect(X(36)+i*4,144,2,630,'#444')
for(let y=144;y<775;y+=10)rect(X(36)-7,y,16,2,'#444')
for(const b of blocks){
  rect(X(b.x)-51,Y(b.z)-51,102,102,b.i===10?'#666':'#c7c7c7')
  type(X(b.x),Y(b.z)+4,b.h+' m',15,'middle','sans-serif',b.i===10?'#fff':'#444')
  for(let k=-1;k<=1;k++)rect(X(b.x)-8,Y(b.ladder.z)+k*4,16,2,'#111')
}
for(const d of doors){
  rect(X(d.x)-5,Y(d.z)-5,10,10,'#fff')
  rect(X(d.x)-3,Y(d.z)-3,6,6,'#111')
}
type(X(-16),Y(-11),'Motor',13,'middle')
type(X(-18),Y(12),'Finch',13,'middle')
type(X(12),Y(11),'Lobby',12,'middle','Georgia','#fff')
type(X(24),Y(11),'Ship',12,'middle','Georgia','#fff')
const places=[[create(),'S','Start on State','The Boss’s sedan is ahead.'],[venues[0],'1','The Velvet Paw','Enter on State. Ask for Alma.'],[venues[1],'2','The High Hat','Lift, stairs or escape.'],[venues[2],'3','The Blind Canary','Meet beneath the tracks.'],[depot,'P','The print shop','Night run refills.']]
for(const [i,[v,id,name,hint]] of places.entries()){
  const y=189+i*105
  for(const [x,z] of [[X(v.x)+(id==='S'?8:id==='P'?-8:0),Y(v.z)],[833,y]]){
    parts.push('<circle cx="'+x+'" cy="'+z+'" r="13" stroke="#eee" stroke-width="1.5" fill="#171717"/>')
    type(x,z+5,id,15,'middle','sans-serif','#fff')
  }
  type(862,y+5,name,24);type(862,y+32,hint,16,'start','sans-serif','#555')
}
type(819,665,'▪    Walk-in address',21)
type(819,698,'≡    North-wall ladder',21);type(819,731,'║   Wabash elevated',21)
rect(55,792,1090,1,'#777');type(60,824,'NORTH IS UP    /    BLOCKS COMPRESSED    /    HEIGHTS IN GAME METRES',15,'start','sans-serif')
type(1142,824,'Plate 02',18,'end');parts.push('</svg>')
writeFileSync('art/loop.svg',parts.join('\n')+'\n')
