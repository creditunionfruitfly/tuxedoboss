"""Offline costume department. Each performer is saved as an independent Blender asset."""
from math import sin, cos, radians, pi, exp
import random
import bpy
from mathutils import Vector, Matrix
from skeleton import label, side, smooth, SIDES

# Proportion block (width/depth/height), head coat, jacket, waistcoat, cut.
CAST = {
    'blackie': ((1,1,1), .023, .022, .142, 'runner'),
    'the-boss': ((1,1,1), .245, .024, .051, 'patron'),
    'pip': ((.84,.88,.867), .20, .09, .24, 'press'),
    'alma': ((1.01,1.02,1.034), .49, .04, .076, 'leader'),
    'porter-west': ((1.22,1.16,1.053), .031, .082, .17, 'valet'),
    'porter-east': ((1.09,1.13,1.057), .39, .027, .044, 'usher'),
    'state': ((1.46,1.25,1.076), .27, .039, .10, 'captain'),
    'wabash': ((1.26,1.06,1.128), .04, .067, .19, 'inspector'),
    'washington': ((1.53,1.38,.974), .46, .095, .046, 'lieutenant'),
    'clark': ((1.14,1.12,1.018), .18, .022, .085, 'page'),
    'roof-host': ((1.12,1.16,1.084), .13, .035, .46, 'concierge'),
    'keys': ((1.28,1.16,.976), .18, .056, .22, 'piano'),
    'bass': ((1.03,1.07,1.11), .43, .037, .092, 'strings'),
    'brass': ((1.18,1.27,1.027), .055, .18, .052, 'cornet'),
}


