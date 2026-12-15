import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {roster,bytes} from './assets.js'
import {shadow} from '../actors.js'

const masters=new Map()
let ready

// The two woven swatches are monochrome PNGs without scanline filters.
// Read the embedded bytes directly. This avoids object URLs, network and DOM
// dependencies in native/file builds and exercises the same data in Node.
function embedded(parser){
  return {
    name:'TalkieWardrobe',
    beforeRoot(){
      const {nodes,scenes}=parser.json
      const ids=nodes.find(n=>n.extensions?.MSFT_lod)?.extensions.MSFT_lod.ids
      if(!ids||ids.length!==2)throw Error('Missing cast detail levels')
      scenes[0].nodes.push(...ids)
    },
    async loadTexture(index){
      const image=parser.json.images[parser.json.textures[index].source]
      const source=await parser.getDependency('bufferView',image.bufferView)
      const view=new DataView(source)
      const width=view.getUint32(16),height=view.getUint32(20)
      if(width!==64||height!==64||view.getUint8(25)!==0||view.getUint32(37)!==0x49444154)
        throw Error('Unknown textile encoding')
      const pixels=new Uint8Array(await new Response(new Blob([source.slice(41,41+view.getUint32(33))])
        .stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
      const rgba=new Uint8Array(width*height*4)
      for(let y=0;y<height;y++){
        if(pixels[y*65])throw Error('Unexpected weave scanline')
        for(let x=0;x<width;x++){
          const i=(y*width+x)*4
          rgba.fill(pixels[y*65+x+1],i,i+3)
          rgba[i+3]=255
        }
      }
      const map=new T.DataTexture(rgba,width,height)
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.magFilter=T.LinearFilter
      map.minFilter=T.LinearMipmapLinearFilter
      map.generateMipmaps=true
      map.colorSpace=T.SRGBColorSpace
      map.needsUpdate=true
      return map
    }
  }
}

export function loadCast(){
  return ready??=Promise.all(roster.map(async name=>{
    const file=await new GLTFLoader().register(embedded).parseAsync(await bytes(name),'')
    file.scene.traverse(o=>{
      if(o.isSkinnedMesh){
        // The animated bounds include a swept tail, low falls and the brim.
        o.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.88)
      }
    })
    masters.set(name,file)
  }))
}

export function inventory(){
  return new Map(roster.map(name=>[name,new Map(masters.get(name).animations.map(a=>[a.name,Math.round(a.duration*24)]))]))
}

export function performer(scene,name,level=1){
  const asset=masters.get(name)
  if(!asset)throw Error('Unavailable performer '+name)
  const root=new T.Group(),model=clone(asset.scene)
  root.name=name
  root.add(model)
  scene.add(root)
  const levels=[0,1,2].map(i=>model.getObjectByName('Detail'+i))
  const mixer=new T.AnimationMixer(model),clips=new Map(asset.animations.map(c=>[c.name,c]))
  const joint=k=>model.getObjectByName(k.replaceAll('.',''))
  const shade=shadow(root,0,.032,0,name==='the-boss'?2.04:1.12,name==='the-boss'?1.58:.94)
  let active,take,detail=-1
  function lod(i){
    if(detail===i)return
    levels.forEach((mesh,j)=>{mesh.visible=i===j})
    detail=i
  }
  // Animation time is an absolute exposure. Repeating a draw, pausing or
  // changing detail never advances an actor or consumes simulation events.
  function play(id,t,loop=false){
    if(id!==take){
      const clip=clips.get(id)
      if(!clip)throw Error(name+' has no action '+id)
      active?.stop()
      active=mixer.clipAction(clip)
      active.setLoop(T.LoopOnce,1)
      active.clampWhenFinished=true
      active.reset().play()
      take=id
    }
    const end=Math.round(clips.get(id).duration*24)
    const frame=loop?T.MathUtils.euclideanModulo(t,end):T.MathUtils.clamp(t,0,end)
    active.paused=false
    active.time=frame/24
    mixer.update(0)
  }
  function place(p){
    root.position.set(p.x,p.y??0,p.z)
    root.rotation.y=p.face??Math.PI-(p.yaw||0)
    shade.visible=!(p.climb||p.driving||p.noShadow)
  }
  function pose(p,frame){
    place(p)
    if(p.take)play(p.take,p.tick??frame,p.loop)
    else play('Idle',frame,true)
  }
  lod(level)
  return {name,root,model,levels,clips,joint,pose,place,play,lod,shade,get action(){return take},
    feet:[joint('Foot.R'),joint('Foot.L')],head:joint('Head'),body:joint('Waist'),
    arms:[joint('Arm.R'),joint('Arm.L')],legs:[joint('Thigh.R'),joint('Thigh.L')]}
}
