import {performer} from '../cast/library.js'

// The stride distance is recorded by the simulation. Sample the authored
// stance at that distance so an obstruction cannot make the legs cycle.
export function movement(p,frame){
  const cue=p.performance,t=frame-(cue?.start??-1)
  if(p.climb){
    const {up,t,frames}=p.climb
    if(t<5)return ['Mount',t*2]
    if(frames-t<5)return ['Dismount',8-2*(frames-t)]
    return [up?'LadderUp':'LadderDown',(up?p.y:-p.y)/.85*16,true]
  }
  if(p.driving){
    if(['Board','Brake'].includes(cue?.name)&&t<12)return [cue.name,t]
    if(p.wheel)return [p.wheel>0?'SteerRight':'SteerLeft',Math.abs(p.wheel)]
    return ['Drive',frame,true]
  }
  if(p.stun)return ['Slip',18-p.stun]
  if(p.dodge)return ['Dodge',16-p.dodge]
  const duration={Enter:12,Exit:12,Dispatch:20,Quiet:24,Copy:24,Collect:27,Alight:12,Decline:24,RoofDrop:27,NightDrop:27}
  if(cue&&t<duration[cue.name]&&(!p.travel||t<4))return [cue.name,t]
  if(p.travel>.0001){
    const d=p.walk/2.45
    if(Math.abs(p.strideX)>.8)return [p.strideX>0?'StepRight':'StepLeft',d*22/1.04,true]
    if(p.strideZ<0)return ['Back',d*24/1.34,true]
    if(p.travel>.27)return ['Run',d*16/2.36,true]
    return ['Walk',d*24/1.71,true]
  }
  if(!p.room&&p.steering)return [p.steering>0?'TurnRight':'TurnLeft',frame,true]
  return ['Idle',frame,true]
}

export function blackie(scene,detail=12){
  const actor=performer(scene,'blackie',detail===12?0:1)
  actor.pose=(p,frame)=>{
    actor.place(p)
    actor.play(...movement(p,frame))
    // A diagonal uses the same planted straight-ahead cycle in travel space.
    if(p.travel&&Math.abs(p.strideX)>.01&&Math.abs(p.strideZ)>.01&&!p.driving&&!p.climb){
      const angle=Math.atan2(p.strideX,p.strideZ)
      actor.root.rotation.y+=angle-(p.strideZ<0?Math.sign(angle)*Math.PI:0)
    }
  }
  return actor
}
