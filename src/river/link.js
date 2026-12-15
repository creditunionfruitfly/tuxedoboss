import * as T from 'three'
import {box,drum} from '../actors.js'
import {blackie} from '../velvet/blackie.js'
import {cargo,fixtures,group,plaque,topHat} from '../hat/scenery.js'
import {stairPose} from '../hat/stage.js'
import {lower} from './district.js'

// A cutaway through the drive, looking north. Street grade is the upper road.
const rise=-lower/32,run=.312
const side=(g,c,x,y,z,r,d=.06)=>{const o=drum(g,c,x,y,z,r,d);o.rotation.x=Math.PI/2;return o}
function beam(g,c,x,y,a,b,z,w,d=w){
  box(g,c,(x+a)/2,(y+b)/2,z,Math.hypot(a-x,b-y),w,d).rotation.z=Math.atan2(b-y,a-x)
}
function crate(g,x,y,z,size){
  const o=group(g,x,y,z)
  o.scale.setScalar(size)
  box(o,85,0,.5,0,.97,.98,.97)
  for(let i=0;i<5;i++)box(o,114+i*8,0,.114+i*.193,.494,.99,.18,.034)
  for(const d of [-1,1])box(o,66,d*.41,.5,.524,.066,.99,.033)
  beam(o,193,-.36,.12,.36,.89,.541,.086,.033)
}
function lamppost(g,x,y,z){
  for(const [at,h,r,c] of [[.16,.32,.205,51],[1.22,2.2,.082,42],[2.19,.18,.177,97],
    [2.52,.53,.183,252],[2.82,.12,.248,32],[2.93,.16,.088,146]])
    drum(g,c,x,y+at,z,r,h)
  for(const d of [-1,1])box(g,42,x+.125*d,y+2.54,z+.146,.023,.553,.037)
}
function waterfront(g){
  box(g,162,0,-1.89,-11.2,24,10.6,.16)
  side(g,244,-3.8,1.21,-11,.679)
  // Layered rooflines, ranks of lit sash windows and water tanks.
  for(let i=0;i<24;i++){
    const x=i-11.5,y=-1.79,h=1.19+((i*11+3)%13)*.147
    const tone=57+(i*13)%53
    box(g,tone,x,y+h/2,-10.43,.994,h,.54)
    box(g,44,x,y+h,-10.4,1.015,.082,.64)
    for(let k=0;k<3;k++)for(let j=0;j<h*3-1;j++){
      const lit=(j*17+k*7+i*3)%11<4
      box(g,lit?216:31,x+(k-1)*.275,y+.25+j*.328,-10.14,.134,.187,.046)
    }
    if(i%7===1){
      for(const d of [-1,1])box(g,48,x+.19*d,y+h+.21,-10.3,.041,.44,.051)
      drum(g,71,x,y+h+.56,-10.3,.268,.46)
      for(let j=0;j<4;j++)drum(g,40,x,y+h+.81+j*.052,-10.3,.319-.076*j,.054)
    }else if(i%3===0){
      box(g,70,x,y+h+.157,-10.39,.68,.31,.5)
      box(g,48,x,y+h+.39,-10.39,.44,.158,.4)
    }
  }
  // Moonlight on the far bank keeps the dark suit legible against the truss.
  box(g,158,0,-4.36,-8.98,23,2.47,.38)
  for(let i=-8;i<8;i++){
    const x=i*1.46
    box(g,104,x,-3.066,-8.9,1.45,.158,.57)
    beam(g,96,x,-3.04,x+.73,-2.38,-8.51,.076)
    beam(g,96,x+.73,-2.38,x+1.46,-3.04,-8.51,.076)
    if((i+9)%3===1)box(g,102,x,-3.74,-8.57,.456,1.28,.32)
  }
  box(g,99,0,-2.35,-8.54,23,.085,.21)
  box(g,116,0,-4.39,-5.96,24,.06,7.2)
  for(let i=0;i<136;i++){
    const x=((i*73)%137)/137*21-10.5,z=-8.42+i*.042
    box(g,i%3?147:209,x,-4.348,z,.19+((i*19)%9)*.075,.012,.027)
  }
}
function tugboat(parent){
  const tug=group(parent)
  fixtures(tug,g=>{
    box(g,38,0,.138,0,3.15,.29,.84)
    box(g,183,0,.304,0,3.29,.072,.902)
    box(g,124,.16,.538,0,1.62,.451,.71)
    box(g,52,.16,.796,0,1.79,.079,.817)
    box(g,192,.48,1.011,0,.72,.391,.62)
    for(let i=0;i<3;i++)box(g,40,.236+.24*i,1.033,.319,.15,.211,.061)
    box(g,47,.48,1.25,0,.916,.093,.799)
    drum(g,49,-.36,1.127,0,.131,.823)
    drum(g,222,-.36,1.342,0,.137,.113)
    for(let i=-2;i<=2;i++)side(g,33,.578*i,.234,.438,.152)
    for(const d of [-1,1])side(g,231,d*1.44,.376,.45,.053)
  })
  return frame=>tug.position.set((frame*.037+12)%27-13.5,-4.37+.033*Math.cos(frame*.17),-5.83)
}
function masonry(g){
  // Travertine piers frame the open arch. Dressed blocks and a row of
  // tapered voussoirs follow its outer edge and preserve the river view.
  for(const d of [-1,1]){
    for(let i=0;i<10;i++){
      box(g,82+9*(i%3),9*d,lower+.275+i*.535,-2.28,3.85,.521,1.24)
      box(g,132,d*7.39,lower+.275+i*.535,-1.64,.48,.521,.128)
    }
    box(g,118,d*7.61,lower+.265,-2.15,1.71,.53,1.54)
    box(g,54,d*10.86,lower/2,-1.81,.69,-lower,.74)
    for(let i=-1;i<=1;i++)box(g,125,d*10.86+i*.18,lower/2,-1.43,.059,-lower,.048)
    for(const y of [lower+.42,-.54])side(g,183,d*10.86,y,-1.27,.192,.12)
    for(let n=0;n<6;n++){
      const a=n/6,b=(n+1)/6
      const x=d*7.21
      beam(g,148-11*(n%2),x*a,-.405-2*a**3,x*b,-.405-2*b**3,-2.32,.58,1.23)
      beam(g,53,x*a,-.731-2*a**3,x*b,-.731-2*b**3,-2.33,.114,1.28)
      box(g,88,x*(a+b)/2,-.33-b**3,-2.35,1.22,.36+2*b**3,1.07)
    }
    for(let i=0;i<3;i++)box(g,104+i*25,7.25*d,-2.21-i*.14,-2.25,1.44-.18*i,.129,1.46)
    lamppost(g,d*7.41,0,-2.11)
  }
  box(g,122,0,-.161,-2.26,22,.33,1.95)
  box(g,181,0,-.028,-1.22,22,.08,.156)
  box(g,72,0,.195,-2.61,22,.316,.274)
  for(let i=-30;i<=30;i++)drum(g,131,.36*i,.651,-2.61,.054,.691)
  box(g,149,0,1.032,-2.61,22,.114,.317)
  for(let i=-4;i<=4;i++){
    box(g,86,i*2.45,.587,-2.61,.29,1.17,.352)
    box(g,165,i*2.45,1.163,-2.61,.4,.115,.412)
  }
  box(g,62,0,lower-.23,0,22,.441,3.64)
  box(g,142,0,lower-.43,1.79,22,.06,.152)
  for(let i=-25;i<=25;i++)box(g,112,.43*i,lower-.025,0,.422,.05,3.55)
  for(let i=0;i<3;i++)crate(g,-7.05-i*.97,lower,-.4,.95)
  crate(g,-8.46,lower+.95,-.44,.69)
  topHat(g,-8.44,lower+1.66,-.39)
}
// The walk spans two flights with a broad central tread. The same
// horizontal marks drive the mesh, root and upper and lower paw targets.
const xAt=n=>(n-16)*run+.152*Math.max(-1,Math.min(1,n-16))
function stairMark(q,dir){
  const n=q/4
  return {x:xAt(n),y:lower+n*rise,z:0,yaw:dir*Math.PI/2}
}
function staircase(stage){
  fixtures(stage,g=>{
    const end=xAt(32)-run*.5
    box(g,79,end+2.55,-.203,0,5.1,.274,2.48)
    box(g,154,end+2.55,-.038,0,5.1,.076,2.51)
    for(let i=1;i<32;i++){
      const x=xAt(i),y=lower+i*rise
      const w=i===16?run+.304:run
      box(g,74,x,y-.117,0,w,.179,1.94)
      box(g,138,x,y-.022,0,w,.044,1.995)
      box(g,216,x,y-.021,1,w,.042,.044)
      if(i%2===0)drum(g,67,x,y+.501,-.866,.033,1.002)
      if(i%4===0)side(g,184,x,y-.319,1,.043)
    }
    for(const d of [-1,1]){
      const x0=xAt(16+d)-d*run/2,x1=xAt(16+16*d)
      const y0=lower/2+d*rise*.5,y1=lower/2+d*rise*16
      for(const [h,c,w,z] of [[-.302,51,.22,.935],[-.203,118,.041,.979],[.998,141,.083,-.86]]){
        beam(g,c,x0,y0+h,x1,y1+h,z,w)
        beam(g,c,0,lower/2+h,x0,y0+h,z,w)
      }
      drum(g,56,x1,y1+.54,-.857,.066,1.08)
      drum(g,196,x1,y1+1.11,-.857,.101,.118)
    }
    box(g,81,0,lower*.75,0,.298,-lower*.5,1.83)
    for(const d of [-1,1])beam(g,93,0,lower*.755,d*1.31,lower*.5-.36+d*.59,.86,.11)
  })
  plaque(stage,'LOWER',-5.989,lower+2.14,-1.38,2.21,.687,true)
  plaque(stage,'UPPER',5.88,2.14,-1.38,2.21,.687,true)
}

