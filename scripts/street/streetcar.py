"""Original 1928 Loop car. Run in Blender background mode from the repository root.
The shell, four entrances, running gear and typography stay separate in the source.
Metres, +Y toward the east-facing end, Z up. glTF maps the nose to -Z.
"""
import bpy
import math
import sys
from mathutils import Vector
from math import sin, cos, pi
from pathlib import Path

root=Path.cwd()
folder=root/'art/streetcar'
folder.mkdir(parents=True,exist_ok=True)
path=folder/'Madison-28.blend'
if path.exists():
    raise FileExistsError('Move the previous study aside before rebuilding '+str(path))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.world=bpy.data.worlds.new('Studio')
scene.world.color=(.18,)*3
vehicle=bpy.data.collections.new('28   •   MADISON   /   Surface car')
scene.collection.children.link(vehicle)
def mat(name,v,metal=0,rough=.48,alpha=1):
    m=bpy.data.materials.new(name)
    if not m.use_nodes:m.use_nodes=True
    m.diffuse_color=(v,v,v,alpha)
    b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=m.diffuse_color
    b.inputs['Metallic'].default_value=metal
    b.inputs['Roughness'].default_value=rough
    b.inputs['Alpha'].default_value=alpha
    if alpha!=1:m.surface_render_method='BLENDED'
    return m
ink=mat('Black enamel',.019,.15,.33)
coal=mat('Bogie iron',.043,.67)
paint=mat('Coach lacquer',.105,.32,.31)
silver=mat('Satin nickel',.46,.8,.24)
cream=mat('Lettering ivory',.85,.1)
belt=mat('Linen sash',.58,.09)
seats=mat('Horsehair',.072)
deck=mat('Oiled boards',.182)
glass=mat('Clear glass',.32,.3,.11,.26)
light=mat('Opal headlamps',.99)
lamp=light.node_tree.nodes.get('Principled BSDF')
lamp.inputs['Emission Color'].default_value=(1,1,1,1)
lamp.inputs['Emission Strength'].default_value=2.1

