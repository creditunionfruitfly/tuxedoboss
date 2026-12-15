// Shared collision proxies for Blackie, his satchel and the chase camera.
// The gallery and counter are removable flats when they stand behind the player.
export const scenery=[
  {x:11.5,z:9.25,w:4.58,d:2.65,h:4.09,flat:'gallery'},
  {x:11.5,z:23.01,w:3.42,d:2.2,h:3.72,flat:'check'},
  {x:25,z:24,w:4.4,d:4.4,h:6.31},
  {x:18,z:25.27,w:7.03,d:.44,h:2.81},
  ...[7.5,28.5].map(x=>({x,z:18.62,w:1.08,d:20.78,h:1.27})),
  ...Array.from({length:9},(_,i)=>({x:8+2.5*i,z:28.61,w:.13,d:.13,h:4.93}))
]
export function roofClear(x,z){
  return !scenery.some(b=>Math.abs(x-b.x)<b.w/2+.47&&Math.abs(z-b.z)<b.d/2+.47)
}
// Segment versus expanded box. An origin on a face may depart from that face.
export function sweep(origin,v,box,pad=.18){
  let lo=0,hi=1
  for(const [axis,width] of [['x','w'],['y','h'],['z','d']]){
    const a=origin[axis]-box[axis],extent=box[width]*.5+pad
    if(Math.abs(v[axis])<1e-9){if(Math.abs(a)>extent)return 1;continue}
    const u=(-extent-a)/v[axis],w=(extent-a)/v[axis]
    lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w))
    if(lo>=hi)return 1
  }
  return lo
}
export const roofBoxes=scenery.map(b=>({...b,y:42+b.h*.5}))
export function roofCamera(s){
  const origin={x:s.x,y:43.39,z:s.z}
  const x=Math.sin(s.yaw),z=-Math.cos(s.yaw)
  const motion={x:-4*x,y:1.77,z:-4*z}
  const hidden=[]
  let amount=1
  for(const b of roofBoxes){
    // Sweep the full height of the sightline, including the low hand carrying the box.
    const hit=sweep({...origin,y:42.64},{...motion,y:0},b,.39)
    if(b.flat&&hit<1)hidden.push(b.flat)
    else amount=Math.min(amount,hit)
  }
  // Raise the lens vertically above the player at a tight corner.
  const k=amount===1?1:Math.max(0,amount-.036)
  return {hidden,x:s.x+motion.x*k,z:s.z+motion.z*k,y:origin.y+motion.y*k+3.08*(1-k),
    tx:s.x+x*(.09+2.63*k),ty:42.95,tz:s.z+z*(.09+2.63*k)}
}
