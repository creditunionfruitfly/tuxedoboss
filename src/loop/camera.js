import {Box3,Matrix4} from 'three'
import {cars} from './motion.js'
import {extensions,placeById} from './grid.js'
import {east} from './measurements.js'
import {ramps,lower,roadHeight} from '../river/district.js'
import {blocks,clamp,wrap} from '../sim.js'

// Outward normals and the maximum recess that clears the wall lights.
const porches=[
  {door:placeById('finch'),nx:1,nz:0,recess:.65},
  {door:placeById('hotel'),nx:-1,nz:0,recess:.81},
  {door:placeById('flats'),nx:0,nz:-1,recess:.67}
]
function falloff(distance,inner,outer){
  const t=Math.max(0,Math.min(1,(outer-distance)/(outer-inner)))
  return t*t*(3-2*t)
}
const reach=7.68
const chase={length:reach,step:.24,pad:.54,ceiling:5.55}
const upright={length:5.35,step:.09,pad:.85,ceiling:3.36}
const lowered={length:3.97,step:.09,pad:.31,ceiling:2.58}
const carBounds={left:-1.14,right:1.14,top:-2.18,bottom:2.18}

// The same x,z on Wacker describes two roads. The undercroft has a
// continuous riverside parapet and only two southbound ramp mouths.
const portals=[
  {left:-Infinity,right:Infinity,top:-Infinity,bottom:-112.96},
  {left:-Infinity,right:east[0]-5.74,top:-114,bottom:-102},
  {left:east.at(-1)+5.74,right:Infinity,top:-114,bottom:-102},
  ...[-Infinity,...ramps].map((x,i)=>({
    left:x+5.88,right:(ramps[i]??Infinity)-5.88,top:-102.84,bottom:-78
  }))
]

// Index the horizontal footprints of the actual street set once, including
// instanced fixtures and both faces of lettering. Expand the lookup by one
// chase arm so each frame needs just the bucket containing Blackie.
export function cameraGrid(){
  const grid=new Map(),cell=x=>Math.floor(x/12)
  function add(root){
    const entries=[],m=new Matrix4(),bounds=new Box3()
    root.updateWorldMatrix(true,true)
    root.traverse(o=>{
      if(!o.isMesh)return
      const geo=o.geometry
      if(!geo.boundingBox)geo.computeBoundingBox()
      for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
        if(o.isInstancedMesh)o.getMatrixAt(i,m)
        else m.identity()
        const {min,max}=bounds.copy(geo.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld))
        if(max.y<1||min.y>5.55)continue
        const box={low:min.y,left:min.x,right:max.x,top:min.z,bottom:max.z}
        const margin=reach+1
        for(let x=cell(min.x-margin);x<=cell(max.x+margin);x++){
          for(let z=cell(min.z-margin);z<=cell(max.z+margin);z++){
            const key=x+','+z
            if(!grid.has(key))grid.set(key,new Set())
            const bucket=grid.get(key)
            bucket.add(box)
            entries.push([bucket,box])
          }
        }
      }
    })
    return ()=>{for(const [bucket,box] of entries)bucket.delete(box)}
  }
  return {add,near:s=>grid.get(cell(s.x)+','+cell(s.z))||[]}
}

