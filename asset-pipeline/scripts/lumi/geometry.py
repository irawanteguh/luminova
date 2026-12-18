"""Permukaan parametrik Lumi. Desain Y-up, +Z depan, skala meter."""
import math
from collections import defaultdict

import bpy
from mathutils import Vector

TAU = math.tau
V = Vector
PALETTE = {
    'Skin': ('edaa7b', .76), 'Ear': ('d97660', .74), 'Freckle': ('a95842', .91),
    'Lash': ('301b32', .62), 'Iris': ('24777c', .38), 'Pupil': ('191332', .36),
    'Light': ('ffffff', .39), 'Mouth': ('6a2537', .67), 'Lip': ('bc513f', .74),
    'Tongue': ('fc8590', .69), 'Hair': ('592637', .54), 'HairLight': ('8c4245', .55),
    'Fabric': ('7050d5', .78), 'Lining': ('46298d', .84), 'Pants': ('263466', .82),
    'Cream': ('fff2d3', .71), 'Gold': ('ffb625', .37), 'Mint': ('26ccac', .64),
    'Sole': ('fff7e6', .77), 'Shoe': ('ff6849', .66), 'Strap': ('703b44', .7),
    'Metal': ('3d3561', .33), 'Glass': ('53e1ed', .26), 'Berry': ('ff7088', .65)
}


def blender(p):
    return (p[0], -p[2], p[1])


def linear(hex_value):
    return tuple(((int(hex_value[i:i+2], 16) / 255 + .055) / 1.055)**2.4 for i in (0, 2, 4))


def material(name):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    value, roughness = PALETTE[name]
    m = bpy.data.materials.new(name)
    node = m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*linear(value), 1)
    node.inputs['Roughness'].default_value = roughness
    node.inputs['Metallic'].default_value = .24 if name in ('Gold', 'Metal') else 0
    if name == 'Light':
        node.inputs['Emission Color'].default_value = (1, 1, 1, 1)
        node.inputs['Emission Strength'].default_value = .26
    return m


def blend(a, b, f):
    f = min(1., max(0., f))
    return {k: v for k, v in ((a, 1-f), (b, f)) if v > 1e-6}


def spline(values, t):
    p = min(.999999, max(0, t)) * (len(values)-1)
    i = int(p)
    u = p-i
    a, b, c, d = (V(values[min(len(values)-1, max(0, k))]) for k in (i-1, i, i+1, i+2))
    return b + .5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a)))


class Bank:
    def __init__(self, name, lod=2):
        self.name, self.lod = name, lod
        self.parts = defaultdict(list)

    def detail(self, n):
        return max(5, round(n * (.45, .74, 1)[self.lod]))

    def grid(self, mat, bone, cols, rows, point, *, wrap=True, caps=False, keys=None, label=''):
        """Merge by deform group and material. Avoid normal splits at UV seams."""
        vertices, faces, uv, weights = [], [], [], []
        stride = cols if wrap else cols+1
        for j in range(rows+1):
            for i in range(stride):
                u, v = i/cols, j/rows
                xyz = point(u, v)
                vertices.append(V(xyz))
                uv.append((u, v))
                weights.append(bone(xyz, v) if callable(bone) else {bone: 1})
                if j and (wrap or i < cols):
                    a = (j-1)*stride+i
                    b = (j-1)*stride+(i+1) % stride
                    faces.append((a, b, b+stride, a+stride))
        if caps:
            faces.extend([tuple(reversed(range(cols))), tuple(range(rows*cols, (rows+1)*cols))])
        self.parts[mat, label].append((vertices, faces, uv, weights, keys or {}))

    def loft(self, mat, bone, rings, n=20, **kw):
        def point(u, v):
            y, x, z, w, d = rings[round(v*(len(rings)-1))]
            return x+w*math.sin(u*TAU), y, z+d*math.cos(u*TAU)
        self.grid(mat, bone, self.detail(n), len(rings)-1, point, caps=True, **kw)

    def puff(self, mat, bone, centre, radii, n=14, **kw):
        x, y, z = centre
        w, h, d = radii
        def point(u, v):
            phi = (v-.5)*3.03
            return (x+w*math.cos(phi)*math.sin(u*TAU), y+h*math.sin(phi),
                    z+d*math.cos(phi)*math.cos(u*TAU))
        self.grid(mat, bone, self.detail(n), max(4, self.detail(n)//2), point, caps=True, **kw)

    def sweep(self, mat, bone, path, radii, n=10, steps=12, squish=1., axis=(0, 0, 1), **kw):
        rows = self.detail(steps)
        rings = []
        for i in range(rows+1):
            t = i/rows
            p = spline(path, t)
            tangent = (spline(path, t+.001)-spline(path, t-.001)).normalized()
            side = tangent.cross(V(axis)).normalized()
            if side.length < .5:
                side = tangent.cross(V((0, 1, 0))).normalized()
            radius = max(.0006, spline([(r, 0, 0) for r in radii], t).x)
            rings.append((p, side*radius, side.cross(tangent)*radius*squish))
        def point(u, v):
            p, a, b = rings[round(v*rows)]
            return p+a*math.sin(u*TAU)+b*math.cos(u*TAU)
        self.grid(mat, bone, self.detail(n), rows, point, caps=True, **kw)

    def build(self, rig=None):
        objects = []
        for (mat, label), chunks in self.parts.items():
            name = self.name+'_'+mat+label
            points, faces, uv, groups = [], [], [], defaultdict(list)
            for vertices, polygons, coords, weights, _ in chunks:
                offset = len(points)
                faces.extend(tuple(i+offset for i in f) for f in polygons)
                points.extend(blender(p) for p in vertices)
                uv.extend(coords)
                for i, row in enumerate(weights):
                    if not 0 < len(row) <= 4 or abs(sum(row.values())-1) > .0001:
                        raise ValueError('Bobot '+name)
                    for joint, weight in row.items():
                        groups[joint, weight].append(offset+i)
            mesh = bpy.data.meshes.new(name)
            mesh.from_pydata(points, [], faces)
            mesh.update()
            if mesh.validate() or any(f.area <= 1e-13 for f in mesh.polygons):
                raise ValueError('Geometri '+name)
            tex = mesh.uv_layers.new(name='UVMap')
            for face in mesh.polygons:
                face.use_smooth = True
                seam = max(uv[i][0] for i in face.vertices)-min(uv[i][0] for i in face.vertices) > .6
                for k in face.loop_indices:
                    u, v = uv[mesh.loops[k].vertex_index]
                    tex.data[k].uv = (1 if seam and u == 0 else u, v)
            mesh.materials.append(material(mat))
            obj = bpy.data.objects.new(name, mesh)
            bpy.context.scene.collection.objects.link(obj)
            if rig:
                for (joint, weight), ids in groups.items():
                    if joint not in rig.data.bones:
                        raise ValueError(joint)
                    vg = obj.vertex_groups.get(joint) or obj.vertex_groups.new(name=joint)
                    vg.add(ids, weight, 'REPLACE')
                obj.parent = rig
                obj.modifiers.new('Skin', 'ARMATURE').object = rig
            names = sorted({k for *_, keys in chunks for k in keys})
            if names:
                obj.shape_key_add(name='Basis')
                for key in names:
                    block = obj.shape_key_add(name=key, from_mix=False)
                    block.value = 0
                    offset = 0
                    for vertices, _, coords, _, keys in chunks:
                        if key in keys:
                            for i, p in enumerate(vertices):
                                block.data[offset+i].co = blender(keys[key](p, *coords[i]))
                        offset += len(vertices)
            objects.append(obj)
        return objects
