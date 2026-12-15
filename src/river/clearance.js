import {MathUtils} from 'three'
import {blocks,tower} from '../sim.js'
import {sidewalkHeight} from '../city.js'
import {extensions} from '../loop/grid.js'
import {access,bankBlocks} from './district.js'

const smooth=MathUtils.smoothstep
const fronts=[...blocks,...extensions,...bankBlocks]

// The ladder is 28 cm in front of Blackie's simulation origin. Hold the
// authored grip against its near edge and look down past the brim on descent.
// Apply an absolute neck angle, even on repeated exposures of a stopped take.
function ladder(actor,s){
  const {i,south,up}=s.climb,b=blocks[i],side=south?1:-1
  const edge=south?b.fire:b.ladder,roof=south?b.south:b.landing
  const p=actor.root.position
  const top=3*(b.h-s.y)
  // Lead with the last pull, then spend the last four ticks stepping over
  // the sill. A descent traverses the same arc backwards to take the rail.
  const over=1-smooth(top,0,4)
  const lead=1.37*(1-smooth(top,4,13))
  p.y=Math.min(s.y+lead,b.h+.035)+.11*Math.sin(Math.PI*over)
  p.y+=sidewalkHeight*(1-smooth(s.y,0,1.4))
  const onRail=actor.action==='LadderUp'||actor.action==='LadderDown'
  if(onRail&&lead)actor.play(actor.action,(up?1:-1)*p.y*16/.85,true)
  const pull=onRail?1:Math.min(1,top/4,s.y*.75)
  actor.joint('Neck').rotation.x=onRail?(up?-.23:-.4):-.56*pull
  const reach=onRail?.09:.115+.215*(1-smooth(pull,0,1))
  p.z=MathUtils.lerp(edge.z+side*reach,roof.z,over)
}

// Frontages are recessed glass with proud piers. Project only the rendered
// suit clear of the trim. Use, collisions and saved marks retain street space.
function frontage(s,b,northSouth){
  const feather=(x,w)=>1-smooth(Math.abs(x),w,w+.85)
  if(b.ladder){
    if(northSouth){
      const escape=s.z<b.z?b.ladder:b!==tower&&b.fire
      if(b===tower&&s.z<b.z||b.i===5&&s.z>b.z){
        const gap=Math.abs((b===tower?Math.abs(s.x-b.x):s.x-b.x)-6)
        if(gap<3)return .22+.51*feather(gap,2.09)
      }
      if(escape)return .22+.35*feather(s.x-escape.x,1.01)
    }else if(b.i===6&&s.x<b.x||b.i===9&&s.x>b.x){
      const door=b.i===6?-28.6:13
      return .22+.37*feather(s.z-door,1.98)
    }
    return .22
  }
  if(northSouth&&b.id.startsWith('r')){
    for(const door of access)if(Math.abs(s.z-door.z)<1.7&&Math.abs(s.x-door.x)<2.5)
      return .1+.41*feather(s.x-door.x,1.9)
  }
  return .17
}

export function clearPose(actor,s,view){
  if(s.climb){
    ladder(actor,s)
    // On Lake the boom runs through the elevated line. Slide the near
    // plane beyond the girder as it passes, keeping the same framing and
    // room for the slung box on the camera side of Blackie's back.
    if(view&&!s.climb.south&&s.climb.i<3)
      view.near=.07+3.55*smooth(s.y,1,3.5)*(1-smooth(s.y,11,14))
    return
  }
  if(s.driving||s.room||s.loop.ride||s.print?.trip||s.roof!==null||
    actor.action==='Alight'||actor.action==='Board')return
  const p=actor.root.position
  // Maximum horizontal sweeps of the street rig. A fall extends the brim
  // behind the shoulders, a spin throws both paws out to the sides.
  const radius=actor.action==='Slip'?.85:actor.action==='Dodge'?.68:.56
  for(const b of fronts){
    const x=s.x-b.x,z=s.z-b.z
    const dx=Math.abs(x)-(b.w||24)/2,dz=Math.abs(z)-(b.d||24)/2
    if(dx>1.85||dz>1.85||Math.max(dx,dz)<0)continue
    const axis=dz>dx?'z':'x',gap=Math.max(dx,dz)
    if(s.z>=-78)p.y=Math.max(p.y,sidewalkHeight*(1-smooth(gap,1.5,1.85)))
    const stand=radius+frontage(s,b,axis==='z')
    if(stand<=gap)continue
    if(dx>0&&dz>0){
      const k=Math.max(0,stand/Math.hypot(dx,dz)-1)
      p.x=s.x+Math.sign(x)*dx*k
      p.z=s.z+Math.sign(z)*dz*k
    }else p[axis]=s[axis]+Math.sign(s[axis]-b[axis])*(stand-gap)
  }
}
