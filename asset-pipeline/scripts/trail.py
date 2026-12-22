"""Render small, static Luminova clay models for the adventure trails."""
from math import cos, pi, sin
from pathlib import Path
import subprocess
import sys

import bpy
from mathutils import Vector

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here))
from landmarks import box, cache, cylinder, line, orb, paint, star

preview = here.parent / "previews/trail"
public = here.parents[1] / "frontend/public/adventure/trail"
preview.mkdir(parents=True, exist_ok=True)
public.mkdir(parents=True, exist_ok=True)

cream, ink, yellow, coral = "fff5d9", "332967", "ffb61d", "ff5262"
aqua, blue, mint, violet = "43f1ef", "258def", "2dc681", "7952ed"
wood, honey, white = "bc5531", "ff9e32", "fffcff"
# Paired enamel edges and soft tops. A five-colour sequence repeats each row.
tones = [
    ("7955df", "c8b5ff"), ("218ce2", "82ddff"), ("12a688", "83edbd"),
    ("ec6e46", "ffb07a"), ("e9991b", "ffe17e"),
]


def bead(x, y, z, r, color):
    return orb((x,y,z), (r,r,r), color)


def tile(i):
    lower, upper = tones[i % len(tones)]
    cylinder((0,0,-.29), 1.05, .38, lower, 1.35, 72)
    cylinder((0,0,-.115), 1.36, .105, cream, n=72)
    cylinder((0,0,-.014), 1.39, .22, upper, 1.34, 72)
    for side in (-1,1):
        x = side * .98
        for j, green in enumerate(["219d76", "64d66b", "a2eb59"]):
            r = [.18,.22,.135][j]
            orb((x + side*(j-1)*.115, .32-.22*j, .11+r*.56), (r,r,r*1.28), green)
        bead(x*.95, -.32, .14, .09, cream)


def plaque(points, color, depth=.26, bevel=.045):
    # Rounded, extruded silhouette in the vertical plane.
    count = len(points)
    vertices = [(x,y,z) for y in (-depth/2, depth/2) for x,z in points]
    faces = [tuple(range(count)),tuple(reversed(range(count, 2*count)))]
    for i in range(count):
        j = (i+1)%count
        faces.append((i,i+count,j+count,j))
    mesh = bpy.data.meshes.new("Seal")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new("Seal",mesh)
    bpy.context.scene.collection.objects.link(obj)
    edge = obj.modifiers.new('Round', 'BEVEL')
    edge.segments, edge.width, edge.limit_method = 5, bevel, 'ANGLE'
    obj.modifiers.new("Normals","WEIGHTED_NORMAL")
    paint(obj,color)
    return obj


def arrow(x,z,angle,color,scale=1):
    obj = plaque([(-.24,0),(.24,0),(.24,.82),(.64,.82),(0,1.55),(-.64,.82),(-.24,.82)],color,.39,.068)
    obj.location = x,0,z
    obj.rotation_euler.y = angle
    obj.scale = (scale,)*3


def robot():
    box((0,0,.39),(.45,.34,.31),violet,.16)
    box((0,0,.93),(.75,.45,.55),white,.26)
    box((0,-.393,.92),(.62,.125,.4),ink,.12)
    for s in (-1,1):
        orb((s*.25,-.512,.96),(.085,.052,.155),aqua)
        orb((s*.738,0,.91),(.13,.22,.24),yellow)
    cylinder((0,0,1.58),.043,.28,ink)
    bead(0,0,1.76,.134,coral)


def crate(x,y,z,r):
    box((x,y,z),(r,r,r),wood,.09)
    box((x,y-r,z),(r*.83,.044,r*.83),honey,.035)
    for a in [-pi/4,pi/4]:
        box((x,y-r-.05,z),(r*.9,.048,r*.143),cream,.042).rotation_euler.y=a
    box((x,y,z+r),(.78*r,.78*r,.033),honey,.024)


def flag(x,y,z,scale=1):
    cylinder((x,y,z+.82*scale),.051,1.64*scale,ink)
    bead(x,y,z+1.66*scale,.101,yellow)
    cloth = plaque([(0,.71),(.97,.85),(.78,1.19),(.97,1.52),(0,1.45)],coral,.16,.037)
    cloth.location = x,y,z
    cloth.scale=(scale,)*3


