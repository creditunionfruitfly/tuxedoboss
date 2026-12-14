import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {shadow} from '../actors.js'

const point=(x,y,z)=>new T.Vector3(x,y,z)
function joint(parent,x,y,z){
  const obj=new T.Group()
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}

// Bake each rigid part to a single draw. Markings follow the head through a turn.
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.81})
function tailor(parent,detail,draw){
  const pieces=[]
  function put(g,tone,x=0,y=0,z=0,tilt=0){
    const colors=[],color=new T.Color(tone*0x010101)
    for(let i=0;i<g.attributes.position.count;i++)colors.push(color.r,color.g,color.b)
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    pieces.push(g.rotateZ(tilt).translate(x,y,z))
  }
  function oval(c,x,y,z,w,h,d,a=0,fine=false){
    const n=fine?detail*2:detail
    put(new T.SphereGeometry(1,n,n*.75).scale(w,h,d),c,x,y,z,a)
  }
  function seam(c,r,...nodes){
    const path=new T.CatmullRomCurve3(nodes.map(p=>point(...p)))
    put(new T.TubeGeometry(path,nodes.length*2,r,5,false),c)
  }
  function patch(c,points){
    const g=new T.BufferGeometry().setFromPoints(points.map(p=>point(...p)))
    const idx=[]
    for(let i=2;i<points.length;i++)idx.push(0,i-1,i)
    g.setIndex(idx)
    g.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(()=>[0,0]),2))
    g.computeVertexNormals()
    put(g,c)
  }
  const box=(c,x,y,z,w,h,d,a=0)=>put(new T.BoxGeometry(w,h,d),c,x,y,z,a)
  draw({oval,seam,patch,box,put})
  const mesh=new T.Mesh(mergeGeometries(pieces),cloth)
  parent.add(mesh)
  return mesh
}

function portrait({oval,seam,patch,put}){
  oval(41,0,0,0,.39,.342,.327,0,true)
  oval(217,.012,-.196,.24,.145,.111,.101)
  for(const side of [-1,1]){
    const s=side
    // The tips stand outside the brim, with a pale folded inner edge.
    put(new T.ConeGeometry(.165,.43,8).scale(1,1,.72),39,s*.309,.298,-.024,-s*.34)
    // Fold a light inner ear into the cone instead of suspending trim above it.
    put(new T.ConeGeometry(.095,.306,8).scale(1,1,.64),142,s*.303,.289,.013,-s*.34)
    oval(209,s*.153,.043,.29,.101,.066,.04,s*.2)
    oval(24,s*.14,.044,.316,.038,.057,.022)
    oval(255,s*.14-.015,.068,.338,.014,.013,.009)
    seam(23,.012,[s*.052,.047,.327],[s*.145,.111,.31],[s*.258,.093,.246])
    oval(s>0?233:68,s*.091,-.094,.301,.137,.099,.095,0,true)
    for(let i=-1;i<=1;i++){
      const y=-.089+.027*i
      oval(92,s*.115,y,.397,.007,.006,.004)
      seam(233,.005,[s*.145,y,.39],[s*.35,y+.038*i,.412],[s*.604,y+.082*i-.026,.357])
    }
    seam(21,.008,[0,-.11,.388],[.042*s,-.151,.386],[.106*s,-.155,.376])
  }
  oval(239,.048,.003,.326,.043,.106,.024,.32)
  oval(24,0,-.054,.399,.052,.035,.022)
  seam(24,.008,[0,-.05,.406],[0,-.096,.395],[0,-.11,.388])
  oval(50,0,.213,.227,.297,.03,.205,-.072,true)
  oval(111,0,.286,.041,.31,.125,.3,-.07,true)
  for(let j=-1;j<=1;j++){
    seam(69,.008,[.204*j,.254,.276-.018*Math.abs(j)],[.147*j,.352,.282-.055*Math.abs(j)],
      [0,.414,.042],[.147*j,.355,-.16+.025*Math.abs(j)],[.2*j,.273,-.196+.024*Math.abs(j)])
  }
  oval(60,0,.414,.042,.035,.018,.035)
}

