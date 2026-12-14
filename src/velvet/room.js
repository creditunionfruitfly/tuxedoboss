import * as T from 'three'
import {box,cat,drum,shadow} from '../actors.js'

export const spawn={x:0,z:3.5}, exit={x:0,z:4.45}, counter={x:0,z:-2.4}
export const pivot={x:0,z:0}, landing={x:0,z:1.25}
const sides=[-1,1], radius=.42
// Closed bar area, the two banks of booths, then the occupied coat check.
// Both views use these footprints. A spinning brim can overhang the rack.
export const solids=[
  {x:0,z:-4,w:11,d:2},
  ...sides.map(side=>({x:side*4.65,z:-.15,w:1.7,d:5.7})),
  {...pivot,w:3.6,d:1}
]
export function walkable(x,z){
  if(!(Math.abs(x)<=5.5-radius && Math.abs(z)<=5-radius))return false
  return !solids.some(b=>{
    const dx=Math.max(0,Math.abs(x-b.x)-b.w/2),dz=Math.max(0,Math.abs(z-b.z)-b.d/2)
    return dx*dx+dz*dz<radius*radius
  })
}

// Scenic painting, one independent canvas per surface. Coordinates are in metres.
function panel(parent,x,y,z,w,h,paint,horizontal=false){
  const c=document.createElement('canvas')
  c.width=Math.ceil(w*128);c.height=Math.ceil(h*128)
  const g=c.getContext('2d')
  g.scale(c.width/w,c.height/h);g.translate(w/2,h/2)
  g.textAlign='center';g.textBaseline='middle'
  paint(g)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  mesh.position.set(x,y,z)
  if(horizontal)mesh.rotation.x=-Math.PI/2
  parent.add(mesh)
}
function lettering(g,label,size,width,color){
  g.save();g.scale(1/128,1/128)
  g.fillStyle=color;g.font='bold '+size*128+'px Georgia,serif';g.fillText(label,0,0,width*128)
  g.restore()
}
function parquet(g){
  g.fillStyle='#303030';g.fillRect(-5.5,-5,11,10)
  g.save();g.rotate(Math.PI/4)
  for(let i=-11;i<=10;i++)for(let j=-11;j<=10;j++){
    g.fillStyle=(i+j)%2?'#878787':'#666'
    g.fillRect(i*.75,j*.75,.74,.74)
  }
  g.restore()
  // Pool of light on the floor, with cooler values at the seats and skirting.
  const shade=g.createRadialGradient(0,.3,.2,0,.3,6)
  shade.addColorStop(0,'#ffffff30');shade.addColorStop(.57,'#0000000a');shade.addColorStop(1,'#050505ed')
  g.fillStyle=shade;g.fillRect(-5.5,-5,11,10)
  g.strokeStyle='#292929';g.lineWidth=.12;g.strokeRect(-3.64,-2.87,7.28,7.68)
  g.strokeStyle='#dedede';g.lineWidth=.032;g.strokeRect(-3.64,-2.87,7.28,7.68)
  // Long runner under the two porters. Pale lines turn out into either aisle.
  g.fillStyle='#252525';g.beginPath();g.roundRect(-1.92,-.65,3.84,1.3,.6);g.fill();g.stroke()
  for(const s of sides){
    g.beginPath();g.moveTo(s*1.4,1.32);g.lineTo(s*2.81,1.32);g.lineTo(s*2.81,-1.76)
    g.strokeStyle='#454545';g.lineWidth=.085;g.stroke()
    g.strokeStyle='#ddd';g.lineWidth=.035;g.stroke()
    g.fillStyle='#ddd';g.beginPath();g.moveTo(s*2.81,-1.99)
    g.lineTo(s*2.63,-1.64);g.lineTo(s*2.99,-1.64);g.fill()
  }
  g.translate(exit.x,exit.z)
  g.fillStyle='#171717';g.fillRect(-1.25,-.5,2.5,1)
  g.strokeRect(-1.18,-.43,2.36,.86)
  lettering(g,'E X I T',.56,2,'#fff')
}
function backdrop(g){
  g.fillStyle='#151515';g.fillRect(-5.5,-1.9,11,3.8)
  // Marquetry sunburst behind the counter. Leave a dark centre for Alma's ears.
  for(let i=0;i<32;i++){
    const a=Math.PI*i/32,b=a+Math.PI/32
    g.fillStyle=i%2?'#858585':'#484848'
    g.beginPath();g.moveTo(0,1.9);g.lineTo(7*Math.cos(a),1.9-7*Math.sin(a))
    g.lineTo(7*Math.cos(b),1.9-7*Math.sin(b));g.fill()
  }
  for(const r of [2.4,2.5,3.43]){
    g.beginPath();g.arc(0,1.9,r,Math.PI,2*Math.PI)
    if(r===2.4){g.fillStyle='#202020';g.fill()}
    g.strokeStyle='#d8d8d8';g.lineWidth=.035;g.stroke()
  }
  g.translate(0,-1.07)
  for(const s of sides){
    for(let i=0;i<3;i++){
      g.fillStyle='#dedede';g.fillRect(s*2.35,(i-1)*.185-.052,s*(.5+i*.27),.104)
    }
  }
  g.fillStyle='#171717';g.fillRect(-2.48,-.54,4.96,1.08)
  for(const d of [0,.07])g.strokeRect(-2.48+d,-.54+d,4.96-2*d,1.08-2*d)
  lettering(g,'VELVET PAW',.63,4.5,'#fff')
}

