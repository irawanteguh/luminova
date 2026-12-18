"""Authored FK arcs in rest-relative anatomical axes, sampled at 24 fps."""
from math import cos, sin, pi, sqrt
from mathutils import Vector, Quaternion
import bpy
from rig import pose, SIDES, JOINTS
from form import SOLE_RINGS

DURATIONS={'Idle':96,'Walk':28,'Run':18,'Jump':24,'Land':14,'Turn':44,'Wave':60,
           'Thinking':64,'Clap':44,'Cheer':55,'Outfit':72,'Crouch':42,'Sit':56}


def smooth(t,a,b):
    u=max(0,min(1,(t-a)/(b-a)))
    return u*u*(3-2*u)


def arc(t,a,peak,b):
    return smooth(t,a,peak)*(1-smooth(t,peak,b))


def reach(p,side,wrist,palm,factor):
    # Two-link analytic IK in chest space. Project the pole away from the reach line.
    hand='Hand_'+side
    arm='Arm_'+side
    elbow='Elbow_'+side
    a,b,c,d=[Vector(JOINTS[k][1]) for k in (arm,elbow,hand)]+[Vector(JOINTS[hand][2])]
    u,v=(b-a).length,(c-b).length
    axis=(Vector(wrist)-a).normalized()
    length=min((Vector(wrist)-a).length,u+v-.001)
    w=a+axis*length
    pole=Vector((.55 if side=='L' else -.55,-1,0))
    centre=(u*u-v*v+length*length)/(2*length)
    e=a+axis*centre+(pole-axis*axis.dot(pole)).normalized()*sqrt(max(0,u*u-centre*centre))
    q1=(b-a).rotation_difference(e-a)
    q2=(c-b).rotation_difference(q1.inverted() @ (w-e))
    q3=(d-c).rotation_difference((q1 @ q2).inverted() @ Vector(palm))
    for joint,q in [(arm,q1),(elbow,q2),(hand,q3)]:
        p[joint]=Quaternion().slerp(q,factor)


