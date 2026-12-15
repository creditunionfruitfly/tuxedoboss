"""Make costume and motion studies by reopening the project's saved Blender files."""
import bpy, sys, math
from mathutils import Vector
from pathlib import Path

folder,out,*views=sys.argv[sys.argv.index('--')+1:]
out=Path(out).resolve()
out.mkdir(parents=True,exist_ok=True)
for view in views or ['blackie:Idle:0:0:face','blackie:Run:4:-36','the-boss:Sneer:22:23',
                      'blackie:Walk:5:141','the-boss:Loan:24:-31']:
    name,action,t,angle,*opts=view.split(':')
    face='face' in opts
    bpy.ops.wm.open_mainfile(filepath=str(Path(folder,name+'.blend').resolve()))
    sc=bpy.context.scene
    rig=bpy.data.objects['Controls | '+name]
    assert len(rig.pose.bones)==len(bpy.data.objects['Deform | '+name].pose.bones)==49
    assert all(p.custom_shape for p in rig.pose.bones)
    rig.animation_data.action=bpy.data.actions[action]
    rig.animation_data.action_slot=bpy.data.actions[action].slots[0]
    sc.frame_set(int(t)+1)
    a=math.radians(float(angle))
    height=1.585 if face else .91
    sc.camera.location=(math.sin(a)*6,-math.cos(a)*6,height+(.23 if face else .76))
    sc.camera.rotation_euler=(Vector((0,0,height))-sc.camera.location).to_track_quat('-Z','Y').to_euler()
    sc.camera.data.ortho_scale=.59 if face else 2.27
    sc.render.resolution_x=960 if name=='the-boss' or face else 810
    sc.render.resolution_y=772 if face else 1080
    sc.render.resolution_percentage=100
    sc.cycles.samples=16
    path=out/(view.replace(':','-')+'.png')
    if path.exists():raise FileExistsError(path)
    sc.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)
