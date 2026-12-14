import * as T from 'three'

const paints=new Map(), shapes=new Map()
export function paint(v){
  if(typeof v!=='number')return v
  if(!paints.has(v))paints.set(v,new T.MeshStandardMaterial({color:v*0x010101,roughness:.72}))
  return paints.get(v)
}
function part(p,geo,c,x,y,z,w,h,d){
  const o=new T.Mesh(geo,paint(c))
  o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o)
  return o
}
const shape=(name,make)=>{if(!shapes.has(name))shapes.set(name,make());return shapes.get(name)}
export function box(p,...a){return part(p,shape('box',()=>new T.BoxGeometry()),...a)}
function ball(p,...a){return part(p,shape('ball',()=>new T.SphereGeometry(1,16,12)),...a)}
export function drum(p,c,x,y,z,r,h){
  return part(p,shape('can',()=>new T.CylinderGeometry(1,1,1,18)),c,x,y,z,r,h,r)
}
function joint(p,x,y,z){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
export function shadow(p,x,y,z,w,d){
  const g=shape('shade',()=>{
    const c=document.createElement('canvas');c.width=c.height=96
    const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48)
    grad.addColorStop(0,'rgba(0,0,0,.88)');grad.addColorStop(.65,'rgba(0,0,0,.45)');grad.addColorStop(1,'rgba(0,0,0,0)')
    ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
    return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
  })
  const o=part(p,shape('plane',()=>new T.PlaneGeometry()),g,x,y,z,w,d,1)
  o.rotation.x=-Math.PI/2;return o
}
export function cat(scene,blackie=true,hat=true){
  const root=joint(scene,0,0,0),body=joint(root,0,.75,0),head=joint(body,0,.82,.025)
  const fur=blackie?32:137,coat=blackie?72:48,legs=[],arms=[]
  const shade=shadow(root,0,.035,0,1.6,1.28)
  ball(body,coat,0,.09,0,.327,.452,.251)
  ball(body,222,0,.31,.12,.186,.265,.15)
  ball(body,30,0,.32,.26,.044,.16,.034)
  ball(body,240,0,.48,0,.305,.072,.236)
  ball(head,fur,0,0,0,.408,.355,.356)
  for(let side of [-1,1]){
    const leg=joint(body,.137*side,-.14,0),arm=joint(body,.3*side,.35,0)
    legs.push(leg);arms.push(arm)
    ball(leg,44,0,-.237,0,.138,.31,.149);ball(leg,219,0,-.513,.063,.127,.099,.175)
    ball(arm,coat,.031*side,-.209,0,.115,.305,.119)
    ball(arm,232,0,-.503,.022,.096,.114,.101)
    const ear=part(head,shape('ear',()=>new T.ConeGeometry(1,1,4)),fur,.274*side,.265,0,.196,.43,.145)
    ear.rotation.z=-side*.36
    ball(head,135,.29*side,.29,.063,.084,.13,.018).rotation.z=-side*.36
    ball(head,222,.106*side,-.093,.298,.143,.117,.11)
    ball(head,201,.165*side,.05,.305,.081,.084,.042)
    ball(head,16,.16*side,.052,.334,.038,.072,.029)
    ball(head,255,.14*side,.083,.363,.016,.016,.012)
    for(let k=-1;k<=1;k++){
      box(head,234,side*.322,-.10+k*.029,.37,.34,.006,.007).rotation.z=k*.15*side
    }
  }
  ball(head,30,0,-.049,.402,.055,.04,.03)
  if(blackie){
    ball(head,230,.056,.006,.351,.052,.123,.025).rotation.z=.32
    ball(head,91,0,.295,.022,.329,.151,.338).rotation.z=-.12
    ball(head,50,0,.253,.25,.303,.043,.206)
    for(let s of [-1,1])box(body,124,0,.065,s*.245,.074,.87,.047).rotation.z=-.68
    box(body,98,.237,-.087,-.207,.376,.303,.163).rotation.z=.059
    box(body,135,.237,-.046,-.297,.38,.154,.021)
    box(body,204,.235,-.091,-.317,.047,.068,.022)
  }else if(hat){
    drum(head,34,0,.256,0,.48,.04);drum(head,57,0,.367,0,.32,.22)
  }
  const path=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(-.14,-.12,-.33),
    new T.Vector3(-.38,.07,-.62),new T.Vector3(-.52,.39,-.64),new T.Vector3(-.46,.57,-.59)])
  const tail=part(body,shape('tail',()=>new T.TubeGeometry(path,18,.061,7,false)),fur,0,-.16,-.17,1,1,1)
  return {root,body,head,legs,arms,pose(p,frame){
    const stride=p.walk||0,moving=p.travel>.001||p.climb,cycle=moving?Math.sin(stride):0
    root.position.set(p.x,p.y||0,p.z)
    root.rotation.y=p.face??(Math.PI-p.yaw)
    shade.visible=!p.climb
    body.position.y=.75+.045*Math.abs(cycle)+.009*Math.sin(frame*.099)
    body.rotation.x=p.down||p.stun?1.32:p.climb?-.21:moving?.14:0
    if(p.down||p.stun)body.position.y=.35
    body.rotation.z=p.dodge?-.4*Math.sin(Math.PI*p.dodge/16):cycle*.05
    body.rotation.y=p.dodge?Math.PI*2*(1-p.dodge/16):0
    head.rotation.y=.15*Math.sin(frame*.066)
    tail.rotation.y=.34*Math.cos(frame*.135)
    for(let i=0;i<2;i++){
      const swing=cycle*(i?1:-1)
      legs[i].rotation.x=swing*.72-(p.climb?.56:0)
      arms[i].rotation.x=p.dodge?-1.57:p.climb?-2.53+swing*.54:-swing*.55
      arms[i].rotation.z=p.dodge?(i?1:-1)*1.26:0
    }
  }}
}
export function sedan(scene){
  const g=joint(scene,0,0,0)
  shadow(g,0,.025,0,3.4,5.8)
  box(g,37,0,.59,0,1.74,.48,3.92)
  box(g,60,0,1.04,-1.21,1.32,.57,1.31)
  box(g,44,0,.96,.51,1.83,.56,2.25)
  box(g,109,0,1.48,.51,1.75,.67,2.18)
  box(g,31,0,1.85,.51,1.96,.16,2.38)
  for(const a of [-1,1]){
    box(g,165,0,.391,2.04*a,2.14,.097,.12)
    box(g,50,a*.88,.43,0,.38,.12,2.43)
    for(const z of [-.59,.53,1.6])box(g,34,a*.877,1.53,z,.082,.6,.082)
    for(const b of [-1,1]){
      const z=b*1.328
      ball(g,50,a*.876,.702,z,.26,.225,.67)
      drum(g,24,a*.961,.398,z,.397,.222).rotation.z=1.57
      drum(g,160,a*1.079,.398,z,.228,.025).rotation.z=1.57
      drum(g,50,a*1.106,.398,z,.111,.035).rotation.z=1.57
    }
    ball(g,238,a*.75,1,-1.901,.167,.167,.102)
    ball(g,147,a*.71,.75,1.97,.088,.088,.054)
  }
  box(g,168,0,.988,-1.912,.913,.802,.064)
  for(let i=-5;i<=5;i++)box(g,31,i*.075,.99,-1.957,.04,.715,.04)
  drum(g,34,0,1,1.88,.49,.18).rotation.x=1.57
  drum(g,159,0,1,1.991,.308,.061).rotation.x=1.57
  return g
}