def rail(points,color,r=.113):
    line(points,r,color)
    for p in points:
        orb(p,(r,r,r),color)


def pad(x,y,z,color,r):
    cylinder((x,y,z+.087),r,.174,ink)
    cylinder((x,y,z+.182),.87*r,.09,cream)
    cylinder((x,y,z+.3),.73*r,.23,color)


def bridge(wide):
    for i in range(5):
        x=(i-2)*.342
        box((x,0,.57-.08*(i-2)**2),(.164,.46,.092), honey if i%2 else yellow,.052)
    for x in (-.8,.8):
        for y in (-.44,.44):
            cylinder((x,y,.44),.083,.72,wood)
            bead(x,y,.82,.105,cream)
    if wide:
        crate(-.15,0,1.005,.344)
    else:
        flag(-.64,.43,.33,.8)


def loop(color):
    pts=[(.597*cos(i*pi/16),0,.92+.597*sin(i*pi/16)) for i in range(4,31)]
    line(pts,.157,color)
    bead(*pts[-1],.157,color)
    tip=plaque([(-.36,0),(.36,0),(0,.53)],color,.37,.045)
    tip.location=(.35,0,1.32)
    tip.rotation_euler.y=pi*.72


def level(n):
    if n==1:
        arrow(0,.12,0,violet,1.06)
    elif n==2:
        plaque([(-.69,.12),(-.27,.12),(-.27,.82),(.23,.82),(.23,.46),
                (.95,1.05),(.23,1.69),(.23,1.3),(-.69,1.3)],blue,.41,.076)
    elif n==3:
        robot()
    elif n==4:
        rail([(-.72,0,.19),(.39,0,.65),(-.39,0,1.12),(.68,0,1.63)],violet,.157)
        for x,z in [(-.72,.19),(.68,1.63)]:
            bead(x,0,z,.215,yellow)
    elif n==5:
        for k in range(3):
            for j in range(2 if k!=1 else 3):
                box(((j-(.5 if k!=1 else 1))*.63,0,.335+.45*k),(.305,.31,.212),
                    (coral,'fc7641','eb434d')[(k+j)%3],.063)
    elif n==6:
        crate(0,0,.72,.618)
    elif n in (7,17):
        bridge(n==17)
    elif n==8:
        for x in (-.58,.58):
            box((x,.12,.71),(.18,.24,.66),violet,.067)
        box((0,.12,1.38),(.86,.31,.18),blue,.104)
        star(0,-.19,1.36,.32)
        pad(0,-.39,.09,coral,.398)
    elif n in (9,13):
        for i,x in enumerate([-.56,0,.56]):
            h = [.58,1,.74][i] if n==9 else [.76,1.13,.76][i]
            cylinder((x,0,.11+h/2),.103,h,ink)
            bead(x,0,h+.21,.325,[coral,blue,yellow if n==9 else coral][i])
    elif n in (10,16):
        box((0,.16,.918),(.812,.17,.81),violet,.135)
        points = ([(-.55,.28),(-.55,1.48),(.12,1.48),(.12,1),(-.16,1),
                   (-.16,.49),(.54,.49),(.54,1.42)] if n==10 else
                  [(-.56,.29),(-.56,1.48),(.56,1.48),(.56,.41),(-.16,.41),(-.16,1.03),(.18,1.03)])
        rail([(x,-.085,z) for x,z in points],cream,.087)
        end_x, end_z = points[-1]
        bead(end_x,-.11,end_z,.14,yellow)
    elif n in (11,19):
        loop(violet if n==11 else blue)
        if n==19:
            bead(0,-.08,.92,.26,coral)
    elif n==12:
        for i,c in enumerate([violet,blue,mint]):
            h=.47*(i+1)
            box((-.57+i*.57,0,.11+h/2),(.274,.43,h/2),c,.072)
        star(.58,0,1.79,.269)
    elif n==14:
        for x,z in [(-.38,.47),(.38,.47),(0,1.21)]:
            crate(x,0,z,.36)
    elif n==15:
        for x,y,c in [(-.45,-.18,coral),(.42,.22,mint)]:
            pad(x,y,.1,c,.49)
        rail([(-.5,.34,.17),(-.5,.34,1.07),(.44,.34,1.07),(.44,.34,.26)],blue,.094)
    elif n==18:
        for s,c in [(-1,blue),(1,coral)]:
            arrow(0,.59,s*pi/4,c,.732)
        cylinder((0,0,.405),.156,.665,violet)
    else:
        flag(-.448,.04,.1)
        star(.28,-.34,.511,.472)


