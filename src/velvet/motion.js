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
    const stare=beat(spin,16,21,30,36)
    hat.scale.y=1/rack.scale.y
    hat.position.y=1.84+.29*tip
    hat.rotation.set(.48*tip,0,side*(.24*tip+.16*stare))
    guard.place({x:1.28*side,z:0,face:0})
    if(a?.kind==='spin')guard.play('Exchange',spin)
    else if(a?.kind==='bypass')guard.play('Tip',Math.max(0,a.t-5*late))
    else guard.play('Idle',s.frame,true)
  }
}

function exchange({tin,slip,alma,courier},hero,s){
  const a=s.act,active=a?.kind==='trade',t=active?a.t:0
  // The failed-commit path clears the action at 14. It can never show a slip.
  tin.visible=active&&t<14
  slip.visible=active&&t>=14
  alma.pose({x:0,z:-3.95,face:0},s.frame)
  // The staff entrance is behind the bar. Pip never blocks the two playable aisles.
  if(courier){
    const wait=s.crew?.to===0?s.crew.time:Infinity
    courier.root.visible=wait<=61
    if(wait<=61){
      const walk=Math.min(37,61-wait),contact=24-wait
      if(wait>24){
        courier.pose({x:4.18-.09*walk,z:-4.01,face:-Math.PI/2,take:'Run',loop:true},.09*walk*16/(.88*2.36))
      }else{
        courier.pose({x:.85,z:-4.01,face:-1.12,take:'Deliver'},contact)
        alma.root.rotation.y=1.09
        alma.play('ReceiveRight',contact)
        tin.visible=true
        const pass=ease(contact,3,19)
        tin.position.set(mix(.72,.23,pass),1.19+.19*Math.sin(pass*Math.PI),-3.56)
      }
      return
    }
  }
  if(!active&&s.lastPawReceipt>=0)alma.play('Thank',s.frame,true)
  const side=s.x>0?-1:1
  if(!active)return
  alma.play(side>0?'ReceiveRight':'ReceiveLeft',t)
  hero.play(side>0?'TradeLeft':'TradeRight',t)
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
  if(s.act?.kind==='spin')hero.play('Duck',s.act.t)
  if(s.act?.kind==='bypass'&&!s.travel)hero.play('Pass',s.act.t)
  exchange(set,hero,s)
}
