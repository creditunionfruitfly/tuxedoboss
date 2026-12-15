"""Blender 5.3 background entry. Rebuild from the preserved costume studies."""
import bpy, os, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from skeleton import Skeleton, bind
from wardrobe import CAST, Tailor


def make(name, folder):
    path=folder/(name+'.blend')
    if path.exists():raise FileExistsError(path)
    source = 'the-boss' if name=='the-boss' else 'blackie'
    bpy.ops.wm.open_mainfile(filepath=str(HERE.parents[1]/'cast-blockouts'/(source+'.blend')))
    sc = bpy.context.scene
    sc.render.fps = 24
    sc.frame_start=1
    sc.name='Reel I • '+name
    actor=bpy.data.collections['The Boss' if source=='the-boss' else 'Blackie']
    sk=Skeleton(name,CAST[name][0])
    Tailor(sk,actor).fit()
    # Convert the final bevels and whisker splines into skinnable surfaces.
    sections={}
    bpy.ops.object.select_all(action='DESELECT')
    for obj in actor.all_objects:
        if obj.type=='EMPTY': continue
        sections[obj.name]=obj.users_collection[0].name[:2]
        if obj.type=='CURVE':
            obj.data.bevel_resolution=1
            obj.data.resolution_u=3
        obj.select_set(True)
    bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.select_all(action='DESELECT')
    rig=bpy.data.collections.new('00   •   Rig')
    actor.children.link(rig)
    sk.create(rig)
    bpy.context.view_layer.update()
    for obj in actor.all_objects:
        if obj.type=='MESH':
            bind(obj,sections[obj.name],sk)
    bpy.context.view_layer.objects.active=sk.controls
    sk.controls.select_set(True)
    sc.camera.data.ortho_scale=2.34 if name not in ('blackie','the-boss') else 2.12
    sc.render.filepath='//frames/'+name+'-'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.overlay.show_overlays=False
    from takes import animate
    animate(sk)
    bpy.context.preferences.filepaths.save_version=0
    folder.mkdir(exist_ok=True,parents=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    print('SAVED',path.name,len(actor.all_objects),len(sk.point),path.stat().st_size,flush=True)


if __name__=='__main__':
    folder,*names=sys.argv[sys.argv.index('--')+1:]
    for name in names or list(CAST):
        make(name,Path(folder).resolve())