def journey(n):
    if n==1:
        robot()
    elif n==2:
        bead(0,0,.954,.812,blue)
        for x,z,r in [(-.28,1.24,.33),(-.12,1.073,.25),(.046,.74,.207),
                      (.075,.59,.125),(.53,1.14,.237),(-.536,.72,.163)]:
            y = -max(0,.79**2-x*x-(z-.954)**2)**.5
            orb((x,y,z),(r,r*.57,r*.91),mint)
        bpy.ops.mesh.primitive_torus_add(major_radius=.946,minor_radius=.046,
            location=(0,0,.953),rotation=(.09,-.37,.14))
        paint(bpy.context.object,yellow)
    elif n==3:
        box((-.075,0,.779),(.59,.215,.596),violet,.155)
        for x,z in [(0,1.4),(.536,.812)]:
            cylinder((x,0,z),.26,.39,violet).rotation_euler.x=pi/2
        star(-.14,-.228,.774,.372)
    elif n==4:
        flag(-.361,.16,.1)
        for i,x in enumerate([-.46,0,.46]):
            box((x,-.269,.19+i*.127),(.218,.292,.143+i*.127),[violet,blue,mint][i])
    else:
        cylinder((0,0,.225),.565,.28,violet)
        cylinder((0,0,.425),.38,.185,cream)
        star(0,0,1.17,.89)


def math_marker(n):
    """Decorations only. They do not define the lesson or a reward."""
    colors = [coral, blue, violet, mint, honey]
    if n <= 5:
        # The five enamel blocks share the colours of the mountain landmark.
        color = colors[n-1]
        box((0,0,.87),(.78,.34,.77),color,.19)
        def bar(z, angle=0):
            box((0,-.35,z),(.51,.072,.099),cream,.062).rotation_euler.y = angle
        if n == 1:
            bar(.87)
            bar(.87,pi/2)
        elif n == 2:
            bar(.87)
        elif n == 3:
            bar(.87,pi/4)
            bar(.87,-pi/4)
        elif n == 4:
            bar(.87)
            for z in (.51,1.23):
                bead(0,-.357,z,.126,cream)
        else:
            bar(.68)
            bar(1.06)
    elif n == 6:
        box((0,0,.74),(.63,.63,.63),violet,.16)
        for x in (-.32,.32):
            for z in (.42,.74,1.06):
                orb((x,-.63,z),(.1,.032,.1),white)
        for x in (-.29,.29):
            orb((x,x,1.37),(.11,.11,.032),white)
        orb((.63,0,.74),(.032,.1,.1),white)
    elif n == 7:
        for side in (-1,1):
            box((side*.77,0,.84),(.09,.18,.76),honey)
        for i,z in enumerate((.39,.86,1.33)):
            rail([(-.71,0,z),(.71,0,z)],ink,.034)
            for j in range(4):
                x = -.55+j*.23+(.41 if j>i else 0)
                orb((x,0,z),(.112,.197,.197),colors[i])
    elif n == 8:
        for j in range(3):
            for i in range(3-j):
                bead((i-1+j/2)*.62,0,.42+j*.537,.31,colors[j])
    elif n == 9:
        for i in range(4):
            a = i*pi/2
            wedge = [(0,0)]+[(.75*cos(a+j*pi/32),.75*sin(a+j*pi/32)) for j in range(17)]
            part = plaque(wedge,colors[i],.38,.035)
            gap = .15 if i==0 else .03
            part.location = gap*cos(a+pi/4),0,.89+gap*sin(a+pi/4)
    elif n == 10:
        for y,r,depth,color in [(0,.81,.36,blue),(-.18,.7,.07,cream)]:
            cylinder((0,y,.92),r,depth,color).rotation_euler.x=pi/2
        for j in range(12):
            a=j*pi/6
            bead(.56*cos(a),-.225,.92+.56*sin(a),.046,ink)
        rail([(0,-.28,1.37),(0,-.28,.92),(.34,-.28,.92)],ink,.061)
        bead(0,-.31,.92,.095,coral)
    elif n == 11:
        plaque([(-.9,.11),(.9,.11),(0,1.72)],coral,.44,.095)
        plaque([(-.48,.42),(.48,.42),(0,1.28)],cream,.09).location.y=-.22
    elif n == 12:
        box((0,0,.73),(.62,.62,.62),blue,.12).rotation_euler.z=-.34
        for i in range(3):
            bead((i-1)*.34,-.7,.72,.104,cream)
    elif n == 13:
        for i in range(3):
            cylinder((0,0,.34+i*.47),.62,.46,colors[4-i])
    elif n == 14:
        cylinder((0,0,.85),.74,1.5,coral,.065)
        cylinder((0,0,.766),.52,.27,cream,.398)
        bead(0,0,1.61,.136,yellow)
    elif n == 15:
        for i in range(3):
            cylinder((0,0,.36+.49*i),.84-i*.24,.49,colors[i],.6-i*.24,4)
    elif n == 16:
        for i,h in enumerate((.55,1.07,1.58)):
            box(((i-1)*.54,0,.1+h/2),(.25,.32,h/2),colors[i])
    elif n == 17:
        plaque([(-.74,.12),(.89,.12),(-.74,1.71)],honey,.33,.07)
        for i in range(6):
            box((-.53+i*.215,-.17,.26),(.024,.023,.097 if i%2 else .065),ink)
        plaque([(-.46,.55),(.07,.55),(-.46,1.08)],cream,.06).location.y=-.17
    elif n == 18:
        cylinder((0,0,.22),.54,.23,violet)
        cylinder((0,0,.89),.109,1.25,violet)
        rail([(-.69,0,1.37),(.69,0,1.37)],honey,.075)
        bead(0,0,1.48,.178,yellow)
        for s,c in [(-1,coral),(1,blue)]:
            x=s*.69
            line([(x-.332,0,.61),(x,0,1.37),(x+.332,0,.61)],.029,ink)
            cylinder((x,0,.54),.235,.184,c,.404)
    elif n == 19:
        for i in range(4):
            tile_piece=plaque([(0,0),(-.71,-.71),(.71,-.71)],colors[i],.42)
            tile_piece.rotation_euler.y=i*pi/2
            tile_piece.location.z=.85
    else:
        cylinder((0,0,.23),.56,.23,violet)
        cylinder((0,0,.53),.19,.48,honey)
        for s in (-1,1):
            rail([(s*.48,0,1.25),(s*.85,0,1.25),(s*.72,0,.88),(s*.37,0,.78)],yellow,.084)
        cylinder((0,0,1.03),.31,.89,honey,.68)
        cylinder((0,0,1.48),.71,.14,yellow)
        star(0,-.555,1.1,.307)


