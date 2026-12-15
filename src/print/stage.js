// Four original, north-facing sets. Static pieces share the hall's instancing pass.
import {box,drum} from '../actors.js'
import {group,fixtures,plaque} from '../hat/scenery.js'
import {address} from './homes.js'

function windowBay(g,x,w,seed){
  box(g,20,x,2.54,-4.16,w+.22,3,.13)
  box(g,180,x,2.54,-4.08,w,2.78,.065)
  for(let i=0;i<8;i++){
    const u=x+(i-3.5)*w/8,h=.47+(i*seed%11)*.112
    box(g,64+i%3*18,u,1.15+h/2,-4.03,w/8,h,.045)
    for(let j=0;j<h-.23;j+=.26)if((i+j*4)%3>1)box(g,207,u,1.29+j,-3.99,.12,.13,.04)
  }
  for(const y of [1.18,2.29,3.41,3.95])box(g,22,x,y,-3.95,w,.073,.08)
  for(let i=-1;i<=1;i++)box(g,20,x+i*w/4,2.55,-3.93,.075,2.8,.1)
  box(g,39,x,1.09,-3.9,w+.32,.14,.4)
}
function shell(g,id){
  const press=id==='press',bright=id==='hotel'
  box(g,23,0,-.23,0,12.8,.4,9)
  for(let i=0;i<26;i++){
    const x=(i-12.5)*.49
    box(g,79+(i*11)%19,x,-.04,0,.48,.08,8.87)
    for(let j=-1;j<2;j++)box(g,55,x,.004,j*3+(i*7%5)*.51-1,.48,.009,.025)
  }
  box(g,bright?141:89,0,2.18,-4.34,12.8,4.36,.26)
  for(const x of [-6.31,6.31]){
    box(g,64,x,1.45,-.93,.21,2.9,6.9)
    for(let j=0;j<9;j++)box(g,28,x,.67,-3.81+j*.7,.29,1.34,.076)
    box(g,25,x,1.28,-.93,.32,.13,6.9)
    box(g,26,x,2.9,-.93,.32,.16,6.94)
  }
  for(const y of [.2,1.14,4.2])box(g,34,0,y,-4.13,12.8,.19,.28)
  for(const sign of [-1,1]){
    windowBay(g,4.28*sign,3.02,sign===1?7:5)
    for(const k of [2.38,6.02])box(g,36,k*sign,2.19,-4.05,.19,4.36,.32)
    for(const x of [.2,1.08,1.96])box(g,46,x*sign,1.52,-4.14,.05,2.84,.16)
    box(g,30,4.04*sign,.2,4.32,4.75,.47,.2)
    box(g,152,4.04*sign,.46,4.32,4.78,.07,.24)
  }
  // Carpet with a woven border and central chain of diamonds.
  const width=press?4.8:5.66
  for(const [i,tone] of [35,163,49,130,bright?103:77].entries())
    box(g,tone,0,.014+i*.007,0,width-i*.16,.011,6.02-i*.16)
  for(const side of [-1,1])for(let i=-4;i<=4;i++){
    const x=side*(width/2-.59)
    box(g,bright?28:154,x,.054,i*.56,.22,.012,.22).rotation.y=.785
  }
  for(const [i,tone] of [39,153,56,133,49].entries()){
    const k=2.12-i*.41
    box(g,tone,0,.06+i*.006,0,k,.009,k).rotation.y=.785
  }
}
function lamp(g,x,y,z){
  drum(g,24,x,y+.065,z,.31,.13)
  drum(g,51,x,y+.54,z,.048,1.02)
  for(let i=0;i<5;i++)drum(g,i===0||i===4?34:222,x,y+.91+i*.11,z,.46-i*.052,.113)
  drum(g,16,x,y+1.44,z,.058,.19)
}
function cabinet(g,x,z,w,n){
  box(g,37,x,n*.159,z,w,n*.318,.99)
  for(let i=0;i<n;i++){
    box(g,89,x,.16+i*.317,z+.51,w-.13,.26,.065)
    for(const a of [-.28,.28])box(g,166,x+a*w,.16+i*.317,z+.57,.24,.047,.075)
  }
  box(g,29,x,n*.318+.05,z,w+.14,.1,1.16)
}
function paper(g,x,y,z,count){
  for(let j=0;j<count;j++){
    const v=group(g,x,y+j*.039,z)
    v.rotation.y=(j*3%7-3)*.035
    box(v,j%4?198:147,0,0,0,1.1,.039,.82)
    if(j!==count-1)continue
    box(v,29,0,.022,-.23,.87,.006,.13)
    for(const a of [-.22,.22])for(let k=0;k<5;k++)box(v,68,a,.022,-.067+k*.09,.39,.006,.028)
  }
}
function office(g){
  cabinet(g,-4.38,-2.39,2.7,6)
  lamp(g,-5.28,2.02,-2.44)
  paper(g,-3.85,2.04,-2.28,8)
  cabinet(g,-4.34,.3,2.72,3)
  const type=group(g,-4.32,1.1,.12)
  type.rotation.x=-.22
  box(type,23,0,0,0,2.56,.14,1.51)
  for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++)
    box(type,77+Math.abs(i*41+j*67)%108,i*.217,.132,j*.19,.18,.12,.15)
  cabinet(g,0,-3.51,4,3)
  paper(g,-1.22,1.08,-3.49,12)
  paper(g,1.22,1.08,-3.49,5)
  box(g,16,0,1.29,-3.52,.92,.45,.61)
  box(g,211,0,1.72,-3.63,.75,.59,.019)
  // Web press on cast iron standards with a flywheel and an outfeed table.
  box(g,18,4.43,.12,-1.46,2.86,.24,3.87)
  for(const x of [3.21,5.68]){
    for(const z of [-2.68,-.63])box(g,40,x,1.33,z,.22,2.62,.32)
    for(const y of [.93,2.55])box(g,25,x,y,-1.67,.28,.21,2.59)
  }
  for(const [y,z,r,tone] of [[2.34,-2.42,.53,202],[2.22,-.88,.34,38],[1.56,-.86,.32,161],[.88,-.86,.29,47]]){
    drum(g,tone,4.42,y,z,r,2.32).rotation.z=Math.PI/2
    drum(g,105,4.42,y,z,.14,2.99).rotation.z=Math.PI/2
  }
  box(g,187,4.42,2.7,-1.64,1.83,.036,1.62).rotation.x=.19
  box(g,30,4.46,.68,.75,2.71,.19,1.2)
  for(const x of [3.38,5.56])box(g,33,x,.32,.86,.19,.72,.21)
  paper(g,4.93,.81,.68,11)
}
function apartment(g,id){
  const hotel=id==='hotel',flats=id==='flats'
  const x=-4.38
  for(const [y,h,w,d,c] of [[.42,.57,2.75,4.34,24],[.83,.33,2.57,4.21,202],[1.02,.12,2.51,2.84,hotel?132:63]])
    box(g,c,x,y,h===.12?-.31:-.97,w,h,d)
  for(let j=0;j<13;j++)box(g,hotel?41:148,x+1.18-j*.196,1.09,-.32,.044,.014,2.78)
  for(const sign of [-1,1]){
    box(g,231,x+sign*.59,1.11,-2.28,1.08,.24,.87).rotation.x=.22
    for(const z of [-3.11,1.17]){
      drum(g,32,x+sign*1.32,.81,z,.083,1.63)
      drum(g,171,x+sign*1.32,1.63,z,.117,.14)
    }
  }
  box(g,30,x,1.13,-3.02,2.76,1.75,.16)
  for(let i=-3;i<=3;i++)box(g,hotel?174:85,x+i*.37,1.55,-2.92,.3,.79-Math.abs(i)*.12,.079)
  cabinet(g,0,-3.55,3.73,3)
  lamp(g,-1.23,1.06,-3.45)
  paper(g,.95,1.085,-3.5,3)
  if(flats){
    box(g,27,4.48,1.25,-2.1,2.88,2.44,1.28)
    box(g,85,4.48,1.87,-1.44,2.48,.72,.04)
    box(g,20,4.48,1.08,-1.21,2.86,.19,.64)
    for(let j=0;j<24;j++){
      const x=3.22+j*.109
      box(g,222,x,1.23,-1.2,.104,.09,.55)
      if(![2,6].includes(j%7))box(g,25,x+.056,1.3,-1.29,.048,.09,.34)
    }
    box(g,25,4.42,.38,.26,1.97,.72,.69)
    box(g,109,4.42,.79,.26,2.04,.12,.78)
    lamp(g,5.39,2.47,-2.06)
  }else{
    cabinet(g,4.49,-2.29,2.49,hotel?5:3)
    lamp(g,5.12,hotel?1.69:1.06,-2.22)
    if(hotel){
      for(let i=0;i<3;i++){
        const a=group(g,4.38,.29+i*.58,.01)
        a.rotation.y=.16*i
        box(a,42+i*20,0,0,0,2.14,.56,1.23)
        for(const x of [-.64,.64])box(a,178,x,0,0,.095,.57,1.25)
        box(a,31,0,0,.66,.48,.126,.089)
      }
    }else{
      drum(g,36,4.49,.51,.27,.24,1.04)
      drum(g,159,4.49,1.05,.27,1.15,.13)
      for(let i=0;i<2;i++){
        const x=3.96+i*1.02
        drum(g,223,x,1.15,.4,.31,.07)
        drum(g,194,x,1.32,.4,.19,.3)
        drum(g,35,x,1.48,.4,.16,.022)
      }
    }
  }
}
export function printSet(parent,id){
  const stage=group(parent),press=id==='press'
  fixtures(stage,g=>{
    shell(g,id)
    if(press)office(g)
    else apartment(g,id)
  })
  plaque(stage,press?'DAILY    ◆    STAR':address(id).name.toUpperCase(),0,3.12,-3.96,4.42,1.1,true)
  plaque(stage,press?'DISPATCH':address(id).street.toUpperCase(),0,.57,-2.88,2.58,.61)
  plaque(stage,'ALLEY',4.49,.059,3.53,2.24,.72,true,true)
  plaque(stage,'E X I T',0,.055,3.66,2.73,.74,false,true)
  const wheel=group(stage,3.59,1.42,.23)
  if(press){
    for(const [z,r,tone] of [[0,.67,24],[.06,.55,133],[.098,.46,39],[.14,.146,210]])
      drum(wheel,tone,0,0,z,r,.09).rotation.x=Math.PI/2
    for(let i=0;i<4;i++)box(wheel,161,0,0,.169,1.14,.067,.052).rotation.z=i*.785
    plaque(stage,'TYPE',-4.37,.64,.91,1.6,.48)
  }
  return {stage,pose(s){wheel.rotation.z=s.frame*.08}}
}
