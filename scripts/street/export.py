"""Reopen Madison-28.blend, verify the authored dimensions and export a disposable copy."""
from pathlib import Path
import bpy
import sys
from mathutils import Vector
scene=bpy.context.scene
path=Path(bpy.data.filepath)
assert path.name=='Madison-28.blend'
parts=bpy.data.collections['28   •   MADISON   /   Surface car'].objects
bpy.context.view_layer.update()
points=[o.matrix_world @ Vector(p) for o in parts if o.type=='MESH' for p in o.bound_box]
def span(axis):return max(p[axis] for p in points)-min(p[axis] for p in points)
print('Scale check',span(0),span(1),max(p.z for p in points),len(parts))
assert 2.6<span(0)<2.9 and 14.87<span(1)<14.94 and 5.59<max(p.z for p in points)<5.61
assert len([o for o in parts if o.name.startswith('Door_')])==8
assert len([o for o in parts if o.name.startswith('Axle_')])==4
if '--study' in sys.argv:
    scene.render.filepath=str(path.parent/'study.png')
    bpy.ops.render.render(write_still=True)
bpy.ops.object.select_all(action='DESELECT')
for o in list(parts):
    o.select_set(True)
    bpy.context.view_layer.objects.active=o
bpy.ops.object.convert(target='MESH')
bpy.ops.export_scene.gltf(filepath=str(path.parent/'madison.glb'),export_format='GLB',use_selection=True,
                         export_yup=True,export_animations=False,export_cameras=False,export_lights=False)
