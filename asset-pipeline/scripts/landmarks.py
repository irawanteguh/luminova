"""Original miniature learning landmarks on a common floating garden, from the Phase 03 kit."""
from pathlib import Path
from math import cos, sin, pi
import sys
import bpy
from mathutils import Vector

here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from generate_smoke import star_mesh

root=here.parent/'previews/landing'
root.mkdir(exist_ok=True,parents=True)
stone='86649b'
milk='fff5dc'
ink='332665'
wood='ac6039'
leaf='27b589'
gold='ffb335'
pink='ff7198'
blue='47bcfc'
purple='8864e8'
mint='7ddb8c'
peach='ff9164'
colors=[pink,blue,leaf,gold,purple,peach]
cache={}

def paint(obj,color):
    if color not in cache:
        m=bpy.data.materials.new(color)
        cache[color]=m
        c=tuple((int(color[k:k+2],16)/255)**2.2 for k in (0,2,4))+(1,)
        node=m.node_tree.nodes.get('Principled BSDF')
        node.inputs['Base Color'].default_value=c
        node.inputs['Roughness'].default_value=.44
    obj.data.materials.append(cache[color])
    return obj

def orb(p,s,c):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=14,location=p)
    obj=bpy.context.object
    obj.scale=s
    bpy.ops.object.shade_smooth()
    return paint(obj,c)

def box(p,s,c,edge=.08):
    bpy.ops.mesh.primitive_cube_add(size=2,location=p)
    obj=bpy.context.object
    obj.scale=s
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bevel=obj.modifiers.new('Rounded','BEVEL')
    bevel.width=min(edge,min(s)*.82)
    bevel.segments=5
    obj.modifiers.new('Soft','WEIGHTED_NORMAL')
    return paint(obj,c)

def cylinder(p,r,h,c,top=None,n=40):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if top is None else top,depth=h,location=p)
    obj=bpy.context.object
    bevel=obj.modifiers.new('Bevel','BEVEL')
    bevel.width=min(.055,h/4,r/3)
    bevel.segments=4
    obj.modifiers.new('Soft','WEIGHTED_NORMAL')
    return paint(obj,c)

def line(points,thick,c):
    data=bpy.data.curves.new('Path','CURVE')
    data.dimensions='3D'
    data.bevel_depth=thick
    data.use_fill_caps=True
    curve=data.splines.new('POLY')
    curve.points.add(len(points)-1)
    for item,point in zip(curve.points,points): item.co=(*point,1)
    o=bpy.data.objects.new('Path',data)
    bpy.context.scene.collection.objects.link(o)
    return paint(o,c)

def star(x,y,z,r):
    o=bpy.data.objects.new('Star',star_mesh())
    bpy.context.scene.collection.objects.link(o)
    o.location=x,y,z
    o.scale=(r,)*3
    o.rotation_euler.y=.17
    o.rotation_euler.z=.22

def tree(x,y,r,c):
    cylinder((x,y,.25+.39*r),.108*r,.74*r,wood)
    for j in range(3):
        w=(.46-.085*j)*r
        orb((x+(j%2)*.13*r,y,.25+(.72+.31*j)*r),(w,w,w*1.25),c if j<2 else mint)

