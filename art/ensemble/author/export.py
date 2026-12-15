"""Publish nothing. Compile the saved Blender rigs and Actions to local glTF 2.0 binaries."""
from pathlib import Path
from collections import defaultdict
from struct import pack
import bpy, sys, json, zlib
import numpy as np
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from skeleton import label

F32='<f4'
# Right-handed axis conversion. Keep a forward-facing character facing the viewer.
def stage(v):
    x,y,z=v
    return [x,z,-y]


def append(items, value):
    items.append(value)
    return len(items)-1


def textile(name):
    # Repeatable weave swatches in sRGB. The UV coordinates come from the garment cut.
    y,x=np.mgrid[0:64,0:64]/64
    if name=='Pinstripe':
        light=.235+.765*np.maximum(0,np.cos(x*np.pi*2))**18
    else:
        light=.63+.33*np.sin((y*3+np.abs(x-.5)*3)*np.pi*2)
    samples=np.rint(np.power(light,1/2.2)*255).astype('u1')
    def chunk(tag,data):
        return pack('>I',len(data))+tag+data+pack('>I',zlib.crc32(tag+data))
    pixels=b''.join(b'\x00'+row.tobytes() for row in samples)
    return (b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',pack('>2I5B',64,64,8,0,0,0,0))+
            chunk(b'IDAT',zlib.compress(pixels,9))+chunk(b'IEND',b''))


