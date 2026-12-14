// Every pose is sampled from an integer tick. No accumulated rotations or timers.
function ease(t,from,to){
  const u=Math.max(0,Math.min(1,(t-from)/(to-from)))
  return u*u*(3-2*u)
}
const beat=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const mix=(a,b,u)=>a+(b-a)*u

// A long lens from the open south wall keeps the near corners in frame even
// on a phone. The same screen axes apply throughout the walk and the stunt.
export function frameRoom(camera,aspect){
  camera.aspect=aspect
  camera.fov=2*Math.atan(Math.max(.305,.34/aspect))*180/Math.PI
  camera.near=.07
  camera.position.set(0,15,14)
  camera.lookAt(0,.8,0)
  camera.updateProjectionMatrix()
}

function duck(hero,t){
  const crouch=beat(t,2,8,14,21),brim=beat(t,22,27,30,35)
  const drop=.24*crouch,pitch=.55*crouch
  // Blackie's feet and hips share a carrier. Undo the waist bend there and
  // shorten the shins by exactly the height lost to the crouch.
  if(hero.feet){
    hero.legs[0].parent.rotation.x=-pitch
    hero.body.position.y=.75-drop
    hero.body.rotation.x=pitch
    for(let i=0;i<2;i++){
      hero.feet[i].position.y=-.659+drop
      hero.legs[i].scale.y=1-drop/.519
    }
  }
  hero.head.rotation.x=.35*crouch-.2*brim
  hero.head.rotation.y=.65*beat(t,16,21,24,28)-.48*beat(t,25,29,31,35)
  hero.arms[0].rotation.set(-.75*crouch-2.7*brim,0,-.15-.65*crouch)
  hero.arms[1].rotation.set(-1.37*beat(t,0,4,6,12),0,.15+.7*crouch)
}

function coatCheck({rack,hats,guards},s){
  const a=s.act
  const spin=a?.kind==='spin'?a.t:0
  const turn=s.gag==='spin'?1:ease(spin,6,16)
  // Telescope the spindle to clear both sets of ears before the half-turn.
  // The contact is on 16, followed by a small recoil of the loaded crossbar.
  const lift=.24*beat(spin,2,6,13,16)+.04*beat(spin,16,18,18,21)
  rack.rotation.y=Math.PI*turn
  rack.scale.y=1+lift
  for(let i=0;i<2;i++){
    const side=i?1:-1,guard=guards[i],hat=hats[i]
    // The porter nearest the bypass tips first. His partner follows five ticks later.
    const late=a?.x<0?i:1-i
    const tip=a?.kind==='bypass'?beat(a.t-5*late,0,4,7,13):0
    const stare=beat(spin,16,21,30,36),flinch=beat(spin,6,9,13,16)
    hat.scale.y=1/rack.scale.y
    hat.position.y=1.84+.29*tip
    hat.rotation.set(.48*tip,0,side*(.24*tip+.16*stare))
    guard.pose({x:1.28*side,z:0,face:0},s.frame)
    if(guard.head){
      guard.body.position.y=.75
      guard.head.rotation.set(.25*tip+.29*flinch,-side*.66*stare,-side*.13*stare)
      guard.arms[i].rotation.set(-2.72*tip,0,side*(.51*tip+.96*flinch))
      guard.arms[1-i].rotation.set(-1.12*stare,0,-side*.9*flinch)
    }
  }
}

function exchange({tin,slip,alma},hero,s){
  const a=s.act,active=a?.kind==='trade',t=active?a.t:0
  // The failed-commit path clears the action at 14. It can never show a slip.
  tin.visible=active&&t<14
  slip.visible=active&&t>=14
  alma.pose({x:0,z:-3.95,face:0},s.frame)
  const side=s.x>0?-1:1
  if(alma.head){
    alma.body.position.y=.75
    alma.head.rotation.set(.23*beat(t,8,13,16,20),Math.atan2(s.x,s.z+3.95),0)
    const reach=beat(t,5,10,17,22)
    alma.arms[side>0?1:0].rotation.set(-1.8*reach,0,side*.37*reach)
  }
  if(!active)return
  const reach=beat(t,0,4,6,10)+beat(t,17,22,24,29)
  const arm=hero.arms[side>0?0:1]
  arm.rotation.set(-1.76*reach,0,-side*(.07+.32*reach))
  hero.head.rotation.x=.19*beat(t,1,6,22,29)
  const paw=a.x+side*.53,bar=side*.49
  if(tin.visible){
    // Send the tin across the counter. It lands at tick 5 on the wood tap.
    const toss=ease(t,0,5),slide=ease(t,5,13)
    tin.position.set(mix(paw,bar,slide),1.21+.31*Math.sin(toss*Math.PI)+.09*slide,
      mix(a.z-.42,-3.16,toss)-.27*slide)
  }else{
    const back=ease(t,16,24),pocket=ease(t,24,29)
    slip.position.set(mix(bar,paw,back),1.3+.31*Math.sin(back*Math.PI)-.47*pocket,
      mix(-3.43,a.z-.46,back)+.2*pocket)
    slip.rotation.set(.48+.55*back,side*.28,0)
  }
}

// Master applies the base gait first, including a stationary stance for locked acts.
export function poseRoom(set,hero,s){
  coatCheck(set,s)
  if(hero.feet)hero.legs[0].parent.rotation.x=0
  else if(hero.head)hero.head.rotation.x=0
  if(s.act?.kind==='spin')duck(hero,s.act.t)
  exchange(set,hero,s)
}
