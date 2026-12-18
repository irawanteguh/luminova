"""hero-v1. A-pose, ordered FK chains, optional two-link IK authoring handles."""
from math import radians
import bpy
from mathutils import Euler, Vector, Quaternion
from geometry import blender
from form import SIDES

VERSION='hero-v1'
JOINTS={
    'Root':(None,(0,0,0),(0,.21,0)),
    'Hips':('Root',(0,.626,0),(0,.775,0)),
    'Spine':('Hips',(0,.775,0),(0,.922,0)),
    'Chest':('Spine',(0,.922,0),(0,1.10,0)),
    'Neck':('Chest',(0,1.10,0),(0,1.24,0)),
    'Head':('Neck',(0,1.24,0),(0,1.91,0)),
}
for s,side in SIDES:
    points=[(.085,1.056,0),(.237,1.038,0),(.344,.835,.002),(.419,.658,.028),(.446,.542,.054)]
    legs=[(.114,.625,0),(.14,.341,.014),(.148,.132,0),(.148,.055,.141),(.148,.05,.205)]
    for chain,names,parent in [(points,['Shoulder','Arm','Elbow','Hand'],'Chest'),
                                 (legs,['Thigh','Shin','Foot','Toe'],'Hips')]:
        for label,a,b in zip(names,chain,chain[1:]):
            joint=label+'_'+side
            JOINTS[joint]=(parent,(s*a[0],*a[1:]),(s*b[0],*b[1:]))
            parent=joint
SOCKETS={'Head':'Head','Face':'Head','Neck':'Neck','Back':'Chest','Chest':'Chest',
         'Waist':'Hips','Hand_L':'Hand_L','Hand_R':'Hand_R','Wrist_L':'Elbow_L','Wrist_R':'Elbow_R'}


def skeleton():
    data=bpy.data.armatures.new('LumiSkeleton')
    rig=bpy.data.objects.new('Lumi',data)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    rig['skeletonVersion']=VERSION
    bpy.ops.object.mode_set(mode='EDIT')
    for name,(parent,a,b) in JOINTS.items():
        bone=data.edit_bones.new(name)
        bone.head, bone.tail=blender(a),blender(b)
        if parent:
            bone.parent=data.edit_bones[parent]
            bone.use_connect=(bone.parent.tail-bone.head).length < .00001
    bpy.ops.object.mode_set(mode='OBJECT')
    for bone in rig.pose.bones:
        bone.rotation_mode='QUATERNION'
    return rig


def ik_test(rig):
    # Solve a reachable displacement, verify, then remove controls before FK baking.
    for s,side in SIDES:
        for label in ['Shin','Elbow']:
            pb=rig.pose.bones[label+'_'+side]
            target=bpy.data.objects.new('IK_'+pb.name,None)
            bpy.context.scene.collection.objects.link(target)
            target.location=pb.tail+Vector((.008*s,-.029,.039))
            handle=pb.constraints.new('IK')
            handle.target=target
            handle.chain_count=2
            handle.use_stretch=False
            bpy.context.view_layer.update()
            delta=(pb.tail-target.location).length
            pb.constraints.remove(handle)
            bpy.data.objects.remove(target,do_unlink=True)
            bpy.context.view_layer.update()
            if delta>.018:
                raise ValueError(('IK',pb.name,delta))
            print('IK',pb.name,round(delta,5))


def pose(rig,angles=None,offset=(0,0,0),frame=None):
    angles=angles or {}
    for bone in rig.pose.bones:
        turn=angles.get(bone.name,(0,0,0))
        basis=bone.bone.matrix_local.to_quaternion()
        if isinstance(turn,Quaternion):
            q=Quaternion((turn.w,turn.x,-turn.z,turn.y))
        else:
            x,y,z=turn
            if max(abs(x),abs(y),abs(z))>181:
                raise ValueError('Joint limit '+bone.name)
            q=Euler((radians(x),radians(-z),radians(y)),'XYZ').to_quaternion()
        bone.rotation_quaternion=basis.inverted() @ q @ basis
        if frame is not None:
            bone.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=bone.name)
    hips=rig.pose.bones['Hips']
    hips.location=hips.bone.matrix_local.to_quaternion().inverted() @ Vector(blender(offset))
    if frame is not None:
        hips.keyframe_insert(data_path='location',frame=frame,group='Hips')
    bpy.context.view_layer.update()


def validate(rig,objects):
    poses=[({},(0,0,0)),({'Arm_L':(4,0,112),'Elbow_L':(-20,0,31),'Hand_L':(4,5,-21),
                            'Neck':(3,5,7),'Head':(2,19,3)},(0,0,0)),
           ({'Thigh_R':(-41,0,0),'Shin_R':(49,0,0),'Foot_R':(-8,0,0),
             'Thigh_L':(19,0,0),'Arm_L':(-29,0,4),'Arm_R':(25,0,1)},(0,.02,0))]
    for bend,knee,shift in [(45,89,-.14),(80,87,-.25),(33,65,.21)]:
        poses.append(({**{'Thigh_'+side:(-bend,0,0) for _,side in SIDES},
                       **{'Shin_'+side:(knee,0,0) for _,side in SIDES},
                       **{'Foot_'+side:(bend-knee,0,0) for _,side in SIDES}},(0,shift,0)))
    worst=1
    for angles,offset in poses:
        pose(rig,angles,offset)
        dg=bpy.context.evaluated_depsgraph_get()
        for obj in objects:
            if obj.type!='MESH':continue
            mesh=obj.evaluated_get(dg).data
            for e in mesh.edges:
                i,j=e.vertices
                base=(obj.data.vertices[i].co-obj.data.vertices[j].co).length
                if base<.01: continue
                ratio=(mesh.vertices[i].co-mesh.vertices[j].co).length/base
                if ratio<.035 or ratio>3.2:
                    raise ValueError(('Deformation',obj.name,ratio))
                worst=max(worst,ratio)
    pose(rig)
    print('DEFORMATION',len(poses),'max edge ratio',round(worst,3))
    return worst