// The architecture shares unit boxes and drums. Bake transforms and grayscale
// paints into instance buffers so the shelves and brasswork cost two draws.
function install(scene,fixtures){
  const batches=new Map()
  fixtures.updateMatrixWorld()
  fixtures.traverse(part=>{
    if(!part.isMesh)return
    if(!batches.has(part.geometry))batches.set(part.geometry,[])
    batches.get(part.geometry).push(part)
  })
  const enamel=new T.MeshStandardMaterial({roughness:.52})
  for(const [geometry,parts] of batches){
    const batch=new T.InstancedMesh(geometry,enamel,parts.length)
    parts.forEach((p,i)=>{
      batch.setMatrixAt(i,p.matrixWorld)
      batch.setColorAt(i,p.material.color)
    })
    scene.add(batch)
  }
}

function bar(scene,set){
  panel(scene,0,1.9,-5,11,3.8,backdrop)
  box(set,32,0,.5,-3.33,7.6,1,.52)
  box(set,89,0,.978,-3.31,7.6,.144,.62)
  for(const h of [.1,.81,.9])box(set,198,0,h,-3.054,7.6,.039,.042)
  for(let i=-15;i<=15;i++)box(set,66,i*.24,.455,-3.06,.15,.59,.065)
  panel(scene,0,.46,-3.012,2.42,.64,g=>{
    g.fillStyle='#eee';g.fillRect(-1.21,-.32,2.42,.64)
    g.strokeStyle='#111';g.lineWidth=.022;g.strokeRect(-1.15,-.26,2.3,.52)
    lettering(g,'ALMA BELL',.365,2.18,'#111')
  })
  for(const side of sides){
    const x=side*2.55
    // Backlit bottle silhouettes. The central span stays open for the actor.
    box(set,185,x,1.42,-4.94,2.28,1.61,.065)
    for(const y of [.75,1.47]){
      box(set,38,x,y,-4.73,2.37,.095,.49)
      for(let k=-3;k<=3;k++){
        const bx=x+k*.27,h=[.31,.39,.25,.36][Math.abs(k)]
        const ink=k%2?37:89
        drum(set,ink,bx,y+.05+h/2,-4.77,.087,h)
        drum(set,221,bx,y+.18,-4.77,.089,.096)
        drum(set,ink,bx,y+.12+h,-4.77,.036,.15)
      }
    }
    // Pleated curtains, stepped pilasters and silver trim.
    for(let i=0;i<10;i++)drum(set,i%2?54:87,side*(3.99+.15*i),1.9,-4.8,.139,3.8)
    box(set,41,side*3.81,1.88,-4.73,.29,3.76,.49)
    box(set,158,side*3.81,1.88,-4.47,.085,3.76,.045)
    for(const y of [.3,3.4])box(set,166,side*3.81,y,-4.76,.43,.18,.67)
  }
  // The silent gramophone sits on the left end of the bar.
  box(set,41,-2.6,1.15,-3.31,.79,.2,.56)
  drum(set,134,-2.56,1.272,-3.31,.24,.05)
  drum(set,22,-2.56,1.302,-3.31,.22,.017)
  drum(set,208,-2.56,1.315,-3.31,.073,.016)
  drum(set,165,-2.91,1.415,-3.47,.044,.38)
  const profile=[[.05,0],[.09,.22],[.19,.42],[.41,.57],[.42,.61],[.38,.62],
    [.36,.59],[.15,.43],[.06,.24],[.03,0]]
  const horn=new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),12),
    new T.MeshStandardMaterial({color:0xbdbdbd}))
  horn.position.set(-2.91,1.58,-3.47);horn.rotation.set(.8,0,-.65)
  scene.add(horn)
  // Open book and pen. The centre of the bar is reserved for the tin and slip.
  box(set,21,1.4,1.083,-3.32,.78,.066,.47)
  for(const s of sides)box(set,231,1.4+s*.18,1.13,-3.32,.35,.048,.42).rotation.z=s*.09
  box(set,38,1.39,1.185,-3.3,.46,.029,.03).rotation.y=.43
  drum(set,190,-1.4,1.11,-3.29,.16,.125)
  drum(set,76,-1.4,1.2,-3.29,.041,.063)
}