def simple(name, gray, metal=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (gray,gray,gray,1)
    m.use_nodes=True
    shader=m.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value=m.diffuse_color
    shader.inputs['Metallic'].default_value=metal
    shader.inputs['Roughness'].default_value=.31 if metal else .74
    m.metallic = metal
    m.roughness = .28 if metal else .74
    return m


def tint(m, gray):
    if not m: return
    factor = gray / max(.001,m.diffuse_color[0])
    m.diffuse_color = (gray,gray,gray,1)
    if m.use_nodes:
        tree = m.node_tree
        base = tree.nodes['Principled BSDF'].inputs['Base Color']
        if not base.is_linked:
            base.default_value = m.diffuse_color
        else:
            mod = tree.nodes.new('ShaderNodeMath')
            mod.operation = 'MULTIPLY'
            mod.inputs[1].default_value = factor
            mod.location = (660,220)
            tree.links.new(base.links[0].from_socket,mod.inputs[0])
            tree.links.new(mod.outputs[0],base)


class Tailor:
    def __init__(self, sk, actor):
        self.sk = sk
        self.name = sk.name
        self.actor = actor
        _, self.fur, self.coat, self.vest, self.cut = CAST[sk.name]
        self.root = next(o for o in actor.objects if not o.parent)
        self.details = bpy.data.collections.new('09   •   Personal effects')
        actor.children.link(self.details)
        self.npc = self.name not in ('blackie','the-boss')
        self.dark = simple('French navy', .022)
        self.trim = simple('Coin silver', .54, .58)
        self.white = simple('Bleached linen', .69)
        self.cloth = simple('Livery', self.coat)
        self.felt = simple('Hat felt', self.vest*.53)
        self.pelage = simple('Forepaws', (.29 if sk.boss else .7) if not self.npc else max(.17,self.fur))
        self.pads = simple('Pads', .068)

    def fit(self):
        sk = self.sk
        mats = bpy.data.materials
        if self.npc:
            for key,gray in [('Midnight • jacket',self.coat),('Waistcoat',self.vest),
                             ('Pleated wool',self.coat*1.45),('Peak • facings',self.coat*1.62),
                             ('Charcoal • shorthair',self.fur),('Cupped ear',self.fur*.55),
                             ('Cream • fur',self.fur*.56+.18)]:
                tint(mats.get(key),gray)
        for o in list(self.actor.all_objects):
            if o.type not in ('MESH','CURVE'): continue
            key = label(o)
            section = o.users_collection[0].name[:2]
            if key.startswith('Trouser pocket'):
                bpy.data.objects.remove(o,do_unlink=True)
                continue
            if self.npc:
                if section == '08' or (section=='03' and self.name!='pip'):
                    bpy.data.objects.remove(o,do_unlink=True)
                    continue
                if self.name=='alma' and key in ('Jacket • bent sleeve','Jacket • turnback','Jacket • piping'):
                    o.data.materials[0] = self.white if key!='Jacket • turnback' else self.cloth
                if key=='Muzzle • whisker pad':
                    o.data.materials[0] = mats['Cream • fur']
                if key=='Ear • folded pinna' and o.location.x<0 and self.name=='pip':
                    for v in o.data.vertices:
                        p=o.matrix_world @ v.co
                        v.co.x += .036*exp(-((p.z-1.724)/.012)**2)*smooth((-p.x-.103)/.024)
                if key.startswith('Sculpt'):
                    a = {'press':(.95,.86,1.06),'captain':(1.18,1.01,1.06),
                         'leader':(1.054,1.03,.96),'lieutenant':(1.16,1.02,1.025)}.get(self.cut,(1,1,1))
                    for v in o.data.vertices:
                        amount = smooth((abs(v.co.x)-.081)/.056)
                        v.co.x *= 1+(a[0]-1)*amount
                        v.co.z *= 1+(a[2]-1)*amount
                if o.type=='MESH' and 'Markings' in o.data.color_attributes:
                    self.markings(o,key)
            if key=='Jacket • bent sleeve':
                # Set in the sleeve cap. Ease out the armpit for overhead reaches.
                for v in o.data.vertices:
                    p=o.matrix_world @ v.co
                    s=1 if p.x>0 else -1
                    t=smooth((p.z-1.135)/.177)
                    v.co.x -= s*t*(.079 if sk.boss else .019)
                    v.co.z -= t*(.019 if sk.boss else .002)
                    v.co.x += s*.017*exp(-((p.z-1.025)/.145)**2)
            if key=='Collar • stand':
                for v in o.data.vertices:
                    p=o.matrix_world @ v.co
                    v.co.z -= smooth(-p.y/.084)*(.052 if not sk.boss else .025)*smooth((p.z-1.344)/.083)
            if key == 'Paw • pocketed':
                o.name=o.name.replace('pocketed','palm')
                o.data.materials[0]=self.pelage
                # A real palm under the cuff. The digits and thumb travel with the wrist.
                o.scale.x *= .94
                o.location.y -= .011
            if key.startswith('Watch') or key.startswith('Chain'):
                o.location.y -= .009
            if key=='Hat' or key.startswith('Cap • eight'):
                o['cloth']='check'
            if not self.npc and key in ('Sculpt • brow, cheek, crown','Muzzle • whisker pad','Chin','Neck • bib','Ruff','Ear • folded pinna','Tail • hook','Tail • striped curl'):
                self.groom(o,section)
        self.forepaws()
        if self.npc: self.costume()
        self.root.scale=sk.size
        self.root.name = 'Rest • '+self.name
        self.actor.name = self.name
        bpy.context.view_layer.update()

    def attach(self,o,name,material,bone):
        for c in list(o.users_collection): c.objects.unlink(o)
        self.details.objects.link(o)
        o.name = name
        o.parent = self.root
        o['joint'] = bone
        o.data.materials.clear()
        o.data.materials.append(material)
        for p in o.data.polygons: p.use_smooth=True
        return o

    def form(self,name,xyz,diam,material,bone,rot=(0,0,0),shape='oval'):
        if shape=='oval':
            bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=xyz)
        elif shape=='drum':
            bpy.ops.mesh.primitive_cylinder_add(vertices=36,location=xyz)
        else:
            bpy.ops.mesh.primitive_cube_add(location=xyz)
        o=bpy.context.object
        o.scale=Vector(diam)*.5
        o.rotation_euler=tuple(map(radians,rot))
        if shape!='oval':
            bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
            m=o.modifiers.new('Hand finished','BEVEL')
            m.width=min(.009,min(diam)*.24)
            m.segments=2
            o.modifiers.new('Normals','WEIGHTED_NORMAL')
        return self.attach(o,name,material,bone)

    def forepaws(self):
        for s in SIDES:
            f=side(s)
            x,y,z=(.41,-.216,.69) if self.sk.boss else (.164,-.088,.85)
            k=1.65 if self.sk.boss else 1
            for j in range(4):
                u=j-1.5
                self.form('Digit %d'%j+f,(s*(x+k*(.014*u-.014)),y-k*(.031-.002*u*u),z-k*(.03+.007*u)),
                          (.022*k,.039*k,.041*k),self.pelage,'Hand'+f,(0,s*34,0))
            self.form('Thumb'+f,(s*(x-.029*k),y-.033*k,z+.006*k),
                      (.027*k,.036*k,.052*k),self.pelage,'Hand'+f,(22,s*38,0))
            self.form('Carpal pad'+f,(s*(x-.006*k),y+.021*k,z-.016*k),
                      (.034*k,.01*k,.041*k),self.pads,'Hand'+f,(0,s*30,0))

    def markings(self,o,key):
        attr=o.data.color_attributes['Markings']
        for v in o.data.vertices:
            x,y,z=o.matrix_world@v.co
            f=self.fur
            if key.startswith('Hock'): f*=.52
            if key.startswith('Ear'): f*=.67
            if key.startswith('Neck'): f+=.26
            if key.startswith('Sculpt'):
                u=abs(x)
                if self.name in ('pip','washington','bass'):
                    f*=1-.68*smooth((z-1.617)*38)*max(0,cos(129*x+z*19))**3
                    f*=1-.54*smooth((u-.082)*29)*max(0,cos(157*z+u*20))**2
                if self.name in ('porter-east','state','keys'):
                    f*=1-.8*smooth((z-1.555)*20)*exp(-((z-1.609)/.053)**2)
                if self.name in ('alma','clark','wabash'):
                    f+=.32*smooth((.046-u)/.034)*smooth((1.64-z)/.105)
                if self.name in ('porter-west','brass','roof-host'):
                    f+=.28*smooth((-x-.026)/.067)*smooth((1.623-z)/.049)
            attr.data[v.index].color=(f,f,f,1)

    def groom(self, source, section):
        # Comb short tapered locks along the underlying surface. Leave the painted mask intact.
        rng=random.Random(source.name)
        verts=[]; faces=[]; tones=[]
        mesh=source.data
        mask=mesh.color_attributes.get('Markings')
        world=source.matrix_world
        inv=world.to_3x3().inverted_safe().transposed()
        tail=section=='07'
        for v in mesh.vertices:
            if rng.random()>.41: continue
            p=world@v.co
            if not tail and p.y<-.09 and 1.565<p.z<1.641 and abs(p.x)<.118: continue
            normal=(inv@v.normal).normalized()
            if tail:
                ahead=min(v.index+60,len(mesh.vertices)-1)
                direction=(world@mesh.vertices[ahead].co-p).normalized()
            else:
                direction=Vector((p.x*3.6,.24,-.68 if p.z<1.642 else .64))
            across=normal.cross(direction).normalized()
            if across.length<.75:continue
            length=(.005+.008*rng.random())*(1.52 if self.sk.boss else .92)
            base=p-normal*.00043
            tip=base+(across.cross(normal)+normal*.33+across*rng.uniform(-.3,.3))*length
            w=across*rng.uniform(.00032,.00077)
            i=len(verts)
            verts.extend([base+w,base-w,tip])
            faces.append((i,i+1,i+2))
            grey=mask.data[v.index].color[0] if mask else mesh.materials[0].diffuse_color[0]
            tones.extend([grey*.72,grey*.87,min(1,grey*rng.uniform(.91,1.45))])
        data=bpy.data.meshes.new('Comb • '+label(source))
        data.from_pydata(verts,[],faces)
        attr=data.color_attributes.new(name='Markings',type='FLOAT_COLOR',domain='POINT')
        attr.data.foreach_set('color',[a for f in tones for a in (f,f,f,1)])
        o=bpy.data.objects.new('Comb',data)
        joint='Head' if section in ('01','02') else 'Neck'
        if tail: joint='groom-tail'
        if label(source).startswith('Ear'): joint='Ear'+side(source.matrix_world.translation.x)
        if label(source).startswith('Muzzle'): joint='Lip'+side(source.matrix_world.translation.x)
        if label(source)=='Chin': joint='Jaw'
        self.attach(o,'Groom • '+label(source),bpy.data.materials['Coat • editable greys'],joint)
        o['source_only']=True


    def costume(self):
        c=self.cut
        def put(name,xyz,d,mat,bone='Chest',rot=(0,0,0),shape='box'):
            return self.form(name,xyz,d,mat,bone,rot,shape)
        def hat(name,h,w,z,m):
            return put(name,(0,.019,z),(w,w*.88,h),m,'Hat',shape='drum')
        def bow():
            for s in SIDES:
                put('Butterfly silk',(s*.039,-.133,1.29),(.081,.038,.06),self.dark,
                    rot=(0,-s*16,0),shape='oval')
            put('Knot',(0,-.147,1.29),(.035,.028,.04),self.trim,shape='oval')
        if c=='press':
            put('Morning edition',(.088,-.166,.893),(.238,.065,.309),self.white,'Hand.L',(1,-21,-9))
            put('Masthead',(.05,-.2,.978),(.198,.009,.047),self.dark,'Hand.L',(1,-21,-9))
            # Broadsheet text blocks, individually modeled under the fold.
            for j in range(5):
                put('Column',(.074+j*.008,-.203,.935-j*.02),(.132,.011,.005),self.felt,
                    'Hand.L',(1,-21,-9))
            for s in SIDES:
                put('Braces',(s*.081,-.114,1.073),(.024,.024,.35),self.dark,
                    rot=(0,7*s,0))
            return
        if c=='leader':
            hat('Satin headband',.028,.309,1.65,self.trim)
            for i in range(-7,8):
                a=i*.205
                put('Silver ruff',(.124*sin(a),-.125*cos(a),1.343-.053*cos(a)),
                    (.055,.054,.136),self.white if i%2 else self.trim,rot=(24,-i*8,0),shape='oval')
            for i in range(4):
                put('Marabou plume',(.16+.022*i,-.05,1.723+.018*i),(.032,.019,.218),
                    self.white if i%2 else self.trim,'Hat',(0,19+i*4,0),'oval')
            put('Headband • pearl',(.132,-.081,1.655),(.064,.037,.064),self.white,'Hat',shape='oval')
            put('Diamond baton',(.214,-.142,.919),(.009,.009,.38),self.trim,'Hand.L',(38,31,0),'drum')
            for s in SIDES:
                put('Rolled shirt',(.244*s,-.038,.979),(.141,.153,.062),self.white,
                    'Forearm'+side(s),(-25,17*s,0),'drum')
            return
        if c in ('piano','strings','cornet'):
            bow()
            if c=='piano':
                hat('Porkpie brim',.017,.422,1.704,self.dark)
                hat('Porkpie crown',.081,.263,1.747,self.dark)
                hat('White ribbon',.025,.272,1.73,self.white)
                for s in SIDES:
                    put('Sleeve garter',(s*.239,0,1.077),(.155,.151,.043),self.white,'Arm'+side(s),shape='drum')
            elif c=='strings':
                for s in SIDES:
                    put('Pin',(.069*s,-.112,1.215),(.018,.027,.091),self.trim,rot=(0,-13*s,0))
                put('Beret',(.042,0,1.692),(.362,.322,.125),self.dark,'Hat',(0,19,0),'oval')
            else:
                hat('Straw boater',.016,.454,1.726,self.white)
                hat('Crown',.093,.271,1.772,self.white)
                hat('Black band',.035,.278,1.75,self.dark)
                put('Pocket square',(.122,-.114,1.192),(.067,.022,.061),self.white,rot=(0,44,0))
            return
        # Crown shapes, braids, cuffs and insignia distinguish each post in silhouette.
        if c=='concierge':
            hat('High Hat • brim',.021,.432,1.716,self.dark)
            hat('High Hat • stove pipe',.248,.271,1.838,self.dark)
            hat('High Hat • rim',.017,.296,1.966,self.trim)
            hat('High Hat • ribbon',.051,.284,1.757,self.white)
            bow()
        elif c in ('captain','lieutenant','inspector','page'):
            width,h = {'captain':(.465,.141),'lieutenant':(.39,.193),
                       'inspector':(.486,.094),'page':(.336,.159)}[c]
            hat('Service brim',.021,width,1.718,self.dark)
            hat('Service crown',h,.301,1.72+h/2,self.dark if c!='page' else self.white)
            hat('Service braid',.029,.312,1.751,self.trim)
            put('Crown badge',(0,-.12,1.769),(.059,.021,.065),self.white,'Hat',(0,45,0))
            if c=='inspector':
                put('Visor',(0,-.143,1.708),(.272,.154,.021),self.dark,'Hat',(6,0,0),'oval')
                for s in SIDES:
                    put('Waxed whiskers',(s*.066,-.177,1.532),(.115,.022,.032),
                        self.dark,'Lip'+side(s),(0,s*21,0),'oval')
            if c=='lieutenant':
                put('Aigrette',(.152,0,1.869),(.061,.064,.191),self.white,'Hat',(0,34,0),'oval')
        else:
            bow()
            if c=='usher':
                put('Rosette',(.124,-.114,1.22),(.078,.019,.079),self.white,shape='oval')
            else:
                for i in range(3):
                    put('Medal',(.071+i*.032,-.127,1.212),(.022,.032,.069-i*.012),self.trim)
        for s in SIDES:
            f=side(s)
            put('Epaulette',(.196*s,.021,1.288),(.165,.139,.055),self.cloth,'Scapula'+f,(0,14*s,0))
            put('Board trim',(.216*s,.017,1.311),(.094,.143,.016),self.trim,'Scapula'+f,(0,14*s,0))
            put('Gauntlet',(.209*s,-.065,.916),(.126,.147,.093),self.cloth,'Forearm'+f,(-23,25*s,0))
            count={'captain':3,'lieutenant':2,'valet':2}.get(c,1)
            for j in range(count):
                put('Cuff braid',((.196+.009*j)*s,-.077+.007*j,.89+.017*j),
                    (.13,.154,.011),self.white,'Forearm'+f,(-23,25*s,0))
            for j in range(3 if c!='page' else 5):
                put('Coat braid',(s*.067,-.113,1.142-j*.055),(.109,.019,.011),
                    self.trim if c!='usher' else self.dark,rot=(0,-s*8,0))
