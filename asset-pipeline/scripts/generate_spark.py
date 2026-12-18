"""Kit orisinal. Satuan meter, Z atas di Blender, Y atas pada GLB."""
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from generate_smoke import material, star_mesh

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
scene.frame_start, scene.frame_end = 0, 96
palette = {key: material(key, rgb, .43) for key, rgb in {
    'Mint': (.06, .69, .41), 'Lime': (.47, .8, .15), 'Honeywood': (.58, .23, .09),
    'Violet': (.29, .17, .61), 'Stone': (.37, .31, .46), 'Sky': (.06, .73, 1.),
    'Cream': (1., .9, .72), 'Coral': (1., .31, .33), 'Sun': (1., .59, .05)
}.items()}
items = []


def part(kind, xyz, size, paint):
    if kind == 'box':
        bpy.ops.mesh.primitive_cube_add(size=2, location=xyz)
    elif kind == 'rock':
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, location=xyz)
    elif kind == 'ring':
        bpy.ops.mesh.primitive_torus_add(major_radius=.84, minor_radius=.15, major_segments=48,
                                        minor_segments=10, location=xyz, rotation=(math.pi/2, 0, 0))
    elif kind == 'gem':
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=.7, radius2=1., depth=1.4, location=xyz)
    elif kind == 'tip':
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=1., radius2=0., depth=.6, location=xyz)
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, location=xyz)
    obj = bpy.context.object
    obj.scale = size
    obj.data.materials.append(palette[paint])
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if kind == 'box':
        bevel = obj.modifiers.new('Soft', 'BEVEL')
        bevel.width, bevel.segments = .035, 2
        bpy.ops.object.modifier_apply(modifier=bevel.name)
    if kind in ('orb', 'ring', 'rock'):
        for face in obj.data.polygons:
            face.use_smooth = True
    return obj


def assemble(name, *parts):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1:
        bpy.ops.object.join()
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name + 'Mesh'
    if obj.data.validate() or max(obj.dimensions) > 3 or min(obj.dimensions) < .1:
        raise ValueError(name)
    if obj.location.length > .0001 or any(abs(x - 1) > .0001 for x in obj.scale):
        raise ValueError('Transform ' + name)
    items.append(obj)
    return obj


assemble('Island', part('rock', (0, 0, -.25), (1., .95, .64), 'Stone'),
         part('orb', (0, 0, .15), (1.04, 1., .38), 'Lime'))
assemble('Tree', part('box', (0, 0, -.45), (.12, .13, .49), 'Honeywood'),
         part('orb', (0, 0, .41), (.59, .61, .76), 'Mint'),
         part('orb', (-.4, 0, .15), (.42, .46, .51), 'Lime'))
assemble('Rock', part('rock', (0, 0, 0), (.83, .68, .66), 'Stone'))
assemble('Crystal', part('gem', (0, 0, -.3), (.47, .47, 1), 'Violet'),
         part('tip', (0, 0, .7), (.47, .47, 1), 'Sky'))
star = bpy.data.objects.new('Star', star_mesh())
scene.collection.objects.link(star)
assemble('Star', star)
assemble('Portal', part('ring', (0, 0, 0), (1, 1, 1), 'Cream'),
         part('orb', (0, 0, .87), (.19, .18, .19), 'Sun'))
assemble('Bridge', *(part('box', (i*.24, 0, .14-i*i*.012), (.113, .5, .09),
                          'Honeywood' if i % 2 else 'Sun') for i in range(-4, 5)))
assemble('Cloud', *(part('orb', (x, 0, z), (r, r, r*.85), 'Cream')
                    for x, z, r in [(-.57, 0, .44), (0, .17, .65), (.6, 0, .51)]))
proxy = assemble('Proxy', part('orb', (0, 0, 0), (.75, .6, .72), 'Violet'),
                 part('orb', (0, -.51, 0), (.56, .18, .35), 'Cream'),
                 *(part('orb', (x, -.685, .04), (.063, .034, .099), 'Violet') for x in [-.2, .2]),
                 part('orb', (0, 0, .78), (.16, .14, .18), 'Sun'))
assemble('Prop', part('box', (0, 0, -.25), (.07, .08, .68), 'Honeywood'),
         part('box', (0, 0, .4), (.62, .13, .35), 'Coral'),
         part('orb', (0, -.14, .4), (.18, .06, .18), 'Sun'))
for frame, height, turn in [(0, 0, 0), (24, .15, .28), (48, 0, 0), (72, .08, -.28), (96, 0, 0)]:
    proxy.location.z, proxy.rotation_euler.z = height, turn
    for key in ('location', 'rotation_euler'):
        proxy.keyframe_insert(data_path=key, frame=frame)
proxy.animation_data.action.name = 'Melayang'
scene.frame_set(0)
out = ROOT / 'exports/spark/kit-v1.glb'
out.parent.mkdir(exist_ok=True, parents=True)
result = bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True,
    export_animations=True, export_animation_mode='ACTIONS', export_frame_range=True,
    export_force_sampling=True, export_cameras=False, export_lights=False)
if 'FINISHED' not in result:
    raise RuntimeError('Ekspor gagal')

# Contact sheet terpisah, setelah ekspor supaya kamera, lampu dan offset tidak masuk GLB.
proxy.animation_data_clear()
for i, obj in enumerate(items):
    obj.location = ((i % 5 - 2)*2.55, 0, 1.38 if i < 5 else -1.38)
bpy.ops.object.camera_add(location=(2, -20, 5))
camera = scene.camera = bpy.context.object
camera.rotation_euler = (-camera.location).to_track_quat('-Z', 'Y').to_euler()
camera.data.type, camera.data.ortho_scale = 'ORTHO', 13
bpy.ops.object.light_add(type='AREA', location=(-4, -6, 8))
lamp = bpy.context.object
lamp.rotation_euler = (-lamp.location).to_track_quat('-Z', 'Y').to_euler()
lamp.data.energy, lamp.data.size = 1200, 6
scene.world = bpy.data.worlds.new('Daylight')
scene.world.color = (.55, .55, .76)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 4
scene.cycles.use_denoising = False
scene.render.resolution_x, scene.render.resolution_y = 800, 370
scene.render.resolution_percentage = 100
scene.render.filepath = str(ROOT / 'previews/kit-v1.png')
bpy.ops.render.render(write_still=True)