function freight(stage){
  fixtures(stage,g=>{
    for(const d of [-1,1]){
      box(g,41,d*2.22,-.84,0,.238,9.55,1.76)
      box(g,149,d*2.22,-.84,.881,.063,9.55,.04)
      for(let i=0;i<20;i++)side(g,213,d*2.22,-5.16+i*.455,.925,.035)
      box(g,72,d*4.59,-.172,0,4.52,.344,2.49)
      for(const y of [0,lower])for(let i=0;i<3;i++)crate(g,d*(3.12+i*.845),y,-.2,.82)
      for(let i=0;i<2;i++)drum(g,161,d*(1.35+.111*i),-.79,-.97,.033,9.4)
      for(let i=0;i<8;i++)beam(g,89,d*2.37,-5.35+i*.644,d*3.79,-4.706+i*.644,-.99,.096)
    }
    box(g,44,0,3.79,0,5.15,.27,2.12)
    box(g,144,0,3.95,0,5.21,.061,2.16)
  })
  plaque(stage,'UPPER',-3.91,2.25,-.69,2.5,.69,true)
  plaque(stage,'LOWER',-3.91,lower+2.25,-.69,2.5,.69,true)
  const cab=group(stage),wheel=group(stage,0,3.66,1.25)
  fixtures(wheel,g=>{
    side(g,35,0,0,0,.681,.31)
    side(g,152,0,0,.156,.591)
    side(g,51,0,0,.202,.46)
    for(let i=0;i<4;i++)box(g,202,0,0,.254,.947,.065,.052).rotation.z=i*Math.PI/4
    side(g,104,0,0,.294,.121)
  })
  fixtures(cab,g=>{
    box(g,86,0,-.148,0,4.15,.291,2.43)
    box(g,165,0,-.027,0,4.151,.054,2.455)
    box(g,34,0,2.79,0,4.168,.189,2.51)
    for(let i=-9;i<=9;i++)box(g,107+(i%2)*11,.221*i,1.33,-1.068,.214,2.721,.097)
    for(const d of [-1,1]){
      box(g,52,d*1.92,1.34,0,.24,2.72,2.32)
      drum(g,229,d*1.51,2.38,-.845,.146,.389)
      for(let i=0;i<6;i++)box(g,197,d*(.16+i*.305),-.136,1.216,.122,.258,.044).rotation.z=.55
    }
    box(g,216,0,.867,-.98,3.83,.049,.07)
    crate(g,1.33,0,-.17,.762);topHat(g,1.36,.79,-.17)
  })
  plaque(cab,'WACKER   •   FREIGHT',0,2.756,1.295,3.16,.434)
  const gates=[-1,1].map(d=>{
    const gate=group(cab,d*1.903,0,1.178)
    fixtures(gate,g=>{
      for(let i=0;i<4;i++)box(g,56,d*-.417*i,1.328,0,.056,2.657,.065)
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(const a of [-1,1])
        box(g,103,d*-.417*(i+.5),.442+j*.884,.043,.036,.97,.032).rotation.z=a*.439
    })
    return gate
  })
  const weight=group(stage,2.56,0,1.53)
  const cable=drum(stage,76,2.56,0,1.53,.036,1)
  fixtures(weight,g=>{
    for(let i=0;i<7;i++)box(g,i%2===0?122:53,0,i*.14,0,.56,.132,.492)
  })
  return ({y,link:c})=>{
    cab.position.y=y
    wheel.rotation.z=-y/.68
    weight.position.y=lower-y+.4
    cable.scale.y=3.8-weight.position.y
    cable.position.y=3.8-cable.scale.y*.5
    const close=Math.min(1,(33-c.wait)/24,Math.abs((c.from===0?0:96)-c.t)/9)
    for(const gate of gates)gate.scale.x=.06+.94*close
  }
}