function costume({oval,box,seam,patch}){
  oval(70,0,.09,0,.313,.443,.245,0,true)
  oval(220,0,.299,.125,.181,.262,.145)
  oval(232,0,.465,0,.287,.066,.233)
  patch(42,[[-.073,.42,.279],[0,.084,.268],[.073,.42,.279]])
  oval(38,0,.409,.25,.061,.056,.042)
  for(const s of [-1,1]){
    seam(110,.014,[s*.171,.415,.177],[s*.153,.27,.213],[0,.059,.239])
    for(let j=0;j<3;j++)seam(83,.005,[s*(.08+j*.062),.382,-.18+j*.02],
      [s*(.08+j*.072),.133,-.241+j*.028],[s*(.08+j*.06),-.16,-.199+j*.029])
  }
  // One continuous diagonal from the pouch around the opposite shoulder.
  for(const z of [-1,1]){
    seam(126,.038,[.179,-.111,z*.155],[.049,.055,z*.244],[-.115,.255,z*.219],
      [-.202,.398,z*.1],[-.211,.432,0])
  }
  box(98,.246,-.079,-.239,.373,.307,.146,-.052)
  box(146,.246,-.032,-.318,.391,.154,.025,-.052)
  box(60,.246,-.109,-.343,.068,.152,.019,-.052)
  box(221,.246,-.113,-.356,.066,.055,.011,-.052)
  box(236,.289,.093,-.226,.184,.079,.014,-.18)
}

export function blackie(scene,detail=12){
  const root=joint(scene,0,0,0),body=joint(root,0,.75,0),head=joint(body,0,.82,.025)
  const hips=joint(body,0,0,0)
  const shade=shadow(root,0,.078,0,1.6,1.25),legs=[],arms=[],feet=[]
  tailor(head,detail,portrait)
  tailor(body,detail,costume)
  for(const s of [-1,1]){
    const arm=joint(body,.301*s,.354,0),leg=joint(hips,.133*s,-.14,0)
    const foot=joint(hips,.133*s,-.659,.047)
    arms.push(arm);legs.push(leg);feet.push(foot)
    tailor(arm,detail,({oval})=>{
      oval(65,.041*s,-.188,.028,.105,.283,.107)
      oval(198,.043*s,-.426,.034,.094,.058,.092)
      oval(235,.047*s,-.508,.048,.085,.098,.086)
    })
    tailor(leg,detail,({oval})=>{
      oval(49,0,-.203,0,.124,.286,.127)
      oval(212,0,-.463,0,.095,.114,.098)
    })
    tailor(foot,detail,({oval})=>oval(228,0,0,0,.118,.091,.165))
  }
  const tail=joint(body,-.04,-.148,-.169)
  tailor(tail,detail,({seam,oval})=>{
    seam(41,.058,[0,0,0],[-.117,-.142,-.274],[-.342,-.077,-.49],[-.489,.24,-.512],[-.422,.434,-.468])
    oval(41,-.422,.434,-.468,.059,.06,.056)
  })
  return {root,body,head,legs,arms,feet,pose(p,frame){
    const moving=p.travel>.001||p.climb,phase=(p.walk||0)/2.45/1.56
    root.position.set(p.x,p.y||0,p.z)
    root.rotation.y=p.face??(Math.PI-p.yaw)
    shade.visible=!p.climb
    shade.position.y=p.room||p.roof!=null?.014:.078
    body.position.y=p.stun?.35:.75
    body.rotation.set(p.stun?1.32:p.climb?-.21:0,p.dodge?Math.PI*2*(1-p.dodge/16):0,
      p.dodge?-.4*Math.sin(Math.PI*p.dodge/16):0)
    head.rotation.set(.039*Math.sin(frame*.099),.16*Math.sin(frame*.066),0)
    // Turn both hip sockets into the direction of travel. Reverse the gait
    // when backing up so the paws still point forward in a reverse walk.
    const sign=p.strideZ<0?-1:1
    hips.rotation.y=moving?Math.atan2((p.strideX||0)*sign,(p.strideZ??1)*sign):0
    tail.rotation.y=.24*Math.cos(frame*.135)
    for(let i=0;i<2;i++){
      const u=(phase+i*.5)%1,flight=Math.max(0,(u-.43)/.57)
      // During stance, the paw travels back exactly as far as the hip advances.
      const reach=moving?1.56*(.215-u+flight):0
      const lift=moving?.16*Math.sin(Math.PI*flight):0
      const z=reach*sign,y=.519-lift
      feet[i].position.set(legs[i].position.x,-.14-y,z+.047)
      legs[i].rotation.set(-Math.atan2(z,y),0,0)
      legs[i].scale.y=Math.hypot(y,z)/.519
      arms[i].rotation.set(p.dodge?-1.57:p.climb?-2.53+reach:reach*1.36,0,
        p.dodge?(i?1:-1)*1.26:(i?1:-1)*.072)
    }
  }}
}