function clearance(s,obstacles,dx,dz,{length,step,pad,ceiling},landing){
  let arm=length
  function avoid({left,right,top,bottom},min=0,px=s.x,pz=s.z,ux=dx,uz=dz){
    if(px+arm+1<left||px-arm-1>right||pz+arm+1<top||pz-arm-1>bottom)return
    // The overlapping samples protect the full sightline. Ease the arm out
    // sideways past narrow posts instead of popping back on the first miss.
    for(let d=0;d<arm;d+=step){
      const x=px-d*ux,z=pz-d*uz
      const gap=Math.max(left-x,x-right,top-z,z-bottom)-pad
      let extra=gap
      if(gap>0){
        // A turn on foot can cover a quarter circle in 17 ticks. Reduce
        // the remaining travel gradually as a lamp approaches from the side.
        extra=s.driving?reach*(1-falloff(gap,0,.79)):(length-d)*Math.min(1,gap/.84)
      }
      arm=Math.min(arm,Math.max(min,d+extra))
    }
  }
  if(s.y<0)for(const box of portals)avoid(box)
  for(const box of obstacles.near(s))if(box.low<=ceiling&&!(s.y<0&&box.top< -78)){
    // At a north-wall landing the ladder itself is inside the padding.
    // It cannot shorten a shot looking back at it from the pavement.
    // Posts, signs and the opposite side of the street still constrain it.
    avoid(box,landing&&box.top>=landing.z?3.1*landing.weight:0)
  }
  // Include vehicles at both walking heights. This keeps the view level
  // while the arm retracts between Blackie and a parked roof.
  if(s.loop){
    const {tram,garage,traffic}=s.loop
    avoid({left:tram.x-7.5,right:tram.x+7.5,top:tram.z-1.44,bottom:tram.z+1.44})
    function vehicle({x,y=0,z,yaw}){
      if((s.y<0||y<0)&&Math.abs(s.y-y)>3)return
      const c=Math.cos(yaw),b=Math.sin(yaw)
      if(!s.driving){
        // Work in car coordinates. A world-aligned box around a diagonal
        // car can include the player even on the clear side of the door.
        const rx=s.x-x,rz=s.z-z,px=rx*c+rz*b,pz=rz*c-rx*b
        const ux=dx*c+dz*b,uz=dz*c-dx*b
        // Walking toward the door moves the camera arm away from the car.
        // Ease out of the padding as Blackie faces its nearest point.
        const ax=clamp(px,carBounds.left,carBounds.right)-px
        const az=clamp(pz,carBounds.top,carBounds.bottom)-pz
        const toward=(ax*ux+az*uz)/(Math.hypot(ax,az)||1)
        return avoid(carBounds,length*Math.max(0,toward),px,pz,ux,uz)
      }
      const w=Math.abs(b)*carBounds.bottom+Math.abs(c)*carBounds.right
      const d=Math.abs(c)*carBounds.bottom+Math.abs(b)*carBounds.right
      // A turning cab can pass nose-to-nose with another car. A bounding
      // box in front of the subject cannot interrupt the rear sightline.
      if(s.print?.trip&&(x-s.x)*dx+(z-s.z)*dz>w*Math.abs(dx)+d*Math.abs(dz))return
      avoid({left:x-w,right:x+w,top:z-d,bottom:z+d})
    }
    if(!s.driving)vehicle(s.car)
    for(const p of Object.values(garage.parked))vehicle(p)
    for(const v of traffic)vehicle(cars[v.path].at(v.m))
  }
  return arm
}

// Tilt with the slope. A descending shot may have its eye over the ramp
// while Blackie is under the slab, or the reverse when looking uphill.
// Keep the lens and its near plane below the portal lip in either case.
function underpass(s,v){
  if(!(s.y<0))return v
  const grade=(x,z)=>roadHeight(x,z,lower)-s.y
  const blend=falloff(s.y,-.9,0)
  const ceiling=-1.45+Math.max(0,v.z+102)*.33
  v.y=Math.min(ceiling,s.y+v.y+blend*clamp(.6*grade(v.x,v.z),-.6,1))
  v.ty+=s.y+blend*clamp(.6*grade(v.tx,v.tz),-.45,.45)
  if(v.walking)return v
  // The normal chase arm can rise through a tight doorway. Here a wider
  // lens must fit even a panel van entirely under a 4.86 m ceiling.
  const pitch=Math.atan2(v.y-v.ty,Math.hypot(v.tx-v.x,v.tz-v.z))
  const c=Math.cos(pitch),b=Math.sin(pitch)
  let width=0,height=0
  for(const y of [.24,2.57])for(const z of [-2.23,2.23]){
    const h=v.y-s.y-y,d=v.arm+z,depth=h*b+d*c
    width=Math.max(width,1.16/depth)
    height=Math.max(height,Math.abs(h*c-d*b)/depth)
  }
  v.fit={width,height}
  v.near=.07
  return v
}

function driveCamera(s,obstacles,dx,dz,previous){
  let arm=clearance(s,obstacles,dx,dz,chase)
  // Retract immediately for a new obstruction. After passing its edge,
  // extend over 16 game ticks, independent of how often the host repaints.
  // A different car, restored game or fresh boarding starts a new shot.
  if(previous&&previous.car===s.car&&previous.cut===s.cut&&s.frame>=previous.frame)
    arm=Math.min(arm,previous.arm+reach*(s.frame-previous.frame)/16)
  // Lift over the roof as the arm retracts. Keep enough forward aim to
  // preserve the heading even when looking almost straight down.
  const t=arm/reach,aim=.04+3.61*t*t*t
  const y=5.32-1.82*t*t,ty=.5+.74*t*t
  // At the kerb the rear can sit beneath a canopy. Keep the near plane
  // just above the tallest vehicle (van roof 2.52 m, rear extent 2.18 m).
  const pitch=Math.atan2(y-ty,arm+aim)
  const roof=(y-2.55)*Math.sin(pitch)+(arm-2.2)*Math.cos(pitch)
  const near=.07+(roof-.07)*falloff(arm,1.8,3.35)
  return {car:s.car,frame:s.frame,cut:s.cut,arm,
    x:s.x-dx*arm,y,z:s.z-dz*arm,near,widen:falloff(arm,1,5.7),
    tx:s.x+dx*aim,ty,tz:s.z+dz*aim,hide:false}
}