export function linkStage(){
  const stage=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.08,70)
  stage.background=new T.Color(0x101010)
  const key=new T.DirectionalLight(0xffffff,1.68),rim=new T.PointLight(0xffffff,17,6,1.8)
  key.position.set(-4,7,6)
  stage.add(new T.HemisphereLight(0xffffff,0x888888,1.47),key,rim)
  fixtures(stage,g=>{waterfront(g);masonry(g)})
  const steam=tugboat(stage),stairs=group(stage),lift=group(stage)
  staircase(stairs)
  const hoist=freight(lift)
  const hero=blackie(stage,8),parcel=cargo(hero)
  return (s,aspect)=>{
    const c=s.link,freight=c.id==='lift',r=s.riverStory
    steam(s.frame)
    lift.visible=freight;stairs.visible=!freight
    if(freight){
      hoist(s)
      hero.pose({x:-.22,y:s.y,z:0,face:-.34},s.frame)
    }else{
      const dir=c.dir||(c.from===0?-1:1)
      stairPose(hero,{q:c.t*4/3,dir},stairMark,128)
    }
    parcel(s.high.box==='carry'||s.print?.parcel||r?.hat&&!r.wages)
    rim.position.set(hero.root.position.x+1.17,s.y+2.53,1.73)
    const h=Math.max(13,(freight?11.4:15.3)/aspect)
    lens.top=h/2;lens.bottom=-h/2;lens.left=-h*aspect/2;lens.right=h*aspect/2
    lens.position.set(0,2.31,24);lens.lookAt(0,-1.41,0)
    lens.updateProjectionMatrix();lens.updateMatrixWorld()
    return {stage,lens}
  }
}