class File:
    def __init__(self,name):
        self.name=name
        self.data=bytearray()
        self.doc={'asset':{'version':'2.0','generator':'Tuxedo Boss • Reel I'},
                  'scene':0,'scenes':[{'nodes':[0],'name':name}],
                  'extensionsUsed':['MSFT_lod']}
        for key in ['accessors','bufferViews','nodes','meshes','skins','materials','animations','textures','images']:
            self.doc[key]=[]
        self.materials={}
        self.names=[]
        self.rest={}
        self.timing={}

    def view(self,raw):
        offset=len(self.data)
        self.data.extend(raw)
        self.data.extend(bytes((-len(self.data))%4))
        return append(self.doc['bufferViews'],dict(buffer=0,byteOffset=offset,byteLength=len(raw)))

    def array(self,arr,dtype=F32,normalized=False,bounds=False):
        arr=np.ascontiguousarray(arr,dtype=dtype)
        width=arr.shape[-1] if arr.ndim>1 else 1
        info={'bufferView':self.view(arr.tobytes()),'componentType':{F32:5126,'<u2':5123,'u1':5121}[dtype],
              'count':len(arr),'type':{1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[width]}
        if normalized:info['normalized']=True
        if bounds:
            table=arr.reshape((-1,width))
            info.update(min=table.min(0).tolist(),max=table.max(0).tolist())
        return append(self.doc['accessors'],info)

    def material(self,name):
        if name not in self.materials:
            pbr=dict(roughnessFactor=.74,metallicFactor=0)
            if name!='Silver':
                png=self.view(textile(name))
                image=append(self.doc['images'],dict(bufferView=png,mimeType='image/png'))
                pbr['baseColorTexture']=dict(index=append(self.doc['textures'],dict(source=image)))
            self.materials[name]=append(self.doc['materials'],dict(name=name,doubleSided=True,
                                                        pbrMetallicRoughness=pbr))
        return self.materials[name]

    def skeleton(self,arm):
        self.names=[b.name for b in arm.data.bones]
        assert self.names[0]=='Root'
        inverse=[]
        for b in arm.data.bones:
            bind=stage(b.head_local)
            m=np.eye(4)
            m[3,:3]=-np.array(bind)
            inverse.append(m.ravel())
            v=stage(b.head_local-b.parent.head_local) if b.parent else bind
            self.rest[b.name]=v
            o=dict(name=b.name,translation=v)
            if b.children:o['children']=[self.names.index(c.name) for c in b.children]
            self.doc['nodes'].append(o)
        self.doc['skins'].append(dict(joints=list(range(len(inverse))),skeleton=0,
                                           inverseBindMatrices=self.array(inverse)))

    def motion(self,action):
        clip=dict(name=action.name,samplers=[],channels=[])
        n=action['ticks']
        bag=action.layers[0].strips[0].channelbag(action.slots[0])
        paths=defaultdict(dict)
        for f in bag.fcurves:
            bone=f.data_path.split('"')[1]
            prop=f.data_path.split('.')[-1]
            paths[bone,prop][f.array_index]=f
        for (bone,prop),axes in paths.items():
            count=4 if prop=='rotation_quaternion' else 3
            frames=list(range(n+1))
            raw=np.array([[axes[j].evaluate(i+1) for j in range(count)] for i in frames])
            if prop=='rotation_quaternion':
                if np.abs(raw-[1,0,0,0]).max()<.00001:continue
                values=raw[:,[1,3,2,0]]*[1,1,-1,1]
                values/=np.linalg.norm(values,axis=1)[:,None]
                path='rotation'
            elif prop=='location':
                if np.abs(raw).max()<.00001:continue
                values=raw[:,[0,2,1]]*[1,1,-1]+self.rest[bone]
                path='translation'
            else:
                if np.abs(raw-1).max()<.00001:continue
                values=raw[:,[0,2,1]]
                path='scale'
            if np.max(np.abs(values-values[0]))<.00001:
                frames=[0,n]
                values=values[[0,-1]]
            stamp=tuple(frames)
            if stamp not in self.timing:self.timing[stamp]=self.array(np.array(frames)/24,bounds=True)
            idx=append(clip['samplers'],dict(input=self.timing[stamp],output=self.array(values)))
            clip['channels'].append(dict(sampler=idx,target=dict(node=self.names.index(bone),path=path)))
        self.doc['animations'].append(clip)

    def mesh(self,level,parts):
        primitives=[]
        count=0
        for pattern,group in parts.items():
            verts,normals,colors,uvs,bones,weights,indices=map(list,zip(*group))
            total=0
            for arr,p in zip(indices,verts):
                arr+=total
                total+=len(p)
                count+=len(arr)//3
            assert total<65536, (pattern,total)
            attributes={
                'POSITION':self.array(np.vstack(verts),bounds=True),
                'NORMAL':self.array(np.vstack(normals)),
                'COLOR_0':self.array(np.vstack(colors),'u1',True),
                'JOINTS_0':self.array(np.vstack(bones),'u1'),
                'WEIGHTS_0':self.array(np.vstack(weights),'u1',True)}
            if pattern!='Silver':
                attributes['TEXCOORD_0']=self.array(np.vstack(uvs))
            primitives.append(dict(attributes=attributes,indices=self.array(np.concatenate(indices),'<u2'),
                                   material=self.material(pattern)))
        name='Detail'+str(level)
        mesh=append(self.doc['meshes'],dict(primitives=primitives,name=name))
        i=append(self.doc['nodes'],dict(name=name,mesh=mesh,skin=0,extras=dict(level=level,triangles=count)))
        if level==0:
            self.doc['scenes'][0]['nodes'].append(i)
            self.doc['nodes'][i]['extensions']={'MSFT_lod':{'ids':[i+1,i+2]}}
        return count

    def save(self,path):
        self.doc['buffers']=[dict(byteLength=len(self.data))]
        for key in ('textures','images'):
            if not self.doc[key]:del self.doc[key]
        info=json.dumps(self.doc,separators=(',',':'),allow_nan=False).encode()
        info+=b' '*((-len(info))%4)
        data=(pack('<4sIII4s',b'glTF',2,28+len(info)+len(self.data),len(info),b'JSON')+info+
              pack('<I4s',len(self.data),b'BIN\0')+self.data)
        with path.open('xb') as file:
            file.write(data)
        return len(data)


def stream(obj,mesh,doc,groups,level):
    # Keep shared vertices except along the unrolled seam of a lapel or trouser leg.
    nv=len(mesh.vertices)
    if not len(mesh.polygons):return
    m=np.array(obj.matrix_world)
    xyz=np.empty((nv,3),'f')
    normal=np.empty_like(xyz)
    mesh.vertices.foreach_get('co',xyz.ravel())
    mesh.vertices.foreach_get('normal',normal.ravel())
    xyz=xyz@m[:3,:3].T+m[:3,3]
    normal=normal@np.linalg.inv(m[:3,:3])
    length=np.linalg.norm(normal,axis=1)
    normal[length<1e-8]=[0,0,1]
    normal/=np.linalg.norm(normal,axis=1)[:,None]
    pos=xyz[:,[0,2,1]]*[1,1,-1]
    normal=normal[:,[0,2,1]]*[1,1,-1]
    mesh.calc_loop_triangles()
    idx=np.empty(len(mesh.loop_triangles)*3,'i')
    mesh.loop_triangles.foreach_get('vertices',idx)
    weights=np.zeros((nv,4),'i')
    bones=np.zeros_like(weights)
    refs=[doc.names.index(g.name) for g in obj.vertex_groups]
    for v in mesh.vertices:
        amounts=sorted(((g.weight,g.group) for g in v.groups if g.weight>0),reverse=True)[:4]
        assert amounts, (obj.name,v.index)
        total=sum(a for a,j in amounts)
        for i,(a,j) in enumerate(amounts):
            bones[v.index,i]=refs[j]
            weights[v.index,i]=round(a/total*255)
    weights[:,0]+=255-weights.sum(axis=1)
    mat=mesh.materials[0]
    raw=np.full(nv,mat.diffuse_color[0])
    mask=mesh.color_attributes.get('Markings')
    if mask:
        data=np.empty((nv,4),'f')
        mask.data.foreach_get('color',data.ravel())
        raw=data[:,0].copy()
    name=mat.name.split(' •')[0]
    if name=='Pupil':raw[:]=.001
    if name=='Eyes':raw*=1.16
    uv=None
    pattern='Silver'
    keep=np.arange(nv)
    if level<2 and mesh.uv_layers.get('Cut'):
        if doc.name=='the-boss' and name in ('Midnight','Pleated wool','Waistcoat','Peak'):
            pattern='Pinstripe'
            raw*=3.67
        elif name in ('Waistcoat','Cap') and doc.name in ('blackie','pip'):
            pattern='Tweed'
            raw*=1.6
    if pattern!='Silver':
        loops=np.empty(len(idx),'i')
        mesh.loop_triangles.foreach_get('loops',loops)
        arr=np.empty((len(mesh.loops),2),'f')
        mesh.uv_layers['Cut'].uv.foreach_get('vector',arr.ravel())
        uv=arr[loops]
        corners,keys,idx=np.unique(np.column_stack((idx,uv)),axis=0,return_index=True,return_inverse=True)
        idx=idx.ravel()
        keep=corners[:,0].astype('i')
        uv=uv[keys]/([3.22,3.22] if pattern=='Pinstripe' else [2.76,2.76])
    # Standard glTF vertex colours are linear and must be 4-byte aligned.
    value=np.rint(255*np.clip(raw[keep],0,1)).astype('u1')
    colors=np.column_stack((value,value,value,np.full(len(keep),255,'u1')))
    groups[pattern].append((pos[keep],normal[keep],colors,uv,bones[keep],weights[keep],idx))


def ratio(obj,level,hero):
    key=label(obj)
    facial=key.startswith(('Eye','Iris','Nose','Lip','Mouth','Muzzle','Chin','Ear'))
    if level>=1 and key.startswith(('Thread','Whisker • follicle','Cap • piping','Button rim','Strap • hole',
                                     'Satchel • saddle','Strap • saddle','Paw • pad','Dispatch • fold')): return 0
    if level>=2 and key.startswith(('Whisker','Mouth','Ear • tuft','Buckle','Horn button',
                                   'Jacket • back','Jacket • piping','Turn-up • seam','Toe','Eye • lid',
                                   'Watch • bow','Satchel • stud','Dispatch • papers','Nose • nostril')):return 0
    if level>=2 and 'binding' in key:return 0
    if key.startswith(('Whisker • tapered','Chain • link','Eye • lash')):return (.33,.18,.09)[level]
    if facial:return ((.19,.08,.026) if hero else (.092,.04,.015))[level]
    if key.startswith('Sculpt'):return ((.133,.05,.018) if hero else (.06,.028,.009))[level]
    return ((.127,.051,.017) if hero else (.068,.029,.011))[level]


def compile_file(path,out):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    name=path.stem
    actor=bpy.data.collections[name]
    objects=[o for o in actor.all_objects if o.type=='MESH' and not o.get('source_only')]
    doc=File(name)
    doc.skeleton(bpy.data.objects['Deform | '+name])
    for action in sorted(bpy.data.actions,key=lambda a:a.name):
        doc.motion(action)
    for ob in objects:
        for mod in list(ob.modifiers):ob.modifiers.remove(mod)
        decimate=ob.modifiers.new('Projection','DECIMATE')
        decimate.use_collapse_triangulate=True
    triangles=[]
    for level in range(3):
        parts=defaultdict(list)
        for ob in objects:
            amount=ratio(ob,level,name in ('blackie','the-boss'))
            if name=='the-boss':amount*=(.881,.84,.75)[level]
            elif name!='blackie':amount*=(.86,.79,.69)[level]
            count=max(1,sum(len(p.vertices)-2 for p in ob.data.polygons))
            ob.hide_viewport=not amount
            ob.modifiers['Projection'].ratio=min(1,max(amount,(16,10,6)[level]/count))
        dg=bpy.context.evaluated_depsgraph_get()
        for ob in objects:
            if not ob.hide_viewport:
                evaluated=ob.evaluated_get(dg)
                stream(ob,evaluated.data,doc,parts,level)
        triangles.append(doc.mesh(level,parts))
    out.mkdir(parents=True,exist_ok=True)
    size=doc.save(out/(name+'.glb'))
    print('EXPORT',name,triangles,len(doc.doc['animations']),size,flush=True)


if __name__=='__main__':
    folder,out,*names=sys.argv[sys.argv.index('--')+1:]
    folder=Path(folder).resolve()
    for name in names or sorted(p.stem for p in folder.glob('*.blend')):
        compile_file(folder/(name+'.blend'),Path(out).resolve())