function booths(scene,set,opal){
  for(const side of sides){
    box(set,36,side*5.56,1.9,0,.12,3.8,10)
    for(const h of [.12,1.27,1.38,3.55,3.76])box(set,157,side*5.48,h,0,.08,.042,10)
    // Fluted velvet backs, two cocktail tables and silk-shaded lamps per side.
    box(set,31,side*5.12,.28,-.15,.76,.56,5.7)
    for(let i=0;i<18;i++){
      const z=-2.82+i*.314
      drum(set,68,side*5.31,.82,z,.18,.79)
      box(set,85,side*5.02,.61,z,.54,.18,.3)
    }
    for(const z of [-1.47,1.35]){
      const x=side*4.34
      shadow(scene,x,.014,z,1.72,1.6)
      drum(set,33,x,.05,z,.38,.1)
      drum(set,159,x,.46,z,.074,.9)
      drum(set,28,x,.89,z,.54,.14)
      drum(set,186,x,.96,z,.523,.027)
      drum(set,52,x,1.009,z,.156,.061)
      drum(set,74,x,1.15,z,.036,.26)
      drum(scene,opal,x,1.36,z,.188,.25)
      for(const y of [1.228,1.49])drum(set,51,x,y,z,.194,.033)
    }
    for(const z of [-3.82,0,3.35]){
      const x=side*5.34
      box(set,137,x,2.39,z,.14,1.04,.65).rotation.x=Math.PI/4
      for(let k=-1;k<=1;k++){
        const h=k?.62:.91
        drum(scene,opal,side*5.19,2.37,z+.19*k,.081,h)
        for(const s of sides)drum(set,36,side*5.19,2.37+s*h/2,z+.19*k,.094,.063)
      }
    }
    // Cutaway front. Two low wings frame an unobstructed threshold.
    box(set,41,side*3.4,.066,5.05,4.2,.132,.1)
    box(set,178,side*3.4,.15,5.05,4.2,.039,.1)
  }
}

