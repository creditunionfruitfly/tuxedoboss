import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Matrix4} from 'three'
import {roofSet} from '../src/hat/district.js'

test('Hat Check · striped walkways meet with no gap or overlapping top faces',()=>{
  const roof=new Group(),surfaces=[]
  roofSet(roof,()=>{},255)
  roof.updateMatrixWorld(true)
  roof.traverse(mesh=>{
    if(!mesh.isInstancedMesh)return
    mesh.geometry.computeBoundingBox()
    for(let i=0;i<mesh.count;i++){
      const matrix=new Matrix4()
      mesh.getMatrixAt(i,matrix)
      const bounds=new Box3().copy(mesh.geometry.boundingBox).applyMatrix4(matrix.premultiply(mesh.matrixWorld))
      const {min,max}=bounds
      if(min.z<16&&max.z>16&&max.x-min.x>3&&Math.abs(max.y-42.0405)<.001)surfaces.push(bounds)
    }
  })
  assert.equal(surfaces.length,2)
  const [branch,main]=surfaces.sort((a,b)=>a.min.x-b.min.x)
  assert.ok(Math.abs(branch.min.x-10.61)<1e-5)
  assert.ok(Math.abs(main.max.x-20)<1e-5)
  const overlap=branch.max.x-main.min.x
  assert.ok(Math.abs(overlap)<1e-5,'overlap in metres: '+overlap)
})
