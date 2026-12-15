// The standalone build substitutes compressed GLB bytes for this Node reader.
import {readFileSync} from 'node:fs'
export async function tramBytes(){
  return Uint8Array.from(readFileSync(new URL('../../art/streetcar/madison.glb',import.meta.url))).buffer
}