function hatCheck(scene){
  const rack=new T.Group()
  scene.add(rack)
  drum(rack,117,0,.08,0,.38,.16)
  drum(rack,199,0,.19,0,.25,.07)
  drum(rack,86,0,1.14,0,.066,1.9)
  for(const y of [.38,1.17,1.83,2.1])drum(rack,212,0,y,0,.128,.096)
  drum(rack,153,0,1.85,0,.042,2.56).rotation.z=Math.PI/2
  for(const side of sides){
    box(rack,158,side*.334,1.631,0,.81,.043,.044).rotation.z=side*.56
    box(rack,227,0,1.1,side*.086,.26,.37,.02).rotation.z=.14
    box(rack,32,0,1.205,side*.1,.093,.052,.025)
  }
  const hats=sides.map(side=>{
    const h=new T.Group(),ivory=side<0
    const felt=ivory?228:37,band=ivory?38:231,height=ivory?.41:.27
    h.position.set(side*1.28,1.84,0);rack.add(h)
    drum(h,felt,0,0,0,.51,.057)
    drum(h,felt,0,height/2,0,.38,height)
    drum(h,band,0,.092,0,.39,.093)
    drum(h,felt,0,height,0,ivory?.403:.342,.041)
    return h
  })
  const guards=sides.map(side=>{
    const guard=cat(scene,false,false)
    guard.pose({x:side*1.28,z:0,face:0},0)
    return guard
  })
  return {rack,hats,guards}
}
function bandleader(scene){
  const alma=cat(scene,false,false)
  alma.pose({x:0,z:-3.95,face:0},0)
  // Attach the silver ruff and headband to their moving joints.
  const {body,head,arms}=alma
  if(body){
    for(let i=-4;i<=4;i++){
      const t=i*.325
      box(body,207+20*(i%2),.31*Math.sin(t),.43,.238*Math.cos(t),.115,.216,.096).rotation.z=t*.66
    }
    drum(arms[1],248,0,-.352,0,.135,.132)
    drum(head,199,0,.155,0,.377,.076)
    for(let i=0;i<3;i++){
      box(head,242,.39+i*.046,.316,.157,.058,.35+i*.056,.032).rotation.z=-i*.36
    }
    drum(head,82,.326,.169,.18,.092,.079).rotation.x=Math.PI/2
  }
  return alma
}
function exchange(scene){
  const tin=new T.Group(),slip=new T.Group()
  drum(tin,178,0,0,0,.139,.3)
  for(const h of [-.15,.15])drum(tin,245,0,h,0,.15,.02)
  drum(tin,33,0,0,0,.141,.15)
  for(const s of sides)box(tin,248,0,0,s*.143,.093,.093,.01).rotation.z=Math.PI/4
  box(slip,247,0,0,0,.29,.014,.38)
  for(let i=0;i<4;i++)box(slip,39,0,.009,-.113+i*.071,i===3?.104:.214,.004,.018)
  tin.visible=slip.visible=false
  scene.add(tin,slip)
  return {tin,slip}
}

// Construct once per projector. Nothing here runs on entry, exit or frame ticks.
export function buildRoom(scene){
  scene.background=new T.Color(0x121212)
  const key=new T.DirectionalLight(0xffffff,1.6),rim=new T.PointLight(0xffffff,21,9)
  key.position.set(3,6,4);rim.position.set(-1.5,3.4,-2.8)
  scene.add(new T.HemisphereLight(0xffffff,0xa6a6a6,1.08),key,rim)
  const set=new T.Group(),opal=new T.MeshBasicMaterial({color:0xf8f8f8})
  panel(scene,0,0,0,11,10,parquet,true)
  bar(scene,set)
  booths(scene,set,opal)
  install(scene,set)
  return {...hatCheck(scene),alma:bandleader(scene),...exchange(scene)}
}
