import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import {roster,bytes} from '../src/cast/assets.js'
import {rolldown} from 'rolldown'
const models=Object.fromEntries(await Promise.all(roster.map(async name=>
  [name,deflateSync(new Uint8Array(await bytes(name)),{level:9}).toString('base64')])))
const tram=deflateSync(read('art/streetcar/madison.glb'),{level:9}).toString('base64')
const embed={
  name:'reel-one-negatives',
  load(id){
    if(id.endsWith('/src/loop/asset.js'))return `export async function tramBytes(){
      const bytes=Uint8Array.from(atob('${tram}'),c=>c.charCodeAt(0))
      return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
    }`
    if(!id.endsWith('/src/cast/assets.js'))return
    return `const models=${JSON.stringify(models)}
      export const roster=Object.keys(models)
      export async function bytes(name){
        const text=atob(models[name])
        const bytes=new Uint8Array(text.length)
        for(let i=0;i<bytes.length;i++)bytes[i]=text.charCodeAt(i)
        return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
      }`
  }
}
const bundle=await rolldown({input:'src/main.js',platform:'browser',treeshake:true,plugins:[embed]})
const {output}=await bundle.generate({format:'iife',minify:true})
await bundle.close()
if(output.length!==1)throw Error('Expected one program')
const js=output[0].code.replace(/<\/script/gi,'<\\/script')
const license=read('node_modules/three/LICENSE','utf8')
const css=read('src/look.css','utf8')
const html=read('index.html','utf8')
 .replace('/* STYLE */',()=>css)
 .replace('/* GAME */',()=> '/*\n'+license+'*/\n'+js)
 .replaceAll(/art\/(marquee|cast)\.png/g,file=>'data:image/png;base64,'+read(file).toString('base64'))
mkdirSync('dist',{recursive:true})
write('dist/index.html',html)
write('dist/.nojekyll','')
console.log('Tuxedo Boss · standalone picture · '+Buffer.byteLength(html)+' bytes')