def render(name,n,model):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cache.clear()
    tile(n-1)
    model(n)
    scene=bpy.context.scene
    target=Vector((0,0,.54))
    bpy.ops.object.camera_add(location=(2.15,-9,4.71))
    camera=scene.camera=bpy.context.object
    camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.type='ORTHO'
    camera.data.ortho_scale=3.14
    for position,power,tint in [((-3,-4,6),535,(1,.86,.74)),((4,-3,3),245,(.7,.82,1)),((1,4,5),625,(1,.87,.91)),((0,-4,-3),180,(.82,.78,1))]:
        bpy.ops.object.light_add(type='AREA',location=position)
        lamp=bpy.context.object
        lamp.rotation_euler=(target-lamp.location).to_track_quat('-Z','Y').to_euler()
        lamp.data.energy, lamp.data.size, lamp.data.color = power, 4, tint
    scene.world=bpy.data.worlds.new('Daylight')
    scene.world.color=(.52,.5,.7)
    scene.render.engine='CYCLES'
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.cycles.samples=12
    scene.cycles.use_denoising=True
    scene.render.film_transparent=True
    scene.render.image_settings.color_mode='RGBA'
    scene.render.resolution_x=scene.render.resolution_y=320
    scene.render.resolution_percentage=100
    data=preview/f'{name}-{n}.png'
    scene.render.filepath=str(data)
    bpy.ops.render.render(write_still=True)
    subprocess.run(['/opt/homebrew/bin/cwebp','-quiet','-q','92',str(data),'-o',
                    str(public/f'{name}-{n}.webp')],check=True)


if '--math-only' not in sys.argv:
    for number in range(1,21):
        render("level",number,level)
    for number in range(1,6):
        render("step",number,journey)
for number in range(1,21):
    render("math",number,math_marker)