def island(i):
    accent=colors[i]
    orb((0,0,-.49),(1.71,1.44,.73),stone)
    for j in range(12):
        a=j*pi/6
        orb((1.33*cos(a),1.08*sin(a),-.39),(.43,.39,.38+.09*(j%3)),['805483','a17589','8b6caa'][j%3])
    orb((0,0,-.04),(1.89,1.59,.4),[mint,blue,mint,mint,'9486f2',mint][i])
    for j in range(18):
        a=j*pi/9
        orb((1.62*cos(a),1.34*sin(a),.045),(.28,.25,.185),[leaf,mint,'9ddd61'][j%3] if i!=1 else [blue,'7ce7f7','299be0'][j%3])
    for j in range(4):
        x=(-1)**j*(1.26+.17*(j//2))
        y=-.59+.35*(j//2)
        orb((x,y,.28),(.22,.2,.24),leaf)
        for k in range(5):
            a=k*2*pi/5
            orb((x+.077*cos(a),y-.15,.417+.077*sin(a)),(.072,.053,.072),pink if j%2 else milk)
        orb((x,y-.2,.417),(.052,.045,.052),gold)
    for j in range(3):
        orb((.13*cos(j*2),-1.31+.27*j,.19+.052*j),(.27,.144,.045),milk)
    if i==0:
        for j,c in enumerate((pink,peach,gold,mint,blue,purple)):
            r=1.38-.106*j
            line([(r*cos(k*pi/48)-.16,.45,.92+1.02*r*sin(k*pi/48)) for k in range(49)],.068,c)
        for x in (-.9,.9,0):
            h=1.21 if not x else .85
            cylinder((x,0,h*.5+.28),.34,h,milk)
            cylinder((x,0,h+.56),.49,.67,pink if x else purple,.025)
            orb((x,0,h+.9),(.082,)*3,gold)
            box((x,-.33,h*.48+.25),(.077,.036,.17),ink)
        box((0,0,.63),(1.05,.39,.34),peach)
        box((0,-.4,.56),(.22,.04,.28),purple)
        star(0,-.41,1.21,.265)
    if i==1:
        for j in range(5):box((.34*j-.68,-.53,.41),(.161,.29,.064),wood)
        for j in range(3):
            x=(j-1)*.81
            h=(.62,.88,.69)[j]
            box((x,0,h),(.378,.367,.373),(pink,blue,purple)[j],.12)
            for k in range(j+1):
                orb((x+(k-j/2)*.174,-.367,h+(k-j/2)*.173),(.075,.036,.075),milk)
            star(x,-.02,h+.72,.23)
        line([(-1.2,.54,.29),(-1.2,.54,1.61)],.035,wood)
        box((-.908,.54,1.44),(.29,.037,.146),gold)
    if i==2:
        for x,y,r in [(-1,.24,.96),(1,.33,.84),(-.12,.54,1.22)]:tree(x,y,r,leaf)
        for j in range(4):orb((-.32+.218*j,-.14,1.56+.08*(j%2)),(.39,.39,.43),mint)
        for sign in (-1,1):line([(sign*.49,-.56,.51),(0,-.56,1.62)],.114,milk)
        line([(-.28,-.56,.94),(.28,-.56,.94)],.102,milk)
        star(.86,-.41,1.33,.245)
    if i==3:
        for x,z,r in [(-.95,1.32,.55),(0,2,.85),(.88,1.56,.68)]:
            cylinder((x,.21,.27+z*.5),r,z,'9279ca',.06,7)
            cylinder((x,.21,.27+.85*z),r*.37,z*.37,milk,.025,7)
        for i in range(6):
            x=-.85+i*.34
            box((x,-.64,.52+.19*(1-x*x)),(.17,.29,.11),gold)
        for a in (0,pi/2):box((.53,-.61,1.42),(.114,.102,.36),gold).rotation_euler.y=a
        star(-.88,-.52,1.22,.22)
    if i==4:
        for j in range(4):
            x=j*.69-1.08
            h=[.91,1.56,1.88,1.18][j]
            box((x,.46,h*.5+.25),(.284,.282,h*.5),[purple,blue,purple,blue][j])
            for k in range(3):box((x,.155,h-.236*k),(.16,.038,.051),milk)
        box((0,-.42,.72),(.39,.34,.4),milk,.19)
        box((0,-.48,1.33),(.65,.42,.423),milk,.23)
        box((0,-.84,1.32),(.516,.15,.29),ink,.19)
        for s in (-1,1):
            orb((s*.201,-.986,1.35),(.061,.047,.105),'6fffe8')
            orb((s*.64,-.44,1.32),(.135,.21,.219),gold)
            orb((s*.52,-.59,.71),(.143,.16,.23),purple)
        line([(0,-.49,1.61),(0,-.49,1.965)],.032,purple)
        orb((0,-.49,1.986),(.107,)*3,gold)
    if i==5:
        tree(-1.11,.31,.78,leaf)
        tree(1.1,.19,.73,pink)
        for j,(x,z) in enumerate([(-.39,.69),(.39,.69),(-.39,1.47),(.48,1.77)]):
            c=[peach,blue,gold,purple][j]
            block=box((x,-.01,z),(.384,.21,.385),c)
            if j==3:block.rotation_euler.y=.26
            orb((x+.02,-.03,z+.38),(.17,.18,.178),c)
        star(-.41,-.266,1.41,.216)
    for j in range(3):star(-1.57+1.57*j,.09,1.36+(j%2)*1.19,.09+.045*(j%2))

def render(i):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cache.clear()
    island(i)
    scene=bpy.context.scene
    target=Vector((0,0,.61))
    bpy.ops.object.camera_add(location=(2.33,-9,3.51))
    camera=scene.camera=bpy.context.object
    camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.type='ORTHO'
    camera.data.ortho_scale=4.22
    for loc,energy,color in [((-3,-4,6),785,(1,.82,.65)),((4,-2,4),430,(.67,.8,1)),((0,3,5),820,(1,.86,.91))]:
        bpy.ops.object.light_add(type='AREA',location=loc)
        light=bpy.context.object
        light.rotation_euler=(target-light.location).to_track_quat('-Z','Y').to_euler()
        light.data.energy=energy
        light.data.size=4
        light.data.color=color
    scene.world=bpy.data.worlds.new('Morning')
    scene.world.color=(.49,.44,.62)
    scene.render.engine='CYCLES'
    scene.view_settings.view_transform='AgX'
    scene.cycles.samples=7
    scene.cycles.use_denoising=True
    scene.render.film_transparent=True
    scene.render.image_settings.color_mode='RGBA'
    scene.render.resolution_x=480
    scene.render.resolution_y=480
    scene.render.resolution_percentage=100
    scene.render.filepath=str(root/('world-'+str(i)+'.png'))
    bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    for i in range(6): render(i)