class Part:
    def __init__(self,name,origin=(0,0,0)):
        self.name,self.origin=name,Vector(origin)
        self.verts,self.faces,self.paint=[],[],[]
    def add(self,vs,fs,m):
        k=len(self.verts)
        self.verts.extend(Vector(p)-self.origin for p in vs)
        self.faces.extend([i+k for i in f] for f in fs)
        self.paint.extend([m]*len(fs))
    def box(self,m,x,y,z,w,d,h):
        a,b,c=w/2,d/2,h/2
        self.add([(x+i*a,y+j*b,z+k*c) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],
            [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
    def rod(self,m,a,b,r,n=10,r2=None):
        u,v=Vector(a),Vector(b)
        axis=(v-u).normalized()
        s=axis.orthogonal().normalized()
        t=axis.cross(s)
        vs=[p+(cos(i*2*pi/n)*s+sin(i*2*pi/n)*t)*rad for p,rad in [(u,r),(v,r if r2 is None else r2)] for i in range(n)]
        fs=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        self.add(vs,fs+[list(reversed(range(n))),list(range(n,2*n))],m)
    def z(self,m,x,y,a,b,r,n=10):
        self.rod(m,(x,y,a),(x,y,b),r,n)
    def panel(self,m,ab,lo,hi,thick=.04):
        # Segment endpoints run counter-clockwise around the plan.
        (x,y),(u,v)=ab
        n=Vector((v-y,x-u)).normalized()*thick/2
        self.add([(a+n.x*k,b+n.y*k,z) for z in (lo,hi) for (a,b),k in [((x,y),1),((u,v),1),((u,v),-1),((x,y),-1)]],
            [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
    def finish(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.verts,[],self.faces)
        palette=list(dict.fromkeys(self.paint))
        for m in palette: mesh.materials.append(m)
        for f,m in zip(mesh.polygons,self.paint):f.material_index=palette.index(m)
        mesh.update()
        obj=bpy.data.objects.new(self.name,mesh)
        vehicle.objects.link(obj)
        obj.location=self.origin
        return obj

def label(name,body,loc,angle,size,maxwidth,m=cream):
    font=bpy.data.curves.new(name,'FONT')
    font.align_x='CENTER';font.align_y='CENTER'
    font.body=body;font.size=size;font.extrude=.001
    font.space_character=1.1
    font.materials.append(m)
    o=bpy.data.objects.new(name,font)
    vehicle.objects.link(o)
    o.location=loc
    o.rotation_euler=(pi/2,0,angle)
    o.scale.x=min(1,maxwidth/max(.01,len(body)*size*.64))
    return o

def build():
    chassis=Part('01   Chassis and steps')
    chassis.box(coal,0,0,.73,2.22,13.98,.22)
    chassis.box(deck,0,0,.89,2.54,13.98,.116)
    for x in [-1.19,1.19]:
        chassis.box(ink,x,0,.658,.14,14.05,.204)
        chassis.box(silver,x,0,.752,.17,13.95,.03)
    for i in range(-2,3):
        chassis.box(coal,0,i*1.15,.475,1.73,.964,.38)
        for s in [-1,1]:
            chassis.box(ink,s*.879,i*1.15,.478,.058,.821,.285)
            for j in range(4):chassis.box(silver,s*.915,i*1.15,.386+j*.063,.014,.66,.014)
    for s in [-1,1]:
        chassis.box(coal,0,7.04*s,.651,2.32,.31,.159)
        chassis.box(ink,0,s*7.307,.54,1.89,.25,.226)
        for i in range(-6,7):
            chassis.rod(coal,(i*.138,7.28*s,.55),(i*.138,7.406*s,.16),.018,6)
        chassis.box(silver,0,7.405*s,.155,1.76,.049,.042)
        for d in [-1,1]:
            for k in range(3):
                chassis.box(coal,d*(1.288-k*.119),s*5.797,.34+k*.21,.268,1.48,.085)
                chassis.box(belt,d*(1.413-k*.119),s*5.797,.372+k*.21,.028,1.481,.026)
    chassis.finish()
    for end in [-1,1]:
        center=end*4.11
        g=Part('Truck_'+str(end),(0,center,.43))
        g.box(coal,0,center,.474,1.59,2.64,.24)
        for s in [-1,1]:
            g.box(ink,s*1.016,center,.46,.122,2.62,.211)
            g.box(silver,s*1.087,center,.521,.023,2.6,.06)
            for j in [-1,0,1]:
                for k in range(5):
                    g.z(coal,1.129*s,center+j*.222,.225+k*.074,.274+k*.074,.086)
            for d in [-1,1]:
                y=center+.925*d
                g.box(paint,s*1.065,y,.389,.21,.364,.316)
                g.rod(silver,(s*1.15,y,.39),(s*1.204,y,.39),.117,14)
        g.finish()
        for d in [-1,1]:
            y=center+.925*d
            g=Part('Axle_'+str(end)+'_'+str(d),(0,y,.354))
            g.rod(coal,(-1.097,y,.354),(1.097,y,.354),.089,12)
            for s in [-1,1]:
                for a,b,r,m in [(.69,.72,.372,ink),(.72,.86,.351,silver),(.86,.884,.311,coal),(.884,.917,.211,ink)]:
                    g.rod(m,(s*a,y,.354),(s*b,y,.354),r,24)
                for i in range(8):
                    ang=i*pi/4
                    g.rod(silver,(s*.916,y+sin(ang)*.151,.354+cos(ang)*.151),(s*.926,y+sin(ang)*.151,.354+cos(ang)*.151),.019,6)
            g.finish()

    sides=Part('02   Lacquer and belt rails')
    window=Part('03   Sashes and stanchions')
    panes=Part('04   Glazing')
    cabin=Part('05   48 seats and hand straps')
    for s in [-1,1]:
        for z,h,m,w in [(1.349,1.062,paint,.087),(.867,.128,ink,.134),(.994,.024,belt,.103),
                         (1.747,.084,cream,.11),(1.844,.067,silver,.14),(2.997,.19,belt,.119),(3.129,.111,paint,.158)]:
            sides.box(m,s*1.235,0,z,w,9.95,h)
        for j in range(11):
            y=(j-5)*.983
            window.box(belt,s*1.25,y,2.392,.098,.075,1.102)
            window.box(silver,s*1.298,y,2.396,.012,.028,1.015)
            for z in [1.123,1.61]:sides.rod(silver,(s*1.273,y,z),(s*1.291,y,z),.014,6)
        for j in range(10):
            y=(j-4.5)*.983
            panes.box(glass,s*1.233,y,2.4,.011,.91,1.084)
            window.box(belt,s*1.25,y,2.594,.101,.919,.048)
            window.box(ink,s*1.252,y,2.862,.101,.922,.06)
            window.box(silver,s*1.305,y,1.972,.021,.924,.021)
        sides.box(ink,1.29*s,0,1.35,.02,3.47,.464)
        label('Side board','28    MADISON    28',(s*1.309,0,1.35),s*pi/2,.336,3.26)
        cabin.rod(silver,(s*.555,-4.95,2.842),(s*.555,4.95,2.842),.027)
        for j in range(12):
            y=(j-5.5)*.773
            x=s*.766
            cabin.box(coal,x,y,1.144,.634,.21,.46)
            cabin.box(seats,x,y,1.413,.816,.51,.132)
            cabin.box(paint,x,y-.231,1.675,.836,.083,.544)
            cabin.rod(silver,(x-.424,y-.239,1.968),(x+.424,y-.239,1.968),.026)
            for t in [-1,1]:cabin.box(deck,x+t*.202,y,1.493,.387,.48,.03)
            for t in [-1,1]:
                cabin.rod(deck,(s*.555,y,2.85),(s*.555,y+t*.089,2.61),.012,6)
            cabin.rod(silver,(s*.555,y-.089,2.61),(s*.555,y+.089,2.61),.019)
        for y in [-4.855,-1.55,1.55,4.855]:cabin.z(silver,s*.458,y,.945,3.076,.023)
    for j in range(9):
        y=(j-4)*1.365
        cabin.z(ink,0,y,3.012,3.074,.138)
        cabin.z(light,0,y,2.947,3.013,.113)
    cabin.finish()
    for end in [-1,1]:
        # Faceted vestibule and three front lights above the belt.
        nose=[(1.247,6.601),(1.19,6.937),(.964,7.18),(.42,7.336),(-.42,7.336),(-.964,7.18),(-1.19,6.937),(-1.247,6.601)]
        for i in range(len(nose)-1):
            ab=[(x*end,y*end) for x,y in nose[i:i+2]]
            for lo,hi,m,t in [(.74,.913,ink,.09),(.913,1.89,paint,.088),(1.228,1.359,cream,.105),
                             (1.8,1.852,cream,.116),(1.85,1.929,silver,.105),(2.77,3,belt,.105),(3,3.18,paint,.107)]:
                sides.panel(m,ab,lo,hi,t)
            window.z(belt,*ab[0],1.875,3.05,.044)
            panes.panel(glass,ab,1.9,2.778,.012)
        for side in [-1,1]:
            window.box(belt,side*1.241,end*6.62,1.999,.117,.119,2.35)
            window.box(ink,side*1.242,end*5.775,3.025,.112,1.69,.254)
            window.z(silver,1.31*side,4.95*end,.709,2.611,.021)
            window.z(silver,1.31*side,6.641*end,.709,2.611,.021)
            for leaf in [-1,1]:
                y=end*5.787+leaf*.395
                g=Part('Door_%d_%d_%d'%(side,end,leaf),(side*1.213,y,1.879))
                g.box(paint,side*1.213,y,1.205,.073,.784,1.248)
                g.box(paint,side*1.213,y,2.797,.073,.784,.21)
                for d in [-1,1]:
                    yy=y+d*.192
                    g.box(ink,side*1.256,yy,1.182,.02,.277,.914)
                    g.box(paint,side*1.272,yy,1.182,.012,.239,.874)
                    g.box(glass,side*1.213,yy,2.252,.015,.319,.934)
                for a in [-1,0,1]:g.box(paint,side*1.213,y+a*.366,2.208,.084,.059,1.194)
                g.box(silver,side*1.283,y-leaf*.29,1.574,.039,.027,.283)
                g.finish()
        for a,b,r,m in [(7.345,7.42,.207,ink),(7.42,7.444,.168,silver),(7.444,7.456,.119,light)]:
            sides.rod(m,(0,a*end,1.48),(0,b*end,1.48),r,24)
        for d in [-1,1]:
            sides.rod(ink,(d*.624,7.263*end,1.025),(d*.624,7.334*end,1.025),.068,12)
        sides.box(ink,0,7.371*end,2.923,.919,.057,.34)
        label('End board','MADISON',(0,7.41*end,2.925),pi if end==1 else 0,.19,.746)
        label('Fleet number','28',(0,7.39*end,1.064),pi if end==1 else 0,.224,.387)
        sides.box(deck,0,6.844*end,1.446,1.456,.548,.981)
        window.rod(ink,(-.295,7.386*end,1.934),(.126,7.386*end,2.591),.014,8)
    sides.finish();window.finish();panes.finish()

    crown=Part('06   Cambered roof and ventilators')
    stations=[(-7.404,.405,.48),(-7.226,1.01,.73),(-6.873,1.32,.98),(-6.52,1.32,1),
              (6.52,1.32,1),(6.873,1.32,.98),(7.226,1.01,.73),(7.404,.405,.48)]
    vs=[]
    for y,w,h in stations:
        for i in range(17):
            a=(i-8)/8
            vs.append((w*a,y,3.163+.337*h*(1-a*a)))
    fs=[]
    for k in range(len(stations)-1):
        for j in range(16):
            i=k*17+j
            fs.append((i,i+1,i+18,i+17))
    fs.extend([list(range(17)),list(reversed(range(119,136)))])
    crown.add(vs,fs,paint)
    crown.box(ink,0,0,3.167,2.63,13.72,.094)
    for j in range(-4,5):
        y=j*1.22
        crown.box(coal,0,y,3.532,.48,.308,.089)
        crown.box(silver,0,y,3.589,.534,.376,.037)
        for d in [-1,1]:
            crown.box(ink,d*.189,y,3.622,.066,.361,.044)
    for side in [-1,1]:
        crown.box(silver,side*.553,0,3.478,.061,11.41,.054)
    crown.finish()
    for end in [-1,1]:
        g=Part('Pole_'+str(end),(0,1.934*end,3.617))
        g.z(coal,0,1.934*end,3.446,3.663,.127,16)
        top=5.6
        for d in [-1,1]:
            g.rod(silver,(d*.126,1.806*end,3.623),(0,2.705*end,3.923),.031)
        g.rod(ink,(0,1.934*end,3.637),(0,6.829*end,top-.08),.044,10,.024)
        g.rod(silver,(-.076,6.829*end,top-.068),(.076,6.829*end,top-.068),.068,12)
        g.rod(coal,(0,6.829*end,top-.125),(0,7.346*end,3.222),.009,6)
        g.finish()

build()
scene['design']='Madison 28 • double-end Brill study • fictional Loop service'
scene['units']='Metres. Rail at 0, trolley wire at 5.60. East cab faces +Y.'
scene['source']='Illinois Railway Museum CTA 3142 dimensions and visual reference. Original geometry.'

# Optional cutaway studio, excluded from the game export.
studio=bpy.data.collections.new('Studio   /   excluded from game')
scene.collection.children.link(studio)
def point(o,p,target):
    o.location=p
    o.rotation_euler=(Vector(target)-Vector(p)).to_track_quat('-Z','Y').to_euler()
camera=bpy.data.cameras.new('Builder photograph')
cam=bpy.data.objects.new('Front quarter',camera)
studio.objects.link(cam);scene.camera=cam
point(cam,(14.8,17.8,7.92),(0,.39,2.42))
camera.type='ORTHO';camera.ortho_scale=16.25
for pos,power,r in [((5,1,12),1900,9),((-6,2,8),1600,7),((2,11,5),840,6)]:
    lightdata=bpy.data.lights.new('Silk','AREA')
    lightdata.energy=power;lightdata.shape='DISK';lightdata.size=r
    o=bpy.data.objects.new('Silk',lightdata);studio.objects.link(o)
    point(o,pos,(0,0,1))
ground=Part('Studio floor')
ground.box(belt,0,0,-.151,180,180,.142)
for side in [-1,1]:
    ground.box(coal,side*.76,0,-.046,.067,25,.089)
o=ground.finish()
vehicle.objects.unlink(o);studio.objects.link(o)
scene.render.engine='CYCLES';scene.cycles.samples=10;scene.cycles.use_denoising=True
scene.render.resolution_x=1440;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//study.png'
scene.view_settings.view_transform='AgX'
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            a.spaces.active.region_3d.view_perspective='CAMERA'
            a.spaces.active.overlay.show_overlays=False
            a.spaces.active.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
