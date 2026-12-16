"""Dijalankan dengan Python internal Blender, tanpa menulis berkas sumber."""
import math
from pathlib import Path

import bpy

OUTPUT = Path(__file__).resolve().parents[1] / "exports" / "smoke" / "bintang.glb"


def material(name, color, roughness):
    mat = bpy.data.materials.new(name)
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = 0.08
    return mat


def rounded_outline():
    # Kurva kuadratik di setiap ujung dan lekuk, bidang depan menghadap -Y.
    points = []
    for i in range(10):
        angle = math.pi / 2 + i * math.pi / 5
        radius = 1.18 if i % 2 == 0 else 0.61
        points.append((radius * math.cos(angle), radius * math.sin(angle)))
    for i, point in enumerate(points):
        side = 0.23 if i % 2 == 0 else 0.17
        for step in range(9):
            t = step / 8
            a, b = side * (1 - t) ** 2, side * t ** 2
            yield tuple(a * points[i - 1][k] + (1 - a - b) * point[k]
                        + b * points[(i + 1) % 10][k] for k in range(2))


def star_mesh():
    outline = list(rounded_outline())
    count = len(outline)
    rings = [(0.28, -0.325), (0.7, -0.29), (0.88, -0.24), (0.955, -0.18),
             (1, -0.08), (1, 0.08), (0.955, 0.18), (0.88, 0.24), (0.6, 0.29)]
    vertices = [(x * scale, y, z * scale) for scale, y in rings for x, z in outline]
    faces = []
    for ring in range(len(rings) - 1):
        for j in range(count):
            a, b = ring * count + j, ring * count + (j + 1) % count
            faces.append((a, a + count, b + count, b))
    faces.extend([tuple(range(count)), tuple(reversed(range(len(vertices) - count, len(vertices))))])
    mesh = bpy.data.meshes.new("StarGeometry")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    if mesh.validate():
        raise ValueError("Topologi tidak valid")
    for mat in (material("Sunlight", (1, 0.62, 0.055), 0.32),
                material("Honey", (1, 0.31, 0.022), 0.31),
                material("Rim", (1, 0.79, 0.21), 0.27)):
        mesh.materials.append(mat)
    for face in mesh.polygons:
        band = face.index // count
        face.use_smooth = True
        face.material_index = 2 if band == 2 else 1 if 3 <= band <= 5 else 0
    return mesh


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 0, 96
    obj = bpy.data.objects.new("Bintang", star_mesh())
    scene.collection.objects.link(obj)
    for frame, height, turn, tilt in [(1, .24, -17, -9), (25, .4, 2, -5),
                                      (49, .24, 18, 4), (73, .12, 2, -4),
                                      (97, .24, -17, -9)]:
        obj.location.z = height
        obj.rotation_euler = (math.radians(-9), math.radians(tilt), math.radians(turn))
        obj.keyframe_insert(data_path="location", frame=frame - 1)
        obj.keyframe_insert(data_path="rotation_euler", frame=frame - 1)
    obj.animation_data.action.name = "Melayang"
    scene.frame_set(0)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    result = bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT), export_format="GLB", export_animations=True,
        export_animation_mode="ACTIONS", export_frame_range=True, export_yup=True,
        export_force_sampling=True, export_cameras=False, export_lights=False,
    )
    if "FINISHED" not in result:
        raise RuntimeError("Ekspor gagal")


if __name__ == "__main__":
    main()
