from pathlib import Path
import bpy
from mathutils import Vector

PREVIEWS = Path(__file__).resolve().parents[2]/'previews/lumi'


def render(name, width, height, span, target=(0,0,1.08), eye=(0,-8,1.5), samples=6):
    scene = bpy.context.scene
    bpy.ops.object.camera_add(location=eye)
    camera = scene.camera = bpy.context.object
    camera.rotation_euler = (Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.type, camera.data.ortho_scale = 'ORTHO', span
    for pos, watts, size, color in [((-3,-4,5),550,4,(1,.88,.77)),((4,-2,3),330,4,(.74,.85,1)),
                                    ((1,2,4),590,3,(1,.89,1))]:
        bpy.ops.object.light_add(type='AREA',location=pos)
        light=bpy.context.object
        light.rotation_euler=(Vector(target)-light.location).to_track_quat('-Z','Y').to_euler()
        light.data.energy,light.data.shape,light.data.size,light.data.color=watts,'DISK',size,color
    bpy.ops.mesh.primitive_plane_add(size=200)
    floor=bpy.context.object
    floor.hide_render=width==192
    scene.render.film_transparent=floor.hide_render
    scene.render.image_settings.color_mode="RGBA"
    m=bpy.data.materials.new('Lavande')
    m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.57,.52,.85,1)
    floor.data.materials.append(m)
    scene.world=bpy.data.worlds.new('Softbox')
    scene.world.color=(.55,.57,.82)
    scene.view_settings.view_transform='AgX'
    scene.render.engine='CYCLES'
    scene.cycles.samples=samples
    scene.cycles.use_denoising=True
    scene.render.resolution_x,scene.render.resolution_y=width,height
    scene.render.resolution_percentage=100
    scene.render.filepath=str(PREVIEWS/(name+'.png'))
    bpy.ops.render.render(write_still=True)
