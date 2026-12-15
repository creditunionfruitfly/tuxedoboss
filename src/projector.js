import {clearPose} from './river/clearance.js'
import {interior,transit} from './river/rooms.js'
import {linkStage} from './river/link.js'
import {companyStage} from './river/company.js'
import {taxicab} from './print/cab-stage.js'
import {inside} from './print/homes.js'
import {special} from './hat/routes.js'
import {highStage} from './hat/stage.js'
import {cargo} from './hat/scenery.js'
import {roofCamera} from './hat/camera.js'
import {buildRoom} from './velvet/room.js'
import {blackie} from './velvet/blackie.js'
import {poseRoom,frameRoom} from './velvet/motion.js'
import * as T from 'three'
import {storyStage} from './cast/story.js'
import {streetCast} from './cast/street.js'
import {streetCamera,frameStreet} from './loop/camera.js'
import {spot} from './loop/grid.js'
import {construct,sidewalkHeight} from './city.js'
import {target,blocks,dist} from './sim.js'
const vertexShader=`
varying vec2 tex;
void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`
const fragmentShader=`
uniform sampler2D plate;
uniform float frame;
uniform float wear;
uniform vec2 size;
varying vec2 tex;
float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float luma(vec2 st) {return dot(texture2D(plate,st).rgb,vec3(.2126,.7152,.0722));}
void main(){
  vec2 p=tex-.5;
  vec2 jiggle=vec2(hash(vec2(frame,7.)),hash(vec2(frame,11.)))-.5;
  vec2 uv=tex+(jiggle*1.5+vec2(sin(frame*.16),0.))*wear/size;
  float light=luma(uv);
  vec2 r=vec2(2.5,0.)/size;
  float fog=(luma(uv+r)+luma(uv-r)+luma(uv+r.yx)+luma(uv-r.yx))*.25;
  float v=pow(max(0.,light+.18*max(0.,fog-.39)),.5);
  v=smoothstep(.015,1.07,v)*.93+.036;
  v*=1.-.47*dot(p,p);
  vec2 pixel=floor(gl_FragCoord.xy);
  float grain=hash(pixel+vec2(mod(frame,1024.),mod(frame*7.,197.)))-.5;
  float scratchX=hash(vec2(floor(frame/9.),1.));
  float scratch=step(abs(tex.x-scratchX-.00035*sin(24.*tex.y+frame)),.65/size.x);
  float dust=step(.99965,hash(floor(pixel/2.)+frame));
  v+=wear*(grain*(.052+.069*v)+(hash(vec2(frame,3.))-.5)*.03
       +scratch*.19*step(.78,hash(vec2(floor(frame/9.),3.)))-.54*dust);
  gl_FragColor=vec4(vec3(v),1.);
}`
export function poseLanding(hero,s,view){
  if(!view.landing)return
  // The simulation lands at street level. Plant the paws on the raised
  // sidewalk for the profile shot and step down at the curb 1.05 m away.
  const distance=dist(s,view.landing)
  hero.root.position.y=s.y+sidewalkHeight*(1-T.MathUtils.smoothstep(distance,.7,1.05))
  // Turn a backward slip along the wall so the cap clears the rungs.
  if(hero.action!=='Slip'||distance>.8||Math.cos(s.yaw)<=0)return
  const turn=T.MathUtils.smoothstep(Math.min(18-s.stun,s.stun),0,4)
  const along=s.yaw>0?Math.PI/2:-Math.PI/2
  hero.root.rotation.y=Math.PI-T.MathUtils.lerp(s.yaw,along,turn)
}
export function projector(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'})
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.07,300)
  scene.background=new T.Color(0xd3d3d3);scene.fog=new T.FogExp2(0xbababa,.016)
  scene.add(new T.HemisphereLight(0xffffff,0xc4c4c4,1.7))
  const sun=new T.DirectionalLight(0xffffff,2.26);sun.position.set(-25,35,-20);scene.add(sun)
  const key=new T.PointLight(0xffffff,21,8,1.6);scene.add(key)
  const {animate,obstacles}=construct(scene),hero=blackie(scene,12)
  const club=new T.Scene(),wide=new T.PerspectiveCamera()
  let cast,player,high,clubBox,company,link
  const streetBox=cargo(hero)
  const troupe=streetCast(scene),taxi=taxicab(scene)
  const light=new T.MeshBasicMaterial({color:0xffffff})
  const goal=new T.Mesh(new T.TorusGeometry(1.12,.068,8,48),light);scene.add(goal);goal.rotation.x=1.57
  const diamond=new T.Mesh(new T.OctahedronGeometry(.35),light);scene.add(diamond)
  const plate=new T.WebGLRenderTarget(1,1,{samples:Math.min(2,renderer.capabilities.maxSamples)})
  const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const uniforms={frame:{value:0},plate:{value:plate.texture},size:{value:new T.Vector2()},wear:{value:1}}
  const grade=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false})
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),grade))
  let lastW=0,lastH=0,story,previousStreet
  return (s,clean,exposure=null)=>{
    const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight
    if(lastW!==width||lastH!==height){
      lastW=width;lastH=height
      const k=Math.min(devicePixelRatio,Math.sqrt(1650000/(lastW*lastH)))
      const w=Math.floor(lastW*k),h=Math.floor(lastH*k)
      renderer.setSize(w,h,false);plate.setSize(w,h);uniforms.size.value.set(w,h)
      cam.aspect=w/h;cam.fov=w<h?76:61;cam.updateProjectionMatrix()
    }
    const f=exposure??s.frame
    let stage=scene,lens=cam
    if(exposure!==null){
      story??=storyStage()
      ;({stage,lens}=story(s,f,cam.aspect))
    }else if(interior(s)){
      company??=companyStage()
      ;({stage,lens}=company(s,cam.aspect))
    }else if(transit(s)){
      link??=linkStage()
      ;({stage,lens}=link(s,cam.aspect))
    }else if(special(s)||inside(s)){
      high??=highStage()
      ;({stage,lens}=high(s,cam.aspect))
    }else if(s.room){
      stage=club;lens=wide
      if(!cast){cast=buildRoom(club);player=blackie(club,8);clubBox=cargo(player)}
      player.pose(s,f)
      poseRoom(cast,player,s)
      clubBox(s.high.box==='carry'||!!s.print?.parcel)
      frameRoom(wide,cam.aspect,s)
    }else street(s,f)
    uniforms.frame.value=f%16384;uniforms.wear.value=clean?0:1
    renderer.setRenderTarget(plate);renderer.render(stage,lens)
    renderer.setRenderTarget(null);renderer.render(post,flat)
  }
  function street(s,f){
    hero.root.visible=true
    hero.pose(s,f)
    hero.lod(s.driving?1:0)
    const cue=s.performance,elapsed=f-(cue?.start??-100)
    const boarding=hero.action==='Board',leaving=hero.action==='Alight'
    hero.root.scale.setScalar(1)
    if(s.driving||leaving){
      const {x,z,yaw}=s.car,c=Math.cos(yaw),b=Math.sin(yaw)
      const u=boarding?T.MathUtils.smoothstep(elapsed,0,11):leaving?1-T.MathUtils.smoothstep(elapsed,0,11):1
      const outside=boarding?cue:s
      hero.root.scale.setScalar(1-.174*u)
      hero.root.position.set(T.MathUtils.lerp(outside.x,x-.397*c-.028*b,u),
        s.y+.528*u,T.MathUtils.lerp(outside.z,z-.397*b+.028*c,u))
    }
    troupe(s,f,hero)
    const roof=s.roof===10&&!s.climb?roofCamera(s):null
    animate(f,s,roof?.hidden)
    if(taxi(s,cam,obstacles)){
      hero.root.visible=goal.visible=diamond.visible=false;previousStreet=null
      key.position.set(s.x+1.4,s.y+3.48,s.z+1.85);return
    }
    const v=target(s),exit=v.action==='Descend',floor=v.roof==null?(exit?s.y:v.y||0):blocks[v.roof].h
    diamond.scale.setScalar(exit?.41:.8)
    goal.scale.setScalar(exit?.69:1)
    goal.position.set(v.x,floor+.125,v.z)
    diamond.visible=(!exit||dist(s,v)>5.1)&&!s.climb&&!s.loop.ride&&!(v.id&&dist(s,v)<2.35)
    goal.visible=!s.climb&&!s.loop.ride
    const marker=exit?1.18:s.roof===10?3.84:2.45
    diamond.position.set(v.x,floor+marker+Math.sin(f*.12)*.19,v.z);diamond.rotation.y=f*.081
    const dx=Math.sin(s.yaw),dz=-Math.cos(s.yaw)
    const view=streetCamera(s,obstacles,previousStreet)
    previousStreet=view
    poseLanding(hero,s,view)
    clearPose(hero,s,view)
    streetBox(s.high.box==='carry'||!!s.print?.parcel||!!s.riverStory?.hat&&!s.riverStory.wages)
    hero.root.visible=!view.hide
    frameStreet(cam,view)
    const ride=s.loop.ride
    if(ride||spot(s)?.center&&dz>.86){
      const aboard=ride&&ride.phase!=='wait'
      const offset=aboard?Math.min(1,Math.max(0,(s.z-32.13)/3.26)):0
      hero.root.visible=true
      cam.position.set(s.x+4.8+offset*2.45,1.48+offset*1.03,30.86)
      cam.lookAt(s.x-1.29-offset*2.7,1.32+offset*.53,33.86+offset*1.58)
    }
    if(roof){
      const p=roof
      hero.root.visible=true
      cam.position.set(p.x,p.y,p.z);cam.lookAt(p.tx,p.ty,p.tz)
    }
    key.position.set(s.x-dx*1.85+1.4,s.y+3.48,s.z-dz*1.85)
  }
}
