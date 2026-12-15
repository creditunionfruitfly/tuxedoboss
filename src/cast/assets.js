// The HTML build substitutes compressed, embedded bytes at this module boundary.
import {readFileSync,readdirSync} from 'node:fs'
const dir=new URL('../../art/ensemble/web/',import.meta.url)
export const roster=readdirSync(dir).filter(f=>f.endsWith('.glb')).map(f=>f.slice(0,-4))
export async function bytes(name){
  return Uint8Array.from(readFileSync(new URL(name+'.glb',dir))).buffer
}
