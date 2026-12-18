"""Build Lumi with Blender's embedded Python, starting from an empty file."""
import sys
from pathlib import Path
import bpy

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from geometry import Bank
from form import body, hair, outfit, shoes
from preview import render

ROOT=HERE.parents[1]
OUT=ROOT/'exports/lumi'
OUT.mkdir(parents=True,exist_ok=True)


def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.fps=24
    scene.frame_start,scene.frame_end=0,96


def export(name, objects, animated=False):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    result=bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',
        use_selection=True,export_yup=True,export_cameras=False,export_lights=False,
        export_animations=animated,export_animation_mode='ACTIONS',export_frame_range=False,
        export_force_sampling=True,export_optimize_animation_size=True,export_morph=True,
        export_morph_normal=False,export_skins=True,export_extras=True)
    if 'FINISHED' not in result:
        raise RuntimeError('GLB '+name)


def studies():
    clean()
    for i,(face_size,height,build) in enumerate([(.89,1.08,.96),(1,1,1),(1.09,.935,1.04)]):
        bank=Bank('Study'+str(i))
        for fn in [body,hair,outfit,shoes]:
            fn(bank)
        objects=bank.build()
        for obj in objects:
            if obj.data.shape_keys:
                obj.shape_key_clear()
            for v in obj.data.vertices:
                x,y,z=v.co
                f=face_size if z>=1.19 else build
                v.co=(x*f,y*f,(z-1.19)*face_size+1.19*height if z>=1.19 else z*height)
        export('study-'+str(i), objects)
        for obj in objects:
            obj.location.x=(i-1)*1.43
    render('proportions',1230,720,4.31,samples=10)


def review():
    from rig import skeleton,pose
    from motion import sample
    clean()
    arm=skeleton()
    bank=Bank('Check',1)
    for fn in [body,hair,outfit,shoes]:
        fn(bank)
    objects=bank.build(arm)
    for i,(name,t) in enumerate([('Walk',.10),('Run',.39),('Jump',.6),('Land',.24),('Thinking',.46),('Clap',.52),('Cheer',.41)]):
        pose(arm,*sample(name,t))
        dg=bpy.context.evaluated_depsgraph_get()
        for obj in objects:
            snapshot=bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
            result=bpy.data.objects.new(name,snapshot)
            bpy.context.scene.collection.objects.link(result)
            result.location.x=(i-3)*1.32
            result.rotation_euler.z=.59 if i in (0,1,2,3,5) else .04
    for obj in objects:
        obj.hide_render=True
    render('gestures',1490,475,9.42,target=(0,0,1.28),eye=(0,-8,1.77))


def animations():
    from rig import skeleton
    from motion import bake
    clean()
    arm=skeleton()
    bake(arm)
    export('motion',[arm],True)


def proof():
    from rig import skeleton,validate,ik_test,pose
    clean()
    arm=skeleton()
    bank=Bank('Proof')
    for fn in [body,hair,outfit,shoes]:
        fn(bank)
    objects=bank.build(arm)
    ik_test(arm)
    validate(arm,objects)
    export('rig-proof',[arm]+objects)
    pose(arm,{'Arm_L':(0,0,106),'Elbow_L':(-12,0,27),'Hand_L':(0,0,-23),
              'Arm_R':(-15,0,-6),'Head':(2,11,5),'Thigh_R':(-16,0,0),'Shin_R':(25,0,0)})
    for obj in objects:
        if obj.data.shape_keys:
            for key in obj.data.shape_keys.key_blocks:
                key.value=0
                if key.name in ('Smile','BrowUp','Blink_R'):
                    key.value=1 if key.name=='Blink_R' else .54
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    head=arm.pose.bones['Head']
    inv=(head.matrix @ head.bone.matrix_local.inverted()).inverted()
    for obj in objects:
        if obj.name.endswith(('SkinFace','MouthSmile','LightEyes','PupilEyes','LashLids')):
            positions=[inv @ v.co for v in obj.evaluated_get(dg).data.vertices]
            print('EVAL',obj.name,[(k.name,round(k.value,2)) for k in obj.data.shape_keys.key_blocks if k.value])
            for s in (1,-1):
                pts=[v for v in positions if v.x*s>0]
                height=max(p.z for p in pts)-min(p.z for p in pts)
                if obj.name.endswith('PupilEyes') and not (height>.11 if s==1 else height<.006):
                    raise ValueError(('Blink',s,height))
                if obj.name.endswith('MouthSmile') and height<.036:
                    raise ValueError(('Smile',height))
    render('rig-proof',640,720,2.72,eye=(2,-8,1.9))


if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]
    if args[0] in ('all','export','thumbs','catalog'):
        from delivery import deliver
        deliver(args,clean,export,OUT,animations)
    elif args[0]=='review':
        review()
    elif args[0]=='motion':
        animations()
    elif args[0]=='study':
        studies()
    elif args[0]=='proof':
        proof()
