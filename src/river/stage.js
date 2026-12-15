// The same surveyed eastings drive both the collision model and the piers.
// Only scenery leaves the stage. Contracts, performers' clocks and titles live in the take.
import * as T from 'three'
import {box,drum} from '../actors.js'
import {performer} from '../cast/library.js'
import {fixtures,group,topHat} from '../hat/scenery.js'
import {reach} from './perimeter.js'
import {east} from '../loop/measurements.js'
import {access,bankBlocks,bridges,ramps,connections,lower,site,gap,barrier} from './district.js'
import {parade,storySchedule} from './story.js'

function cornice(g,w,z,y){
  for(let i=0;i<3;i++)box(g,[46,159,103][i],0,y+i*.14,z,w+i*.2,.14,.36+i*.21)
}
function beacon(g,x,z,y=0){
  box(g,92,x,y+.22,z,.8,.44,.8)
  box(g,171,x,y+.52,z,.68,.16,.68)
  drum(g,44,x,y+1.85,z,.115,2.63)
  for(const a of [.71,2.8,3,4.21])drum(g,113,x,y+a,z,.21,.088)
  box(g,239,x,y+3.62,z,.42,1.04,.42)
  for(const d of [-1,1])for(const b of [-1,1])box(g,43,x+d*.22,y+3.62,z+b*.22,.048,1.24,.05)
  box(g,51,x,y+4.23,z,.62,.12,.62)
  drum(g,211,x,y+4.46,z,.067,.4)
}
function span(g,x,i){
  const bridge=group(g,x,0,-135)
  box(bridge,59,0,-.34,0,11.4,.66,42)
  for(let k=-10;k<=10;k++)box(bridge,173,0,.006,k*2,.086,.01,1.2)
  for(let a of [-1,1]){
    box(bridge,127,a*4.82,.018,0,1.47,.081,42)
    for(let j=-20;j<21;j++)box(bridge,78,a*4.82,.06,j,1.47,.012,.04)
    for(let z of [-20,-9,9,20])beacon(bridge,a*5.86,z)
    for(let y of [.24,1.1])box(bridge,65,a*5.65,y,0,.31,.18,42)
    for(let j=-40;j<=40;j++)box(bridge,83,a*5.62,.66,j*.515,.082,.82,.082)
    const high=i===1,steel=i!==3
    const y=z=>high?6.12:steel?.66+Math.abs(z)*.125:-1.3-Math.pow(z/12,2)
    for(let j=-10;j<10;j++){
      const z=j*2,h=y(z),h2=y(z+2)
      box(bridge,41,a*5.94,(h+h2)/2,z+1,.44,.36,Math.hypot(2,h2-h)+.08).rotation.x=-Math.atan((h2-h)/2)
      box(bridge,65,a*5.94,h/2,z,.32,Math.abs(h),.25)
      box(bridge,49,a*5.94,h/2,z+1,.23,.15,Math.hypot(2,h)).rotation.x=(j%2?1:-1)*Math.atan(h/2)
      if(high&&j%2===0)box(bridge,69,0,6.03,z,12,.38,.29)
    }
    for(const end of [-1,1]){
      const tower=group(bridge,a*7.62,-.04,18.7*end)
      box(tower,113,0,-3.4,0,3.9,9.6,4.32)
      for(const side of [-1,1]){
        box(tower,56,side*1.52,2.42,0,.2,2.25,3.12)
        box(tower,189,0,2.41,side*1.5,3.08,2.12,.13)
        for(let j=-2;j<3;j++)box(tower,48,j*.68,2.43,side*1.61,.09,2.12,.09)
      }
      for(let j=0;j<5;j++)box(tower,j?87:43,0,3.68+j*.34,0,4-j*.64,.38,4-j*.64)
      drum(tower,194,0,5.65,0,.084,1.26)
    }
  }
  if(i===1)for(const a of [-1,1])box(bridge,38,a*1.09,6.39,0,.19,.2,42)
  if(i===3)box(bridge,79,0,-4.8,0,10,.42,42)
}
function river(scene,sign){
  const wharf=group(scene)
  const water=new T.Mesh(new T.PlaneGeometry(reach,42),new T.ShaderMaterial({
    fog:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{time:{value:0}}]),
    vertexShader:`
    #include <fog_pars_vertex>
    varying vec2 river;
    void main(){
      river=position.xy+vec2(190.,21.);
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
    fragmentShader:`
    #include <fog_pars_fragment>
    varying vec2 river; uniform float time;
    void main(){
      vec2 p=river;
      float wave=sin(2.7*p.y+time+sin(p.x*.74))+sin(p.y*4.32-p.x*.28-time)*.44;
      float shore=mix(.42,1.,smoothstep(0.,12.,min(p.y,42.-p.y)));
      float glint=pow(abs(sin(.23*p.x+wave*.56)),12.);
      float v=(.055+.044*wave+glint*.3)*shore;
      gl_FragColor=vec4(vec3(max(.018,v)),1.);
      #include <fog_fragment>
    }`
  }))
  wharf.add(water);water.rotation.x=-Math.PI/2;water.position.set(-66,-8.52,-135)
  fixtures(wharf,g=>{
    bridges.forEach((x,i)=>span(g,x,i))
    for(const z of [-156.28,-114.4]){
      for(let x=-212;x<83;x+=2.5){
        if(bridges.some(v=>Math.abs(v-x)<7))continue
        for(const y of [0,lower]){
          if(z<-150&&y)continue
          box(g,126,x,y+.63,z,.29,1.26,.34)
          box(g,176,x,y+1.21,z,2.52,.123,.41)
          box(g,83,x,y+.42,z,2.5,.096,.21)
        }
        if(z<-150)box(g,64,x,-3.21,z,2.52,6.53,.43)
        else if(x%10===-2||x%10===8){
          box(g,128,x,-2.71,z,1.16,5.42,.93)
          box(g,188,x,-.98,z,1.72,.43,1.48)
          beacon(g,x,z)
        }
      }
    }
    // Lights and structural ribs of the lower arcade.
    for(let x=-206;x<78;x+=9){
      box(g,57,x,-.66,-108,.41,.24,11.81)
      box(g,217,x,-.821,-108,.64,.127,1.62)
      box(g,35,x,-.94,-108,.11,.16,1.74)
    }
  })
  for(const [i,x] of bridges.entries()){
    const name=['FRANKLIN','WELLS','STATE','MICHIGAN'][i]
    for(const d of [-1,1])sign(wharf,name+'   •   BRIDGE',x+d*7.63,1,-135+20.9*d,d===1?0:Math.PI,3.86,.76,true,T.FrontSide)
  }
  const tug=group(wharf,-275,-8.52,-136)
  fixtures(tug,g=>{
    box(g,35,0,.44,0,14,1.32,4.32)
    box(g,184,0,1.13,0,14.34,.21,4.65)
    for(const d of [-1,1]){
      drum(g,37,d*6.71,.5,0,2.18,1.22)
      box(g,199,1,2.35,d*1.44,7.38,2.28,.15)
      for(let i=0;i<6;i++)box(g,47,-1.98+i*1.21,2.86,d*1.55,.98,.86,.08)
      box(g,68,1,2.19,d*1.55,7.51,.16,.13)
      for(let i=-2;i<=2;i++)drum(g,24,i*2.7,.76,d*2.24,.62,.31).rotation.x=Math.PI/2
    }
    box(g,54,1,3.57,0,7.96,.3,3.42)
    drum(g,39,-3.88,2.89,0,.74,4.46)
    drum(g,204,-3.88,4.31,0,.76,.48)
    drum(g,31,-3.88,5.22,0,.84,.27)
    drum(g,72,5.21,3.28,0,.06,4.73)
  })
  sign(tug,'LOUISE',1,1.68,1.57,0,3.38,.6,true)
  return (f,s)=>{
    // Wait until the nearest bank is lost in the scene fog before retiring it.
    wharf.visible=s.z<105
    if(!wharf.visible)return
    water.material.uniforms.time.value=f/20
    tug.position.set(-485+(210+f*.135)%840,-8.52+.045*Math.sin(f*.17),-136)
    tug.rotation.x=Math.sin(f*.085)*.026
  }
}
function portal(scene,g,p,sign){
  const link=!p.kind,face=p.face||-1
  const door=group(g,p.x,p.y||0,p.z-face*1.19)
  door.rotation.y=face===1?0:Math.PI
  const w=link?3.2:3.76
  box(door,24,0,1.75,0,w,3.5,.16)
  for(let d of [-1,1]){
    box(door,82,d*.63,1.38,.105,1.22,2.73,.145)
    box(door,p.rear?100:196,d*.63,1.8,.199,1.02,1.28,.042)
    box(door,45,d*.62,.62,.19,.97,.7,.05)
    box(door,208,d*.116,1.12,.246,.074,.56,.091)
    box(door,161,d*1.39,1.44,.116,.16,2.81,.23)
    for(let k=0;k<3;k++)box(door,39,d*(.33+.29*k),1.8,.23,.052,1.34,.06)
  }
  if(!p.rear){
    box(door,45,0,2.94,.4,w+.11,.12,.84)
    for(let i=-7;i<=7;i++)drum(door,236,i*.198,2.86,.78,.056,.09)
  }
  const label=link?((p.y?'↑  ':'↓  ')+p.name):p.rear?'SIDE   /   '+p.name:p.name
  sign(scene,label.toUpperCase(),p.x,(p.y||0)+3.38,p.z-face*.94,door.rotation.y,w,.78,!p.rear,T.FrontSide)
}
function blockSet(parent,b,sign,pane){
  const root=group(parent,b.x,0,b.z)
  const doors=access.filter(p=>p.block===b&&p.inside&&!p.y)
  const w=b.w,panes=[]
  fixtures(root,g=>{
    box(g,58,0,2,0,w-1.5,4,22)
    box(g,135,0,.024,0,b.j===2?w:w+3.42,.089,27.42)
    for(const d of [-1,1]){
      const wall=group(g)
      wall.rotation.y=d===1?0:Math.PI
      cornice(wall,w,12,3.88)
      cornice(wall,w,12,b.h-.38)
      for(const dx of [-1,1]){
        box(wall,121,dx*(w/2-.35),1.9,11.49,.71,3.8,1.06)
        box(wall,164,dx*(w/2-.32),.35,11.52,.84,.52,1.18)
      }
      const count=Math.round(w/4),pitch=(w-1)/count
      for(let i=0;i<count;i++){
        const x=(i-(count-1)*.5)*pitch
        const slot=doors.some(p=>p.face===d&&Math.abs(b.x+x*d-p.x)<3.29)||
          b.j===2&&d<0&&connections.some(p=>Math.abs(b.x+x*d-p.x)<3.3)
        box(wall,75,x,2.1,11.18,pitch,3.7,.37)
        if(slot)continue
        const lit=(b.i+i+b.j)%4!==1
        box(wall,lit?182:88,x,1.7,11.4,pitch-.22,2.76,.07)
        box(wall,51,x,.43,11.65,pitch,.74,1)
        box(wall,136,x,.84,11.65,pitch,.1,.94)
        for(const a of [-1,0,1]){
          box(wall,37,x+a*(pitch-.12)/2,1.89,12.025,.082,2.68,.076)
          if((b.i+b.j)%3===0)topHat(wall,x+a*.84,.91,11.72,74+a*34)
          else for(let n=0;n<2+((i+a+2)%3);n++)
            box(wall,n%2?69:149,x+a*.91,1+n*.269,11.68,.74,.253,.41).rotation.y=a*.15
        }
        box(wall,27,x,2.66,12.025,pitch,.08,.08)
        box(wall,57,x,3.44,11.8,pitch,.86,.47)
        if((b.i+b.j)%2){
          box(wall,47,x,3.06,12.37,pitch,.11,1.14).rotation.x=.24
          for(let j=-4;j<=4;j++)box(wall,j%2?167:53,x+j*pitch/9,2.87,12.89,pitch/9,.21,.13)
        }
        panes.push([d*x,d*12,pitch])
      }
      box(g,83,d*(w/2-.44),1.97,0,.88,3.89,23.4)
      for(let j=-8;j<=8;j+=4){
        box(g,58,d*w/2,1.83,j,.15,3.66,.54)
        box(g,156,d*w/2,3.6,j,.32,.36,.72)
      }
      if(b.j===1){
        box(g,68,d*(w/2-.52),b.h/2,11.95,.91,b.h,.28)
        box(g,153,d*(w/2-.52),b.h,11.95,1.23,.64,.55)
      }
    }
    if(b.j===0||b.i<3){
      const stack=group(g,w*.24,b.h,0)
      for(const a of [-1,1])for(const c of [-1,1])box(stack,51,a*1.32,1.4,c*1.32,.26,2.8,.26)
      drum(stack,101,0,4.23,0,2.03,3.82)
      for(let j=0;j<5;j++)drum(stack,54,0,2.49+j*.91,0,2.11,.14)
      drum(stack,42,0,6.28,0,2.28,.29)
    }
  })
  const glass=new T.InstancedMesh(new T.BoxGeometry(),pane,panes.length)
  panes.forEach(([x,z,w],i)=>glass.setMatrixAt(i,new T.Matrix4().makeScale(w-.19,2.26,.012).setPosition(x,1.98,z)))
  root.add(glass)
  if(b.id==='r31'){
    sign(root,'MOONLIGHT',0,5.09,12.44,0,12.39,1.78,true,T.FrontSide)
    fixtures(root,g=>{
      for(let i=-12;i<=12;i++)box(g,i%2?188:59,i*.39,6.97-Math.abs(i)*.089,12.26,.32,1.81-Math.abs(i)*.123,.2)
    })
  }
  return root
}
function drive(scene,sign,pave){
  const mid=(east[0]+east.at(-1))/2
  pave(scene,mid,-.28,-108,reach,.54,12)
  pave(scene,mid,lower-.13,-108,reach,.24,12)
  pave(scene,mid,-.18,-198,reach,.34,84)
  // The streets stop at the block faces. Bed the recessed storefronts as well,
  // leaving the two inclined roads open all the way down to the freight deck.
  for(const b of bankBlocks)if(b.j===2)pave(scene,b.x,-.13,b.z,b.w,.23,b.d)
  for(const x of east){
    const slope=ramps.includes(x)
    pave(scene,x,slope?lower/2-.106:-.11,-90,12,.2,slope?Math.hypot(24,lower):24,slope?Math.atan(lower/24):0)
  }
  const gates=access.filter(p=>p.inside).concat(connections.flatMap(p=>[p,{...p,y:lower}]))
  fixtures(scene,g=>{
    for(const p of gates)portal(scene,g,p,sign)
    for(const x of ramps){
      for(const side of [-1,1]){
        box(g,83,x+side*6,-2.68,-90,.28,5.6,24)
        for(let j=0;j<12;j++)box(g,189,x+side*5.84,-.34-j*.45,-79-j*2,.098,.23,1.66)
      }
      box(g,67,x,-.5,-102,12,.88,.41)
      sign(scene,'LOWER   •   WACKER',x,-.56,-101.72,0,7.46,.71,true,T.FrontSide)
    }
    for(let k=0;k<8;k++){
      const x=east[k]
      for(let j=0;j<13;j++)box(g,155,x,.005,-160-j*6,.11,.019,2.16)
      if(!ramps.includes(x))for(let j=0;j<4;j++)box(g,155,x,.005,-80-j*6,.11,.019,2.16)
    }
    for(let j=0;j<47;j++){
      const x=mid-138+j*6
      for(const y of [0,lower])box(g,141,x,y+.004,-108,2.62,.016,.11)
      if(!ramps.some(v=>Math.abs(v-x)<9)){
        box(g,74,x,lower+2.52,-101.9,6,5.05,.18)
      }
    }
    for(const b of bankBlocks.filter(b=>b.j===2)){
      box(g,72,b.x,lower+2.47,-101.68,b.w,5,.44)
      for(const d of [-1,1])box(g,126,b.x+d*(b.w/2-.21),lower+2.39,-101.86,.41,4.78,.52)
    }
    for(const x of east)if(!ramps.includes(x))box(g,71,x,-3,-101.8,12,5,.32)
    for(const p of [site('pip'),site('lot')]){
      const z=p.z-1.7*p.face
      for(const a of [-1,1])box(g,59,p.x+a*1.65,1.55,z,.139,3.11,.139)
      box(g,54,p.x,2.98,z,3.72,1.01,.12)
      sign(scene,p.id==='lot'?'TO   LET':'DAILY   STAR',p.x,2.99,z+.09,0,3.6,.93,true,T.FrontSide)
    }
  })
  for(let j=0;j<east.length;j++){
    const x=east[j],s=ramps.includes(x)?'RAMP':'UPPER'
    sign(scene,'WACKER   /   '+s,x+(j===7?-10:10),4.82,-102.4,Math.PI,6.14,.92,true,T.FrontSide)
  }
}
function vacantLot(scene,sign,b){
  fixtures(scene,g=>{
    box(g,83,b.x,.19,b.z,b.w,.39,24)
    for(let j=0;j<30;j++){
      const x=b.x+(.5+j)*b.w/30-b.w/2
      box(g,65+j%4*13,x,1.18,b.z+11.88,b.w/30-.02,2.22+.28*Math.sin(j),.17)
      box(g,61,x,1.39,b.z-11.88,b.w/30-.03,2.64,.17)
    }
    for(const d of [-1,1]){
      box(g,75,b.x+d*b.w/2,1.18,b.z,.14,2.33,24)
      for(let j=0;j<4;j++)box(g,41,b.x+d*10,2,b.z-7+j*5,.2,4,.23)
    }
    for(let j=0;j<19;j++)box(g,117,b.x+Math.sin(j*39)*9,.89,b.z+Math.cos(j*8)*7,1.8,1.02,1.3).rotation.y=j
  })
  sign(scene,'MOONLIGHT    /    FUTURE SITE',b.x,1.34,b.z+12.03,0,8.5,1.51,false,T.FrontSide)
}
function bandstand(stand,sign){
  const caps=[]
  fixtures(stand,g=>{
    for(const d of [-1,1]){
      for(let z=-5;z<=5;z+=2)box(g,56,d*.77,.36,z,.09,.72,.12)
      for(let i=0;i<31;i++)box(g,i%2?38:231,d*.76,.63,(i-15)*.365,.12,.29,.38)
      drum(g,38,0,2,d*4.88,.098,4.23)
      drum(g,191,0,4.21,d*4.88,.15,.3)
    }
    for(let j=-10;j<=10;j++){
      const y=4.02-.8*Math.cos(j*.143)
      box(g,55,0,y,j*.481,.055,.069,.528).rotation.x=-.24*Math.sin(j*.143)
      for(let k=0;k<5;k++)box(g,j%2?202:93,0,y-.06-k*.085,j*.481,.04,.092,.39-.072*k)
    }
    for(const z of [-3.65,3.65]){
      drum(g,35,0,1.29,z,.59,.75).rotation.z=Math.PI/2
      for(const d of [-1,1]){
        drum(g,218,d*.391,1.29,z,.54,.04).rotation.z=Math.PI/2
        drum(g,48,d*.42,1.29,z,.185,.04).rotation.z=Math.PI/2
        box(g,100,d*.38,2.11,z,.049,.78,.049).rotation.x=d*.68
        box(g,194,d*.38,2.41,z+.27*d,.136,.136,.136)
      }
    }
  })
  for(const d of [-1,1])sign(stand,'NEWSBOYS   •   BENEFIT',d*.12,4.08,0,d*Math.PI/2,6.27,.87,true,T.FrontSide)
  for(let i=0;i<3;i++){
    const cap=group(stand,0,2.1,(i-1)*2.18)
    topHat(cap,0,0,0,37+i*33)
    caps.push(cap)
  }
  const players=['brass','keys','bass'].map((name,i)=>{
    const actor=performer(stand,name,1),prop=group(stand)
    fixtures(prop,g=>{
      if(!i){
        drum(g,174,0,.13,.22,.062,.63).rotation.x=Math.PI/2
        for(let j=0;j<5;j++)drum(g,136+j*16,0,.13,.42+j*.05,.083+j*j*.012,.06).rotation.x=Math.PI/2
        drum(g,44,0,.13,.46+.2,.221,.029).rotation.x=Math.PI/2
        for(let j=-1;j<=1;j++)drum(g,149,.078*j,.19,.19,.022,.23)
      }else if(i===1){
        box(g,41,0,-.12,.17,.91,.25,.48)
        for(let j=-6;j<=6;j++)box(g,187,.068*j,.033,.19,.06,.08,.36)
        for(let j=-5;j<=5;j++)if(j%3)box(g,36,.068*j+.03,.092,.28,.044,.068,.19)
      }else{
        for(const dy of [-.41,.023])drum(g,83,0,dy,.17,dy<0?.362:.266,.184).rotation.x=Math.PI/2
        box(g,56,0,.388,.195,.132,1.33,.19)
        for(let j=-1;j<=1;j++)box(g,172,.037*j,.227,.3,.007,1.55,.01)
      }
    })
    return {actor,prop}
  })
  return (s,f)=>{
    const a=s.x>barrier?1:-1
    players.forEach(({actor,prop},i)=>{
      const z=(i-1)*2.18,face=a*Math.PI/2
      actor.pose({x:0,z,face,take:['Play','Stride','Pluck'][i],loop:true},f)
      const beat=Math.sin((f+4*i)*Math.PI/12)
      prop.position.set(a*.318,1.03+beat*.032,z+(i===2?.39:0))
      prop.rotation.y=face
      const u=Math.min(1,Math.max(0,(f-(s.bandGag??-100)-i*3)/26))
      const arc=4*u*(1-u)
      caps[i].position.set(0,1.72+arc*.91+.044*beat,z-.22*arc)
      caps[i].rotation.x=u*Math.PI*2
    })
  }
}
function cast(scene,sign){
  const stand=group(scene,barrier,0,-108)
  let band
  const extras=new Map()
  return (s,f)=>{
    stand.visible=parade(s)&&s.z< -54
    for(const actor of extras.values())actor.root.visible=false
    const posts=['pip','lot']
    if(stand.visible&&gap(s,stand.position)<48){
      band??=bandstand(stand,sign)
      band(s,f)
    }
    for(const id of posts){
      const p=site(id)
      if(gap(s,p)>42||s.y<0)continue
      const name=storySchedule(s,id).actor
      const key=id+name
      if(!extras.has(key))extras.set(key,performer(scene,name,1))
      const a=extras.get(key)
      a.root.visible=true
      const z=p.z+(id==='lot'?-.79:-.89)
      const take=name==='pip'?'Read':name==='alma'?'Welcome':'Idle'
      a.pose({x:p.x,z,face:Math.atan2(s.x-p.x,s.z-z),take,loop:true},f)
    }
  }
}
export function buildBanks(scene,{sign,pave,skins,pane,obstacles}){
  const banks=group(scene)
  const water=river(banks,sign)
  drive(banks,sign,pave)
  const stagehands=new Map()
  for(const b of bankBlocks){
    if(b===site('lot').block){vacantLot(banks,sign,b);continue}
    const skin=skins[(b.i+2*b.j)%4][b.h<22?0:b.h<36?1:2]
    box(banks,skin,b.x,(b.h+3.85)/2,b.z,b.w,b.h-3.85,24)
    box(banks,89,b.x,b.h,b.z,b.w+.28,.18,24.28)
    box(banks,72,b.x,1.93,b.z,b.w-1.68,3.86,21.8)
  }
  let players
  return (frame,s)=>{
    banks.visible=s.z<145
    water(frame,s)
    if(s.z< -60)players??=cast(scene,sign)
    players?.(s,frame)
    for(const b of bankBlocks){
      if(b===site('lot').block)continue
      const d=gap(b,s),old=stagehands.get(b)
      if(d<88&&!old){
        const root=blockSet(banks,b,sign,pane)
        stagehands.set(b,{root,drop:obstacles.add(root)})
      }
      if(d>111&&old){
        old.drop()
        old.root.removeFromParent()
        old.root.traverse(o=>{
          if(o.isInstancedMesh)o.dispose()
          if(o.material===pane)o.geometry.dispose()
          else if(o.isMesh){
            if(!o.isInstancedMesh){o.geometry.dispose();o.material.map.dispose()}
            o.material.dispose()
          }
        })
        stagehands.delete(b)
      }
    }
  }
}
