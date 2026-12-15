"""Reel I rig. Pivots are measured in metres in Blender, facing -Y."""
import bpy
from mathutils import Vector, Matrix, Quaternion
from math import pi, sin, cos, sqrt, radians
import numpy as np


SIDES = (-1, 1)


def side(x):
    return '.L' if x > 0 else '.R'


def smooth(value):
    t = min(1, max(0, value))
    return t*t*(3-2*t)


def blend(parent, child, value):
    amount = smooth(value)
    return {parent: 1-amount, child: amount}


def label(o):
    return o.name.split('/   ')[-1].split('.')[0]


class Skeleton:
    def __init__(self, name, size):
        self.name, self.size = name, Vector(size)
        self.inverse = Vector(tuple(1/x for x in size))
        self.boss = big = name == 'the-boss'
        self.point, self.parent = {}, {}

        def add(key, parent, x, y, z):
            self.point[key] = Vector((x, y, z)) * self.size
            self.parent[key] = parent

        add('Root', None, 0, 0, 0)
        add('Pelvis', 'Root', 0, 0, .53 if big else .782)
        add('Waist', 'Pelvis', 0, 0, .64 if big else .86)
        add('Chest', 'Waist', 0, 0, 1.055)
        add('Neck', 'Chest', 0, 0, 1.36)
        add('Head', 'Neck', 0, -.02, 1.43 if big else 1.493)
        add('Jaw', 'Head', 0, -.148 if big else -.09, 1.513)
        add('Hat', 'Head', 0, -.025, 1.69)
        add('Coat', 'Pelvis', 0, .054, .82)
        add('Carry', 'Waist', 0 if big else -.23, -.405 if big else -.093,
            .85 if big else .78)
        for s in SIDES:
            f = side(s)
            add('Scapula'+f, 'Chest', s*(.27 if big else .105), 0, 1.27)
            add('Arm'+f, 'Scapula'+f, s*(.409 if big else .176), .018, 1.23 if big else 1.272)
            add('Forearm'+f, 'Arm'+f, s*(.547 if big else .251), -.04 if big else .005, .943 if big else 1.041)
            add('Hand'+f, 'Forearm'+f, s*(.45 if big else .19), -.209 if big else -.072, .72 if big else .88)
            add('Thigh'+f, 'Pelvis', s*(.217 if big else .094), 0, .489 if big else .76)
            add('Shin'+f, 'Thigh'+f, s*(.269 if big else .106), -.05 if big else -.035, .285 if big else .461)
            add('Hock'+f, 'Shin'+f, s*(.29 if big else .117), .022 if big else .032, .153 if big else .191)
            add('Foot'+f, 'Hock'+f, s*(.3 if big else .14), 0, .074 if big else .056)
            add('Toes'+f, 'Foot'+f, s*(.312 if big else .15), -.067, .035)
            add('Ear'+f, 'Head', .123*s, -.037, 1.644)
            add('Lid'+f, 'Head', (.077*s-.009) if big else (.061*s+.011),
                -.175 if big else -.119, (1.6-.005*s) if big else (1.604+.0045*s))
            add('Brow'+f, 'Head', .068*s, -.127, 1.623)
            add('Gaze'+f, 'Lid'+f, .063*s, -.137, 1.6)
            add('Lip'+f, 'Head', .032*s, -.17, 1.55)
            add('Vibrissae'+f, 'Lip'+f, .051*s, -.18, 1.55)
        path = ([(0,.28,.48),(.06,.41,.43),(.2,.48,.33),(.37,.46,.21),(.53,.39,.122),
                 (.67,.30,.104),(.78,.19,.14),(.82,.10,.21),(.80,.06,.25)]
                if big else [(0,.09,.78),(-.02,.21,.73),(-.08,.26,.57),(-.20,.24,.41),
                (-.31,.17,.29),(-.37,.10,.17),(-.36,.03,.09),(-.31,-.01,.06),(-.25,-.02,.066)])
        for i, p in enumerate(path):
            add('Tail'+str(i), 'Pelvis' if i == 0 else 'Tail'+str(i-1), *p)

    def create(self, collection):
        # Matching rest axes let animators copy actions between cast members.
        arms = []
        for kind in ('Controls', 'Deform'):
            data = bpy.data.armatures.new(self.name+' '+kind)
            ob = bpy.data.objects.new(kind+' | '+self.name, data)
            collection.objects.link(ob)
            bpy.context.view_layer.objects.active = ob
            ob.select_set(True)
            ob.show_in_front = True
            data.display_type = 'STICK'
            bpy.ops.object.mode_set(mode='EDIT')
            for key, p in self.point.items():
                bone = data.edit_bones.new(key)
                bone.head = p
                length = .035 if key.startswith(('Lip','Gaze','Brow','Lid')) else .09
                bone.tail = p+Vector((0, length, 0))
                if self.parent[key]:
                    bone.parent = data.edit_bones[self.parent[key]]
                bone.use_deform = kind == 'Deform'
            bpy.ops.object.mode_set(mode='POSE')
            for bone in ob.pose.bones:
                bone.rotation_mode = 'QUATERNION'
                if kind == 'Deform':
                    c = bone.constraints.new('COPY_TRANSFORMS')
                    c.target = arms[0]
                    c.subtarget = bone.name
                    c.target_space = c.owner_space = 'LOCAL'
            bpy.ops.object.mode_set(mode='OBJECT')
            ob.select_set(False)
            arms.append(ob)
        self.controls, self.deform = arms
        self.deform.hide_set(True)
        self.handles()
        self.controls['Axes'] = 'Metres / Z up / forward -Y / 24 fps'
        self.controls['Library'] = 'Choose a take in the Action Editor. Key the Controls rig only.'
        self.controls['Carry'] = 'Watch' if self.boss else 'Bag or hand prop'
        return self.controls

    def handles(self):
        """Local pose controls. Shapes are unlinked from the render scene."""
        def widget(name, segments, horizontal=False):
            v=[]
            for i in range(segments):
                a=2*pi*i/segments
                v.append((cos(a),sin(a),0) if horizontal else (cos(a),0,sin(a)))
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata(v,[(i,(i+1)%segments) for i in range(segments)],[])
            return bpy.data.objects.new(name,mesh)

        ring=widget('Pose • ring',24)
        marker=widget('Pose • diamond',4)
        belt=widget('Pose • horizontal',32,True)
        groups={}
        for p in self.controls.pose.bones:
            key=p.name.split('.')[0]
            group='Body'
            if key in ('Jaw','Lip','Brow','Ear','Lid','Gaze','Vibrissae'): group='Expression'
            if key in ('Arm','Scapula','Hand','Forearm'): group='Forelimbs'
            if key in ('Thigh','Shin','Hock','Foot','Toes'): group='Hindlimbs'
            if key.startswith('Tail'): group='Tail'
            if key in ('Carry','Coat','Hat'): group='Costume'
            if group not in groups: groups[group]=self.controls.data.collections.new(group)
            groups[group].assign(p.bone)
            radius={'Root':.59,'Pelvis':.26,'Chest':.23,'Waist':.206,
                    'Head':.235,'Neck':.078,'Hand':.069,'Foot':.068,
                    'Hat':.178,'Coat':.212,'Carry':.081}.get(key,
                        .012 if group=='Expression' else .031 if group=='Tail' else .047)
            if self.boss and radius>.14: radius*=1.77
            p.custom_shape=marker if group in ('Expression','Costume') else (
                belt if group=='Body' and key!='Head' else ring)
            p.use_custom_shape_bone_size=False
            p.custom_shape_scale_xyz=(radius,)*3
            p.bone.color.palette=('THEME04' if p.name.endswith('.L') else
                                  'THEME01' if p.name.endswith('.R') else 'THEME03')

    def weights(self, obj, section):
        key = label(obj)
        cx, cy, cz = obj.matrix_world.translation * self.inverse
        f = side(cx)
        explicit = obj.get('joint')
        if key in ('Coat braid','Medal','Braces','Rosette','Pocket square','Pin'):
            return torso
        if explicit:
            return explicit
        if section in ('01', '02'):
            if key.startswith('Ear'): return 'Ear'+f
            if key.startswith('Whisker • tapered'): return 'Vibrissae'+f
            if key.startswith(('Whisker • follicle','Muzzle','Mouth • split')): return 'Lip'+f
            if key.startswith(('Eye • catchlight','Iris')): return 'Gaze'+f
            if key == 'Eye • hood': return 'Brow'+f
            if key.startswith('Eye'): return 'Lid'+f
            if key == 'Chin': return 'Jaw'
            return 'Head'
        if section == '03': return 'Hat'
        if section == '05' and not key.startswith('Trouser pocket'):
            if key == 'Jacket • bent sleeve':
                def sleeve(x, y, z):
                    if z > 1.172:
                        return blend('Arm'+f, 'Scapula'+f, (z-1.172)/.16)
                    return blend('Arm'+f, 'Forearm'+f, (.99-z)/.115 if self.boss else (1.107-z)/.128)
                return sleeve
            return ('Hand' if key.startswith('Paw') else 'Forearm')+f
        if section == '06':
            if key.startswith('Paw'):
                return ('Toes' if key.startswith('Paw • toe') or (key.startswith('Paw • pad') and cy < -.05)
                        else 'Foot') + f
            if key.startswith('Turn-up'): return ('Hock' if self.boss else 'Shin')+f
            if key.startswith('Hock'):
                return lambda x,y,z: (blend('Foot'+f, 'Hock'+f, (z-.051)/.071)
                    if z < .14 else blend('Hock'+f, 'Shin'+f, (z-.15)/.079))
            if key.startswith('Trousers • joined'):
                def legs(x,y,z):
                    f = side(x)
                    k = .285 if self.boss else .461
                    hip = .5 if self.boss else .774
                    if self.boss and z < .20: return blend('Hock'+f,'Shin'+f,(z-.114)/.082)
                    if z < k+.088: return blend('Shin'+f,'Thigh'+f,(z-k+.081)/.169)
                    # Keep the joined seat in the pelvis space along the centreline.
                    amount = max((z-hip+.14)/.154, 1-abs(x)/.064 if z>hip-.19 else 0)
                    return blend('Thigh'+f,'Pelvis',amount)
                return legs
            return 'Pelvis'
        if section == '07':
            # The tail is a series of cross sections ordered root to tip.
            return 'tail-chain'
        if section == '08':
            if self.boss: return 'Carry' if key.startswith(('Chain','Watch')) else 'Chest'
            if key.startswith('Strap • leather') or key.startswith('Strap • saddle'):
                return lambda x,y,z: blend('Carry', 'Waist', (z-.785)/.115) if z < .93 else torso(x,y,z)
            if obj.parent and 'adjuster' in obj.parent.name: return 'Waist'
            return 'Carry'
        if key.startswith(('Neck','Ruff')):
            return lambda x,y,z: blend('Neck', 'Head', (z-1.413)/.099)
        if key.startswith('Collar'): return 'Chest'
        if key.startswith('Trouser pocket'): return 'Pelvis'
        if key.startswith('Jacket • skirt'):
            return lambda x,y,z: (blend('Coat','Waist',(z-.67)/.21)
                                    if y>.05 and z<.87 else torso(x,y,z))
        return torso


