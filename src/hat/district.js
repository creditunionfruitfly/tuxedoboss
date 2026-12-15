import * as T from 'three'
import {placeById} from '../loop/grid.js'
import {box,drum} from '../actors.js'
import {group,topHat,hatbox,fixtures} from './scenery.js'

// The shop wall sits behind the glass. The space between the two contains
// real plinths, merchandise and lights, visible in parallax when walking past.
export function windowBay(g,x,shop,pane,lit){
  box(g,lit?183:61,x,1.67,11.17,3.58,2.82,.09)
  box(g,43,x,.45,11.64,3.67,.38,.96)
  box(g,201,x,.644,11.64,3.57,.045,.94)
  for(const d of [-1,1])box(g,70,x+d*1.76,1.6,11.62,.12,2.7,.96)
  const merch=group(g,x,.66,11.64)
  for(let j=-1;j<=1;j++){
    const h=.19+.143*((shop+j+15)%3)
    box(merch,lit?69:96,j*.94,h/2,0,.808,h,.632)
    if(shop%3===0)topHat(merch,j*.94,h+.036,0,j?37:134)
    else if(shop%3===1){
      for(let n=0;n<3+(j===1?2:0);n++)
        box(merch,n%2?75:167,j*.94,h+.091+n*.188,0,.71,.176,.54).rotation.y=n*.153
    }else{
      drum(merch,37,j*.94,h+.296,0,.214,.592)
      drum(merch,178,j*.94,h+.66,0,.087,.154)
      drum(merch,212,j*.94,h+.774,0,.128,.068)
    }
  }
  box(g,pane,x,1.66,12.031,3.47,2.52,.022)
  for(const dx of [-1.72,0,1.72])box(g,29,x+dx,1.6,12.094,.071,2.73,.092)
  for(const y of [.59,2.29,2.83])box(g,26,x,y,12.097,3.51,.071,.085)
  if(lit)box(g,218,x,2.68,11.84,3.11,.061,.185)
}
function entrance(parent,x,z,yaw,name,sign,light,hat){
  const g=group(parent,x,0,z);g.rotation.y=yaw
  box(g,30,0,1.82,0,3.89,3.68,.156)
  for(const side of [-1,1]){
    const a=side*.665
    box(g,128,a,1.37,.098,1.26,2.73,.135)
    box(g,40,a,.561,.176,1.03,.908,.062)
    box(g,195,a,1.85,.176,1.03,1.416,.062)
    for(let i=-1;i<=1;i++)box(g,46,a+i*.286,1.85,.24,.036,1.439,.054)
    box(g,233,side*.135,1.231,.265,.067,.682,.077)
    const b=side*1.644
    box(g,94,b,1.63,.14,.49,3.25,.34)
    for(const y of [.227,2.95])box(g,178,b,y,.19,.66,.247,.54)
    drum(g,light,b,1.97,.401,.117,1.024)
    for(const h of [1.41,2.53])drum(g,31,b,h,.4,.14,.12)
  }
  box(g,21,0,2.92,.677,4.37,.218,1.73)
  box(g,174,0,3.052,.698,4.21,.057,1.741)
  for(let i=-8;i<=8;i++)drum(g,light,i*.237,2.775,1.442,.058,.105)
  sign(g,name,0,3.521,1.49,0,4.13,.81,true)
  for(const side of [-1,1])sign(g,hat?'HH':'OPEN',2.041*side,3.49,.83,side*Math.PI/2,1.33,.819,true,T.FrontSide)
  box(g,32,0,.082,1.434,2.63,.021,2.83)
  for(const d of [-1,1])box(g,173,d*1.21,.095,1.43,.037,.012,2.75)
  if(hat){
    const deco=group(g,0,4.253,.84)
    for(let i=-6;i<=6;i++)box(deco,i%2?65:155,i*.22,.77-Math.abs(i)*.066,0,.208,1.82-Math.abs(i)*.132,.231)
    const emblem=group(g,0,4.714,1.194);emblem.scale.setScalar(2.38)
    topHat(emblem,0,0,0)
  }
}
export function washington(city,sign,light){
  entrance(city,12,5.82,Math.PI,'HIGH HAT  •  LOBBY',sign,light,true)
  entrance(city,24,5.82,Math.PI,'SHIPPING',sign,light,false)
  const finch=placeById('finch')
  entrance(city,finch.x-1.43,finch.z,Math.PI/2,finch.name.toUpperCase(),sign,light,false)
  entrance(city,-12,-5.83,0,'LOOP MOTOR WORKS',sign,light,false)
  for(const y of [14,28]){
    // Leave the ladder clear. The fire escape has a side landing at each cross aisle.
    const g=group(city,20.13,y,5.15)
    box(g,41,0,0,0,2.82,.13,1.33)
    for(let j=0;j<=10;j++)box(g,65,-1.34+j*.265,.54,-.63,.039,1.04,.039)
    box(g,164,0,1.051,-.63,2.85,.066,.065)
    for(const dx of [-1.23,1.23])box(g,83,dx,-.45,.092,.109,1.36,.081).rotation.x=-.886
    box(g,36,.14,1.26,.771,1.5,2.45,.09)
    box(g,186,.14,1.68,.709,1.18,.974,.05)
    sign(g,y+' M',.14,2.83,.71,Math.PI,1.61,.609,true)
  }
  // Twin steel stair rails, sills and pier caps soften the tower silhouette.
  for(const x of [6.5,8,14.78,21.86,28,29.5]){
    box(city,81,x,23,5.92,.38,38,.38)
    for(const y of [7,13.6,27.6,41.6])box(city,168,x,y,5.87,.56,.23,.54)
  }
  for(const y of [13.6,27.6,39.86])box(city,106,18,y,5.88,24,.24,.44)
}
export function roofSet(scene,sign,light){
  const set=group(scene,0,42,0),base=group(set,11.5,0,9.25)
  fixtures(base,g=>{
    box(g,61,0,1.64,0,4.24,3.28,2.14)
    box(g,24,0,1.4,1.11,2.36,2.76,.073)
    for(const d of [-1,1]){
      box(g,118,d*.546,1.26,1.17,1,2.51,.066)
      box(g,177,d*.546,1.703,1.21,.778,1.19,.056)
      box(g,210,d*.142,1.186,1.28,.054,.41,.06)
      drum(g,251,d*1.65,2.08,1.24,.09,.724)
    }
    for(let i=0;i<3;i++)box(g,i===1?201:46,0,3.25+.11*i,0,4.57-i*.168,.115,2.52-i*.134)
  })
  sign(base,'LIFT & STAIRS',0,2.87,1.24,0,3.3,.611,true)
  const cloak=group(set,11.5,0,23.01);cloak.rotation.y=Math.PI
  fixtures(cloak,g=>{
    box(g,60,0,.471,0,3.3,.942,1.6)
    box(g,175,0,.98,0,3.34,.139,1.66)
    for(const d of [-1,1])drum(g,71,d*1.49,1.76,0,.061,3.511)
    box(g,43,0,3.28,0,3.37,.748,1.65)
    for(let i=-5;i<=5;i++)box(g,i%2?41:206,i*.314,2.854,.14,.304,.147,1.872)
    topHat(g,-.918,1.09,0)
  })
  sign(cloak,'HAT CHECK',0,3.31,.881,0,3.33,.687,true)
  const boxProp=hatbox(cloak);boxProp.position.set(.42,1.325,.42);boxProp.scale.setScalar(1.44)
  fixtures(set,g=>{
    // Tar and gravel over the facade texture. A lighter runner leads to the hat stand.
    box(g,98,18,.002,18,23.92,.012,23.92)
    for(let j=0;j<15;j++){
      box(g,87,7.5+j*1.5,.009,18,.02,.002,23.9)
      box(g,87,18,.009,7.5+j*1.5,23.9,.002,.02)
    }
    box(g,136,11.5,.013,16.31,2.84,.008,11.53)
    for(const d of [-1,1])box(g,46,11.5+d*1.25,.018,16.31,.082,.002,11.53)
    // The ladder, two doors and roof host all meet on a striped carpet.
    box(g,72,18,.022,16.79,4,.037,15.5)
    // End the side runner at the west edge of the main strip. Both tops
    // sit at the same height, so overlapping faces flicker in motion.
    const start=10.61,edge=16
    box(g,84,(start+edge)/2,.021,16,edge-start,.039,2.8)
    for(const d of [-1,1]){
      box(g,190,18+1.78*d,.046,16.79,.063,.012,15.5)
      box(g,169,13.4,.049,16+1.19*d,5.55,.017,.065)
      for(let i=0;i<6;i++){
        const x=18+d*10.5,z=9.6+i*3.61
        box(g,47,x,.284,z,1.077,.53,2.71)
        for(let j=-2;j<=2;j++)drum(g,85,x,.783+.054*Math.cos(j*.7),z+.498*j,.427,.71+.112*Math.cos(j))
      }
    }
    for(let j=0;j<9;j++){
      const x=8+j*2.5
      drum(g,33,x,2.47,28.61,.052,4.91)
      for(let i=0;i<5&&j<8;i++){
        const y=4.91-.32*Math.sin(Math.PI*i/5)
        box(g,42,x+.25+i*.5,y,28.61,.56,.054,.056)
        drum(g,250,x+i*.5,y-.16,28.61,.097,.172)
      }
    }
  })
  const night=new T.PointLight(0xffffff,34,8,1.85)
  night.position.set(18,4.7,21);set.add(night)
  return (s,hidden=[])=>{
    set.visible=s.roof===10||s.y>34
    base.visible=!hidden.includes('gallery')
    cloak.visible=!hidden.includes('check')
    boxProp.visible=!s.high.box
  }
}