def sample(name,t):
    a=2*pi*t
    f=sin(a)
    enter=arc(t,0,.31,1)
    hold=smooth(t,0,.24)*(1-smooth(t,.77,1))
    x,y,z=0,0,0
    p={}
    if name=='Idle':
        y=.003*(1-cos(a))
        p={'Chest':(-1.6*f,1.7*f,1.4*cos(a)),'Head':(1.6*sin(a+.5),-3*f,-2*cos(a))}
        for s,side in SIDES:
            p['Arm_'+side]=(s*2*sin(a+.45),0,s*(-5+2*f))
            p['Elbow_'+side]=(-7+3*cos(a),0,0)
    elif name in ('Walk','Run'):
        fast=name=='Run'
        stride=41 if fast else 26
        y=(.046 if fast else .023)*sin(a)**2
        x=.017*cos(a)
        p['Hips']=(0,7*f,3*cos(a))
        p['Chest']=(12 if fast else 4,-14*f,-3*cos(a))
        p['Head']=(-9 if fast else -3,6*f,0)
        for s,side in SIDES:
            phase=a if s==1 else a+pi
            hip=-stride*cos(phase)
            bend=(9 if fast else 5)+(71 if fast else 38)*max(0,-sin(phase+.24))**2
            p['Thigh_'+side]=(hip-.28*bend,0,0)
            p['Shin_'+side]=(bend,0,0)
            p['Foot_'+side]=(-hip-.72*bend+max(0,-sin(phase))*18,0,0)
            p['Arm_'+side]=(-hip+(-4 if fast else 0),0,-s*5)
            p['Elbow_'+side]=((-57 if fast else -15)+10*cos(phase+.3),0,0)
    elif name in ('Jump','Land','Crouch','Sit'):
        if name=='Jump':
            compress=arc(t,0,.22,.4)
            air=arc(t,.29,.63,1)
            y=-.103*compress+.36*air
            bend=38*compress+19*air
            lift=86*air
        elif name=='Land':
            compress=arc(t,0,.26,1)
            y=-.119*compress
            bend,lift=40*compress,27*compress
        else:
            compress=hold
            y=(-.247 if name=='Sit' else -.152)*hold
            z=-.12*hold
            bend,lift=46*hold,0
        p['Chest']=(16*compress,0,0)
        p['Head']=(-8*compress,0,0)
        for s,side in SIDES:
            seated=name=='Sit'
            p['Thigh_'+side]=(-bend*(1.8 if seated else 1),0,s*3*compress)
            p['Shin_'+side]=(bend*2,0,0)
            p['Foot_'+side]=(-bend*(.2 if seated else 1),0,0)
            p['Arm_'+side]=((-49 if name in ('Crouch','Sit') else 25)*compress,0,s*lift)
            p['Elbow_'+side]=(-12*compress,0,0)
    elif name=='Turn':
        p['Root']=(0,115*arc(t,.05,.54,1),0)
        p['Head']=(0,15*f,3*f)
        for s,side in SIDES:
            step=max(0,s*sin(a*2))
            p['Thigh_'+side]=(-20*step,0,0)
            p['Shin_'+side]=(41*step,0,0)
            p['Foot_'+side]=(-21*step,0,0)
    elif name=='Wave':
        lead=arc(t,0,.13,.46)
        swing=sin(6*pi*smooth(t,.24,.8))*hold
        p={'Chest':(0,-8*hold,4*hold),'Head':(-5*enter,11*lead,-9*hold),
           'Shoulder_L':(0,0,8*hold),'Arm_L':(-12*hold,0,95*hold-7*lead),
           'Elbow_L':(-12*hold,0,32*hold+12*swing),
           'Hand_L':(7*hold,15*hold,20*sin(6*pi*smooth(t,.27,.86))*hold),
           'Arm_R':(-8*hold,2,3*hold)}
    elif name=='Thinking':
        p={'Head':(5*hold,-9*hold,9*hold),'Chest':(1,6*hold,-4*hold),
           'Elbow_L':(-27*hold,0,0)}
        reach(p,'R',(-.128,1.17,.266),(.065,.105,.045),hold)
    elif name=='Clap':
        beat=(.5-.5*cos(6*pi*smooth(t,.16,.88)))*hold
        y=.014*beat
        p['Head']=(3*beat,0,0)
        for s,side in SIDES:
            reach(p,side,(s*(.239-.167*beat),.957,.323),(-s*.011,.11,.044),hold)
    elif name=='Cheer':
        prep=arc(t,0,.15,.31)
        y=.094*arc(t,.19,.39,.56)-.045*prep+.014*sin(a*3)*hold
        lift=smooth(t,.16,.38)*(1-smooth(t,.76,1))
        p['Chest']=(11*prep-5*lift,0,5*f*lift)
        p['Head']=(-6*lift,7*f*lift,3*f)
        for s,side in SIDES:
            p['Thigh_'+side]=(-23*prep,0,0)
            p['Shin_'+side]=(46*prep,0,0)
            p['Foot_'+side]=(-23*prep,0,0)
            p['Arm_'+side]=(-11*lift,0,s*(109*lift+4*sin(a*3)*lift))
            p['Elbow_'+side]=(-21*prep,0,s*13*lift)
    elif name=='Outfit':
        p={'Root':(0,54*f*hold,0),'Head':(-4*hold,-20*f*hold,-5*hold),
           'Chest':(0,6*hold,3*hold),'Arm_L':(-12*hold,0,34*hold),
           'Arm_R':(-8*hold,0,-29*hold),'Elbow_L':(-17*hold,0,3*hold)}
    return p,(x,y,z)


def bake(arm, clips=DURATIONS):
    data=arm.animation_data_create()
    for name,frames in clips.items():
        action=bpy.data.actions.new(name)
        action.use_fake_user=True
        data.action=action
        for frame in range(frames+1):
            joints,offset=sample(name,frame/frames)
            if name!='Idle':
                pose(arm,joints,offset)
                floor=[]
                for s,side in SIDES:
                    foot=arm.pose.bones['Foot_'+side]
                    world=foot.matrix @ foot.bone.matrix_local.inverted()
                    # Minimum support point of each elliptical sole ring in world space.
                    for y,z,w,d in SOLE_RINGS:
                        center=world @ Vector((s*.148,-z,y))
                        floor.append(center.z-sqrt((world[2][0]*w)**2+(world[2][1]*d)**2))
                t=frame/frames
                lift={'Run':.018*abs(sin(t*2*pi)),'Jump':.36*arc(t,.29,.63,1),
                      'Cheer':.094*arc(t,.19,.39,.56)}.get(name,0)
                offset=(offset[0],offset[1]-min(floor)+lift,offset[2])
            pose(arm,joints,offset,frame)
        data.action=None
    pose(arm)
    data.action=bpy.data.actions['Idle']
    bpy.context.scene.frame_set(0)
