// Original theatre flats and hand-lettered floor inlays. All measurements are game metres.
import * as T from 'three'
import {box,drum,sedan} from '../actors.js'

export function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);parent.add(g)
  return g
}
export function fixtures(parent,build){
  const flat=new T.Group(),buckets=new Map()
  build(flat)
  flat.updateMatrixWorld(true)
  flat.traverse(o=>{
    if(!o.isMesh)return
    if(!buckets.has(o.geometry))buckets.set(o.geometry,[])
    buckets.get(o.geometry).push(o)
  })
  const paint=new T.MeshStandardMaterial({roughness:.62})
  for(const [geo,list] of buckets){
    const b=new T.InstancedMesh(geo,paint,list.length)
    list.forEach((o,i)=>{b.setMatrixAt(i,o.matrixWorld);b.setColorAt(i,o.material.color)})
    b.computeBoundingSphere()
    parent.add(b)
  }
}
function panel(p,x,y,z,w,h,draw,flat=false){
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil(w*115);canvas.height=Math.ceil(h*115)
  const g=canvas.getContext('2d')
  g.scale(canvas.width/w,canvas.height/h)
  draw(g,w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  board.position.set(x,y,z)
  if(flat)board.rotation.x=-Math.PI/2
  p.add(board)
  return board
}
export function plaque(p,title,x,y,z,w,h,light=false,flat=false){
  return panel(p,x,y,z,w,h,(g,w,h)=>{
    g.fillStyle=light?'#dfdfdf':'#131313';g.fillRect(0,0,w,h)
    g.fillStyle=g.strokeStyle=light?'#141414':'#ededed'
    g.lineWidth=.016;g.strokeRect(.04,.04,w-.08,h-.08)
    g.font='bold '+(h*.62)+'px Georgia, serif'
    g.textAlign='center';g.textBaseline='middle'
    g.fillText(title,w*.5,h*.55,w-.32)
  },flat)
}
function terrazzo(p,title,motor){
  panel(p,0,0,0,12.8,9,(g,w,h)=>{
    const tones=motor?['#777','#4a4a4a']:['#888','#aaa']
    for(let j=0;j<16;j++)for(let i=0;i<22;i++){
      g.fillStyle=tones[(i+j)%2];g.fillRect(i*.6,j*.6,.598,.598)
    }
    g.lineWidth=.046
    for(const t of [.14,.24,.46]){
      g.strokeStyle='#181818';g.strokeRect(t,t,w-2*t,h-2*t)
    }
    for(const x of [1.06,w-1.06]){
      g.fillStyle='#292929';g.fillRect(x-.42,0,.84,h)
      g.fillStyle='#bbb'
      for(let i=0;i<10;i++){
        g.save();g.translate(x,i+.5);g.rotate(Math.PI/4);g.fillRect(-.14,-.14,.28,.28);g.restore()
      }
    }
    g.translate(w/2,h/2)
    g.fillStyle='#686868';g.fillRect(-1.58,-4.5,3.16,9)
    g.strokeStyle='#bababa';g.lineWidth=.036;g.strokeRect(-1.43,-5,2.86,10)
    for(let k=0;k<32;k++){
      g.rotate(Math.PI/16);g.fillStyle=k%2?'#232323':'#bcbcbc'
      g.beginPath();g.moveTo(-.145,1.1);g.lineTo(0,k%4?1.86:2.45);g.lineTo(.145,1.1);g.fill()
    }
    for(const r of [1.53,1.44,1.31]){
      g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle='#4a4a4a';g.fill();g.stroke()
    }
    g.fillStyle='#c6c6c6';g.textAlign='center'
    g.font='bold 1.23px Georgia';g.fillText(title,0,.39,2.18)
  },true)
}
export function topHat(g,x,y,z,gray=27){
  drum(g,gray,x,y,z,.365,.056)
  drum(g,gray,x,y+.259,z,.245,.481)
  drum(g,gray+8,x,y+.495,z,.256,.038)
  drum(g,220-gray*.64,x,y+.118,z,.25,.107)
}
export function hatbox(g){
  const o=group(g)
  drum(o,163,0,0,0,.23,.314)
  for(const d of [-1,1])drum(o,28,0,d*.148,0,.244,.05)
  box(o,243,0,0,0,.067,.37,.476)
  box(o,59,0,.24,0,.126,.035,.05)
  for(const d of [-1,1])box(o,48,d*.057,.205,0,.024,.066,.05)
  return o
}
export function cargo(actor){
  const parcel=hatbox(actor.root)
  parcel.scale.setScalar(.84)
  return active=>{
    parcel.visible=active
    if(!active)return
    // Sling it over one shoulder on the ladder so both paws can grip
    // and the drum clears the rungs on ascent and descent.
    if(['Mount','Dismount','LadderUp','LadderDown'].includes(actor.action))
      parcel.position.set(.21,.96,-.347)
    else{
      actor.root.worldToLocal(actor.joint('Hand.L').getWorldPosition(parcel.position))
      parcel.position.x+=.17;parcel.position.y-=.177
      parcel.position.z+=.06
    }
    parcel.quaternion.copy(actor.root.quaternion).invert()
  }
}
function column(g,x,z){
  box(g,41,x,2.27,z,.53,4.54,.55)
  for(const dx of [-.135,0,.135])box(g,166,x+dx,2.3,z+.295,.054,3.9,.059)
  for(const y of [.26,4.29]){
    box(g,62,x,y,z,.75,.42,.8)
    box(g,198,x,y+.19,z,.81,.064,.84)
  }
  for(let i=-1;i<=1;i++){
    drum(g,251,x+i*.125,2.66,z+.416,.062,i?.865:1.28)
    drum(g,38,x+i*.125,2.17,z+.416,.069,.135)
  }
}
function walls(g){
  box(g,52,0,2.29,-4.67,13.25,4.86,.38)
  for(const side of [-1,1]){
    for(const x of [2.15,6.21])column(g,x*side,-4.11)
    box(g,52,6.56*side,1.89,0,.32,3.78,9.2)
    box(g,20,6.415*side,.58,0,.09,1.16,9.2)
    for(let i=-4;i<=4;i++){
      box(g,110,6.382*side,2.28,i,.09,2.27,.065)
      box(g,191,6.37*side,.94,i,.11,.065,1)
    }
    for(let j=0;j<3;j++)box(g,118+j*37,6.48*side,3.83+j*.112,0,.61-j*.113,.11,9.44)
    box(g,34,6.4*side,1.51,4.5,.48,3,.4)
  }
  for(let j=0;j<4;j++)box(g,j%2?156:44,0,4.52+.108*j,-4.36,13.4-.33*j,.111,.83-j*.09)
}
function portal(g,x){
  box(g,18,x,1.58,-4.35,3.2,3.2,.18)
  for(const side of [-1,1]){
    box(g,106,x+side*1.53,1.5,-4.1,.2,3.1,.46)
    box(g,214,x+side*1.39,1.5,-3.89,.05,3,.065)
  }
  box(g,69,x,3.11,-4,3.24,.154,.47)
  box(g,210,x,3.22,-4,3.42,.065,.56)
  box(g,42,x,.063,-3.98,3.3,.12,.94)
}
function grille(g){
  for(let i=0;i<5;i++)box(g,165,i*.283,.0,0,.057,2.85,.071)
  for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
    for(const d of [-1,1])box(g,102,.14+i*.283,j*.91,0,.041,.943,.04).rotation.z=d*.313
  }
}
function cart(g){
  for(const x of [-.7,.7])for(const z of [-.33,.33])
    drum(g,31,x,.18,z,.151,.085).rotation.x=Math.PI/2
  for(const y of [.32,.92])box(g,112,0,y,0,1.88,.127,.88)
  for(const x of [-.89,.89])for(const z of [-.4,.4])drum(g,192,x,.73,z,.043,.91)
  for(let i=-1;i<=1;i++){
    drum(g,i?196:47,i*.55,.61,0,.232,.41)
    drum(g,30,i*.55,.8,0,.244,.055)
  }
}
// The same pair of swing doors faces the hall and the stair landing.
export function stairDoor(g,x,y,z){
  box(g,34,x,y+1.47,z,2.28,2.94,.16)
  for(const d of [-1,1]){
    const a=x+d*.5
    box(g,117,a,y+1.28,z+.12,.96,2.56,.08)
    box(g,50,a,y+1.62,z+.17,.78,1.45,.04)
    for(let k=-2;k<=2;k++)box(g,177,a+.14*k,y+1.62,z+.2,.049,1.34,.03)
    for(let j=0;j<3;j++)box(g,72,a,y+.32+j*.17,z+.17,.72-j*.15,.103,.04)
    drum(g,213,x+d*.125,y+.88,z+.31,.042,.55)
  }
}
function towerFloor(g,index){
  for(const x of [-4.2,0,4.2])portal(g,x)
  stairDoor(g,-4.2,0,-4.16)
  for(const x of [3.61,4.79])box(g,183,x,1.53,-3.97,.079,3,.088)
  for(let i=0;i<8;i++)box(g,220,4.2,i*.383+.24,-3.96,1.26,.062,.087)
  const rack=group(g,5.86,0,1);rack.rotation.y=-Math.PI/2
  box(rack,72,0,1.13,0,1.9,2.26,.86)
  for(let i=0;i<4;i++){
    for(let j=0;j<4;j++){
      const x=.413*(i-1.5),y=.51+.426*j
      if(index===1)drum(rack,i%2?58:193,x,y,.426,.175,.33)
      else{
        box(rack,35,x,y,.421,.39,.396,.071)
        box(rack,185,x,y,.482,.241,.092,.04)
      }
    }
  }
  if(index===1){
    // Three sample hats on turned stands across the top of the workbench.
    for(let i=-1;i<=1;i++){
      const stand=i?2.55:2.97
      drum(g,175,5.78,(2.25+stand)/2,1+i*.72,.062,stand-2.25)
      topHat(g,5.78,stand,1+i*.72,100+i*76)
    }
  }
  if(index===2){
    // Bundled letters on the sorting table, tied with black tape.
    for(let i=0;i<3;i++){
      const stack=group(g,5.78,2.27,i*.58+.42)
      stack.rotation.y=i*.095
      for(let j=0;j<3+i;j++)box(stack,j%2?183:236,0,j*.086,0,.74,.074,.42)
      box(stack,29,0,.043*(2+i),0,.086,.086*(3+i)+.02,.44)
    }
  }
  if(index===3){
    for(let i=0;i<14;i++)drum(g,i%2?88:40,6.24,2.5,-3.5+i*.46,.22,2.35)
  }
}
export function hall(parent,room,index){
  const stage=group(parent),hat=room==='hat',motor=room==='motor'
  terrazzo(stage,hat?['HH','I','II','HH'][index]:motor?'M':'F',motor)
  fixtures(stage,g=>{
    walls(g)
    if(hat)towerFloor(g,index)
    else{
      // The glazed service grille and the bell open onto the central aisle.
      portal(g,0)
      box(g,89,0,.55,-3.98,3.45,1.1,.9)
      box(g,176,0,1.15,-3.98,3.63,.139,1.15)
      drum(g,34,0,1.255,-3.75,.189,.08)
      drum(g,218,0,1.355,-3.75,.142,.143)
      drum(g,134,0,1.48,-3.75,.036,.108)
      for(let i=-6;i<=6;i++)box(g,143,.19*i,2.17,-4.05,.028,1.81,.051)
      for(const side of [-1,1]){
        const x=4.72*side
        box(g,55,x,.14,-1.2,3.31,.28,5.99)
        if(motor){
          for(let j=-2;j<3;j++)box(g,167,x+j*.6,.29,-1.2,.139,.029,5.81)
          for(let j=0;j<3;j++)drum(g,38,x,1.03+j*.484,-3.85,.44,.366)
        }else{
          for(let j=0;j<6;j++){
            box(g,101,x,.45+j*.438,-3.85,3,.39,.64)
            for(let k=-2;k<=2;k++)box(g,210,x+k*.53,.45+j*.438,-3.51,.265,.17,.05)
          }
          for(const z of [-1.42,.77]){
            box(g,60,x,.61,z,2.57,.41,1.07)
            box(g,95,x,1.08,z-.57,2.66,1.27,.31)
            for(let k=-1;k<=1;k++)box(g,148,x+k*.78,.86,z,.746,.172,.949)
          }
          for(const z of [-2.55,1.46]){
            drum(g,64,x,1.08,z,.096,1.69)
            drum(g,224,x,1.96,z,.391,.54)
          }
        }
      }
    }
  })
  if(!hat){
    plaque(stage,motor?'LOOP   MOTOR   WORKS':'F I N C H    R O O M S',0,5.19,-4.18,8.1,.94,true)
    plaque(stage,motor?'TRADE BOARD':'RING BELL',0,.65,-3.48,2.8,.51)
    if(motor)for(const d of [-1,1]){
      const car=sedan(stage);car.scale.setScalar(.815);car.position.set(d*4.72,.32,-.8)
      car.rotation.y=d*-.14
    }
    plaque(stage,'ALLEY',4.53,.019,3.52,2.24,.72,true,true)
    plaque(stage,'E X I T',0,.013,3.76,3.04,.71,true,true)
    return {stage,pose(){}}
  }
  const name=['THE  HIGH  HAT','M I L L I N E R Y','M A I L   R O O M','ROOF   GALLERY'][index]
  plaque(stage,name,0,5.22,-4.17,7.54,.88,true)
  for(const d of [-1,1])for(let i=0;i<3;i++)
    box(stage,180,4.63*d,5.08+i*.158,-4.21,1.86-i*.35,.041,.06)
  for(const [label,x] of [['STAIRS',-4.2],['FREIGHT',0],['ESCAPE',4.2]])
    plaque(stage,label,x,3.85,-3.89,3.23,.72)
  if(index===0||index===3)plaque(stage,index?'ROOF  TERRACE':'WASHINGTON',0,.012,3.83,3.55,.76,true,true)
  else plaque(stage,'◆    '+index*14+'  M    ◆',0,.012,3.83,3.55,.72,false,true)
  if(index===1||index===2){
    const letters=index===2
    plaque(stage,letters?'POST':'HATS',4.19,.012,1,1.88,.58,false,true)
    // Pattern books and outgoing envelopes form distinctive inlaid aisle markers.
    for(const d of [-1,1])panel(stage,d*3.52,.014,3.29,2.53,1.42,(g,w,h)=>{
      g.fillStyle=letters?'#dcdcdc':'#2f2f2f';g.fillRect(0,0,w,h)
      g.strokeStyle=letters?'#303030':'#e3e3e3';g.lineWidth=.068
      g.strokeRect(.055,.055,w-.11,h-.11)
      if(letters){
        g.beginPath();g.moveTo(0,0);g.lineTo(w/2,h*.67);g.lineTo(w,0);g.stroke()
        for(const x of [0,w]){g.beginPath();g.moveTo(x,h);g.lineTo(.61*x+.195*w,h*.32);g.stroke()}
      }else{
        g.fillStyle='#d9d9d9';g.fillRect(.72,.25,1.09,.79);g.fillRect(.42,1.01,1.69,.12)
        g.fillStyle='#252525';g.fillRect(.71,.78,1.13,.15)
      }
    },true)
  }
  if(index===0)plaque(stage,'SHIPPING',4.31,.012,.99,2.13,.65,true,true)
  const trolley=group(stage,-5.79,0,1)
  fixtures(trolley,cart)
  trolley.rotation.y=Math.PI/2
  const hats=[group(trolley),group(trolley)]
  for(const [i,g] of hats.entries())topHat(g,0,0,0,i?166:22)
  plaque(stage,'BELL DESK',-4.16,.013,1,2.13,.65,true,true)
  const doors=[-1,1].map(d=>{
    const grilleGroup=group(stage,0,1.58,-3.91)
    fixtures(grilleGroup,grille);grilleGroup.scale.x=d
    return grilleGroup
  })
  const lamps=[]
  for(let i=0;i<4;i++)lamps.push(plaque(stage,['L','1','2','R'][i],(i-1.5)*.47,2.77,-3.81,.411,.42,true))
  const load=group(stage,0,.91,-4.03)
  fixtures(load,g=>{
    box(g,166,0,0,0,1.65,1.46,.45)
    for(let i=-1;i<=1;i++)box(g,56,i*.61,0,.25,.08,1.46,.073)
    for(const y of [-.65,.65])box(g,55,0,y,.25,1.7,.076,.075)
  })
  return {stage,pose(s){
    const car=s.high.lift,open=Math.max(0,1-Math.abs(car.y-14*index)*.35)
    load.visible=open>.8&&!!car.current&&car.current.owner!=='Blackie'&&car.current.phase!=='pickup'
    doors.forEach((d,i)=>{d.scale.x=(i?1:-1)*(1-.91*open);d.position.x=(i?1:-1)*1.19*open})
    lamps.forEach((l,i)=>l.material.color.setScalar(Math.round(car.y/14)===i?1:.19))
    const t=s.high.joke,u=Math.max(0,Math.min(1,(t-4)/21)),arc=Math.sin(u*Math.PI)
    const swapped=(s.high.hats>>index)&1
    trolley.position.z=1-.48*Math.sin(t/36*Math.PI*2)
    hats.forEach((h,i)=>{
      const d=i?1:-1
      h.position.set(d*.44*(t?1-2*u:swapped?-1:1),1+arc*(1.68+d*.4),arc*(1.94+d*.11))
      h.rotation.x=2*Math.PI*u*d
    })
  }}
}