def torso(x,y,z):
    if z < .925: return blend('Pelvis','Waist',(z-.744)/.168)
    return blend('Waist','Chest',(z-.944)/.232)


def bind(obj, section, sk):
    mode = sk.weights(obj, section)
    groups = {}
    bins = {}
    points = obj.data.vertices
    for i, v in enumerate(points):
        if mode == 'groom-tail':
            t=min(7.999, i*10/len(points))
            j=int(t)
            w=blend('Tail'+str(j),'Tail'+str(j+1),t-j)
        elif mode == 'tail-chain':
            t = min(7.999, (i//60)*10/162)
            j = int(t)
            w = blend('Tail'+str(j), 'Tail'+str(j+1), t-j)
        elif isinstance(mode,str):
            w = {mode: 1}
        else:
            w = mode(*((obj.matrix_world@v.co) * sk.inverse))
        for key, weight in w.items():
            assert key in sk.point, (obj.name,key)
            amount = round(weight*255)
            if amount:
                bins.setdefault((key,amount),[]).append(i)
    for (name,amount), indices in bins.items():
        if name not in groups:
            groups[name] = obj.vertex_groups.new(name=name)
        groups[name].add(indices, amount/255, 'REPLACE')
    mod = obj.modifiers.new('Reel I • skin', 'ARMATURE')
    mod.object = sk.deform