// Apply both lens settings every time the shot changes, including when
// leaving a car immediately beside a wall.
export function frameStreet(cam,view){
  const near=view.near??.07
  // The wider vertical field on a portrait display needs less correction
  // to fit both the pedestrian and the marker across the street.
  const portrait=cam.aspect<1
  const scale=view.walking?(portrait?.51:.56):(portrait?.32:.28)
  let zoom=1-(view.widen||0)*scale
  if(view.fit){
    const halfFov=Math.tan(cam.fov*Math.PI/360)
    zoom=Math.min(zoom,.94*halfFov/Math.max(view.fit.width/cam.aspect,view.fit.height))
  }
  if(cam.near!==near||cam.zoom!==zoom){
    cam.near=near;cam.zoom=zoom;cam.updateProjectionMatrix()
  }
  cam.position.set(view.x,view.y,view.z)
  cam.lookAt(view.tx,view.ty,view.tz)
}

// Only a new arrival starts a profile shot. Walking past the foot of a
// ladder must not take over the player's heading.
function landingView(s,previous){
  const atFoot=p=>Math.abs(s.x-p.x)<1&&Math.abs(s.z-p.z)<.72
  const resume=previous?.walking&&previous.loop===s.loop&&previous.cut===s.cut&&previous.frame<=s.frame
  const base=resume?previous.landing:blocks.find(b=>atFoot(b.ladder))?.ladder
  if(!base)return {yaw:s.yaw,landing:null}
  // Take the shorter arc back to the walking heading. Both the pan and
  // the extension of the arm follow simulation ticks, including on pause.
  const hold=atFoot(base),elapsed=resume?s.frame-previous.frame:null
  let yaw=hold?-2.08:s.yaw
  if(resume){
    const turn=elapsed*.15
    yaw=wrap(previous.yaw+clamp(wrap(yaw-previous.yaw),-turn,turn))
  }
  const room=falloff(Math.abs(s.x-base.x),1,3.2)*falloff(Math.abs(s.z-base.z),.75,2.6)
  const weight=room*falloff(Math.cos(yaw),-.49,0)
  const landing=hold||weight||Math.abs(wrap(yaw-s.yaw))>1e-6?base:null
  return {yaw,landing,wall:{z:base.z,weight},maxArm:resume?previous.arm+elapsed*.32:lowered.length}
}

export function streetCamera(s,obstacles,previous){
  if(s.driving)return underpass(s,driveCamera(s,obstacles,Math.sin(s.yaw),-Math.cos(s.yaw),previous))
  if(!s.climb&&s.roof===null&&!s.loop?.ride){
    const {yaw,landing,wall,maxArm=lowered.length}=landingView(s,previous)
    const dx=Math.sin(yaw),dz=-Math.cos(yaw)
    // Look past the normal walking distance for overhangs. Dip beneath
    // the trim before it reaches the lens, then retract for walls and posts.
    const high=clearance(s,obstacles,dx,dz,upright)
    const d=Math.min(maxArm,clearance(s,obstacles,dx,dz,lowered,wall))
    const low=falloff(high,lowered.length,upright.length)
    const tight=falloff(d,.6,3.85)
    // When backed right into a recess, look down from just under the
    // canopy. Keep the heading even if the lens has to slide sideways.
    const corner=falloff(d,0,.55)
    const y=3.014-.79*low+.17*corner
    const aim=(.79+(2.86-1.4*low)*(1-tight)-.68*corner)*(1-.9*(wall?.weight||0))
    const ty=1.08-.27*tight-.38*tight*(1-tight)
    let x=s.x-d*dx,z=s.z-d*dz
    // At the very edge of the sidewalk the actor can be closer to a
    // sconce than the lens clearance, even at zero arm length.
    for(const {door,nx,nz,recess} of porches){
      const a=x-door.x,b=z-door.z,depth=a*nx+b*nz
      if(depth< -1.25||depth>= -recess)continue
      const push=(-recess-depth)*falloff(Math.abs(a*nz-b*nx),1.95,2.8)
      x+=nx*push;z+=nz*push
    }
    return underpass(s,{yaw,arm:d,landing,frame:s.frame,cut:s.cut,loop:s.loop,
      x,y,z,tx:x+dx*(d+aim),ty,tz:z+dz*(d+aim),
      walking:true,widen:falloff(d,.55,3.7),hide:false})
  }
  const dx=Math.sin(s.yaw),dz=-Math.cos(s.yaw)
  let d=lowered.length
  // Trim the boom at the first solid facade, independently of the player collider.
  for(let k=.25;k<d;k+=.2){
    const x=s.x-k*dx,z=s.z-k*dz
    if(blocks.some(b=>s.y+1.6<b.h&&Math.abs(x-b.x)<12.45&&Math.abs(z-b.z)<12.45)||
       extensions.some(b=>s.y+1.6<b.h&&Math.abs(x-b.x)<b.w/2+.46&&Math.abs(z-b.z)<b.d/2+.46)){
      d=Math.max(.18,k-.12);break
    }
  }
  return {x:s.x-d*dx,y:s.y+1.45+d*.394,z:s.z-d*dz,
    tx:s.x+dx*3.65,ty:s.y+1.08,tz:s.z+dz*3.65,hide:d<1.03}
}
