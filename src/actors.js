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
export function sedan(scene,key='boss'){
  const van=key==='van',open=key==='racer',short=key==='coupe'||open
  const finish=van?165:open?191:short?91:44
  const g=joint(scene,0,0,0)
  shadow(g,0,.025,0,3.4,5.8)
  box(g,37,0,.59,0,1.74,.48,3.92)
  box(g,open?185:60,0,1.04,-1.21,1.32,.57,1.31)
  box(g,finish,0,.96,.51,1.83,.56,2.25)
  if(van){
    box(g,finish,0,1.516,1.186,1.98,1.885,1.85)
    box(g,38,0,2.474,1.186,2.05,.09,1.948)
    for(const d of [-1,1]){
      box(g,68,d*.469,1.542,2.116,.867,1.597,.04)
      box(g,174,d*.469,1.561,2.143,.754,1.422,.016)
      box(g,35,d*.469,1.941,2.167,.678,.473,.02)
      box(g,42,d*.996,1.572,1.186,.02,.916,1.59)
      for(let j=0;j<3;j++)box(g,210,d*1.012,1.37+j*.194,1.186,.024,.075,1.11-.153*j)
    }
  }else if(short){
    box(g,finish,0,1.227,1.194,1.706,.325,1.087)
    box(g,open?37:163,0,1.409,1.202,1.151,.042,.592)
    if(open)for(const d of [-1,1]){
      box(g,24,d*.281,1.335,-1.21,.125,.03,1.303)
      drum(g,153,d*.864,.63,-.136,.073,1.892).rotation.x=Math.PI/2
    }
  }
  // Clear windows leave the seated courier visible through the rear glass.
  const glass=paint(109).clone()
  glass.transparent=true;glass.opacity=.16;glass.depthWrite=false
  box(g,glass,0,1.48,open?-.56:short||van?-.02:.51,1.75,open?.46:.67,open?.03:short||van?1.095:2.18)
  box(g,27,0,1.105,.97,1.58,.36,.25)
  drum(g,46,-.412,1.34,-.41,.184,.041).rotation.x=1.14
  if(!open)box(g,31,0,1.85,short||van?0:.51,1.96,.16,short||van?1.33:2.38)
  for(const a of [-1,1]){
    box(g,165,0,.391,2.04*a,2.14,.097,.12)
    box(g,50,a*.88,.43,0,.38,.12,2.43)
    for(const z of open?[-.59]:short||van?[-.59,.53]:[-.59,.53,1.6])box(g,34,a*.877,1.53,z,.082,open?.39:.6,.082)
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
  if(van)return g
  drum(g,34,0,1,1.88,.49,.18).rotation.x=1.57
  drum(g,159,0,1,1.991,.308,.061).rotation.x=1.57
  return g
}
