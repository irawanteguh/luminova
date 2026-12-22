import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { batch, group, mesh, type Triple } from '@/engine/environment/forms'
import { surface } from '@/engine/materials/library'
import type { Resources } from '@/engine/scene/resources'

// One instanced draw for the pieces of a moving part. All dimensions are local
// to the model so phone and tablet layouts share exactly the same silhouettes.
export function picnicModels(scope: Resources, low: boolean) {
  const clay = scope.keep(surface('Kain', '#ffffff'))
  const satin = scope.keep(surface('Plastik lembut', '#ffffff'))
  const bead = scope.keep(new T.SphereGeometry(1, low ? 9 : 13, low ? 6 : 9))
  const smooth = scope.keep(new T.SphereGeometry(1, low ? 15 : 23, low ? 11 : 16))
  // A single continuous cheek contour avoids a seam through the eyes.
  const skull = scope.keep(new T.SphereGeometry(1, low ? 28 : 44, low ? 18 : 28))
  const vertices = skull.attributes.position!
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i)
    vertices.setXYZ(
      i,
      vertices.getX(i) * (1.005 - 0.1 * y),
      0.862 * y + 0.021,
      vertices.getZ(i) * 0.763,
    )
  }
  skull.computeVertexNormals()
  const paints = new Map<string, T.Material>()
  function paint(color: string) {
    if (!paints.has(color)) paints.set(color, scope.keep(surface('Kain', color)))
    return paints.get(color)!
  }
  function dots(parent: T.Object3D, capacity: number, big = false, glossy = false) {
    return batch(parent, big ? smooth : bead, glossy ? satin : clay, capacity, false)
  }
  // Collapse the rigid, solid-colour pieces of a prop into one draw. Instanced
  // details, textured parts and independently animated groups remain separate.
  const colored = scope.keep(surface('Kain', '#ffffff'))
  colored.vertexColors = true
  function combine(parent: T.Group) {
    const parts = parent.children.filter(
      (node): node is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> =>
        node instanceof T.Mesh &&
        !(node instanceof T.InstancedMesh) &&
        node.material instanceof T.MeshStandardMaterial &&
        !node.material.map,
    )
    if (parts.length < 2) return
    const geometries = parts.map((part) => {
      part.updateMatrix()
      const geo = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone()
      geo.applyMatrix4(part.matrix)
      const count = geo.attributes.position!.count,
        colors = new Float32Array(count * 3)
      for (let i = 0; i < count; i++) part.material.color.toArray(colors, 3 * i)
      geo.setAttribute('color', new T.BufferAttribute(colors, 3))
      scope.keep(part.geometry)
      part.removeFromParent()
      return geo
    })
    const geo = mergeGeometries(geometries)
    for (const piece of geometries) piece.dispose()
    mesh(parent, geo, colored, [0, 0, 0], undefined, false)
  }
  function curve(parent: T.Object3D, points: Triple[], radius: number, color: string) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    return mesh(
      parent,
      new T.TubeGeometry(path, low ? 9 : 13, radius, low ? 5 : 7),
      paint(color),
      [0, 0, 0],
      undefined,
      false,
    )
  }
  function turned(
    parent: T.Object3D,
    profile: number[][],
    color: string,
    at: Triple = [0, 0, 0],
  ) {
    const line = profile.map(([r, y]) => new T.Vector2(r, y))
    return mesh(
      parent,
      new T.LatheGeometry(line, low ? 24 : 40),
      paint(color),
      at,
      undefined,
      false,
    )
  }
  function dish(parent: T.Object3D, bowl: boolean, color: string) {
    const base = group(parent)
    base.rotation.x = bowl ? 0.34 : 0.48
    const rim = bowl ? 0.34 : 0.135
    turned(
      base,
      bowl
        ? [
            [0, -0.44],
            [0.38, -0.44],
            [0.5, -0.41],
            [0.64, -0.35],
            [0.78, -0.24],
            [0.9, -0.1],
            [0.96, 0.04],
            [1, 0.23],
            [1, 0.31],
            [0.98, 0.35],
            [0.93, 0.35],
            [0.9, 0.31],
            [0.89, 0.18],
            [0.81, -0.01],
            [0.67, -0.15],
            [0.52, -0.24],
            [0.32, -0.29],
            [0, -0.29],
          ]
        : [
            [0, -0.1],
            [0.7, -0.1],
            [0.86, -0.06],
            [0.97, 0.01],
            [1, 0.065],
            [0.995, 0.11],
            [0.97, 0.14],
            [0.93, 0.14],
            [0.78, 0.055],
            [0.66, 0.035],
            [0, 0.035],
          ],
      color,
    )
    const line = (radius: number, thickness: number, y: number, tone: string) => {
      mesh(
        base,
        new T.TorusGeometry(radius, thickness, low ? 4 : 6, low ? 24 : 40),
        paint(tone),
        [0, y, 0],
        undefined,
        false,
      ).rotation.x = Math.PI / 2
    }
    line(0.956, bowl ? 0.036 : 0.022, rim + 0.022, bowl ? '#ffcd86' : '#fff4ca')
    if (bowl) {
      line(0.945, 0.016, -0.002, '#b96639')
      line(0.922, 0.012, -0.065, '#ffd08e')
      turned(
        base,
        [
          [0, -0.29],
          [0.5, -0.21],
          [0.79, -0.035],
          [0.876, 0.13],
          [0.905, 0.3],
        ].reverse(),
        '#a4522a',
      )
    }
    combine(base)
    return base
  }

  function animal(parent: T.Object3D, id: string) {
    const rabbit = id === 'rabbit',
      cat = id === 'cat',
      dog = id === 'dog',
      monkey = id === 'monkey',
      squirrel = id === 'squirrel'
    const [fur, dark, bib] = (
      {
        rabbit: ['#fff0d8', '#d7a07e', '#ffb42e'],
        cat: ['#fac18b', '#b66a45', '#33b9e1'],
        dog: ['#e4934f', '#a35532', '#ffcc43'],
        monkey: ['#ad6238', '#77381e', '#6ecda3'],
        squirrel: ['#ec873f', '#a54826', '#e86771'],
      } as Record<string, [string, string, string]>
    )[id]!
    const body = group(parent),
      head = group(body, [0, 1.19, 0])
    const main = dots(body, 12, true),
      paws = dots(body, 20),
      face = dots(head, 32, true),
      detail = dots(head, 40)
    const eyes = group(head, [0, 0.014, monkey ? 0.746 : 0.67]),
      iris = dots(eyes, 16, low, true)
    const smile = group(head, [0, 0.015, monkey ? 0.795 : 0.72])
    const cream = '#fff5dc',
      ink = '#442330'
    if (squirrel) {
      main([0.88, 0.56, -0.42], [0.43, 0.7, 0.34], dark, [0, 0, -0.55])
      main([1.13, 1.01, -0.45], [0.45, 0.42, 0.36], fur)
      main([1.18, 1.03, -0.11], [0.26, 0.24, 0.09], '#ffc490')
    }
    main([0, 0.28, -0.18], [0.73, 0.77, 0.54], fur)
    main([0, 0.21, 0.11], [0.56, 0.58, 0.37], cream)
    main([0, 0.4, 0.275], [0.65, 0.28, 0.37], bib)
    main([0, 0.31, 0.42], [0.4, 0.29, 0.25], bib)
    // Little flower clasp on the neckerchief.
    for (let i = 0; i < 5; i++)
      paws(
        [Math.sin(1.257 * i) * 0.068, 0.22 + Math.cos(1.257 * i) * 0.068, 0.67],
        [0.048, 0.055, 0.04],
        cream,
      )
    paws([0, 0.22, 0.71], [0.052, 0.052, 0.03], '#ff932d')
    mesh(head, skull, paint(fur), [0, 0, 0], undefined, false)
    if (dog) face([0, 0.23, 0.53], [0.25, 0.61, 0.23], cream)
    if (monkey) face([0, -0.273, 0.428], [0.856, 0.47, 0.293], '#ffc792')
    const ears = group(head)
    const ear = dots(ears, 8, true)
    for (const s of [-1, 1]) {
      const turn: Triple = [0, 0, -s * 0.31]
      if (rabbit) {
        ear([s * 0.55, 1.045, -0.11], [0.275, 0.817, 0.215], fur, turn)
        ear([s * 0.56, 1.09, 0.003], [0.172, 0.627, 0.139], '#ff9f9b', turn)
      } else if (dog) {
        ear([s * 0.965, 0.02, -0.08], [0.34, 0.675, 0.3], dark, [0, 0, s * 0.245])
        ear([s * 0.99, 0.03, 0.04], [0.286, 0.62, 0.225], '#bc6a3d', [0, 0, s * 0.245])
      } else if (monkey) {
        ear([s * 0.967, 0.04, -0.14], [0.365, 0.377, 0.2], fur)
        ear([s * 0.99, 0.045, -0.017], [0.262, 0.27, 0.126], '#fbad7e')
        face([s * 0.325, 0.105, 0.464], [0.472, 0.475, 0.29], '#ffc792')
      } else {
        const tip = group(ears, [s * 0.636, 0.55, -0.19])
        tip.rotation.z = -s * 0.45
        const shape = [
          [0, -0.35],
          [0.419, -0.3],
          [0.425, -0.07],
          [0.36, 0.145],
          [0.208, 0.427],
          [0.099, 0.57],
          [0.053, 0.602],
          [0, 0.61],
        ]
        const shell = turned(tip, shape, fur)
        shell.scale.z = 0.65
        const inner = mesh(
          tip,
          shell.geometry,
          paint('#f68e85'),
          [0, 0.035, 0.099],
          [0.665, 0.725, 0.57],
          false,
        )
        inner.rotation.x = 0.11
        combine(tip)
      }
      // Chubby paws, cheek tufts and cheek colour.
      main([s * 0.694, 0.11, 0.41], [0.232, 0.355, 0.27], fur, [0.18, 0, s * 0.13])
      main([s * 0.728, 0.018, 0.63], [0.239, 0.195, 0.226], fur)
      for (let k = -1; k < 2; k++)
        paws([s * 0.728 + k * 0.106, -0.041, 0.784], [0.095, 0.114, 0.096], fur)
      detail([s * 0.667, -0.253, monkey ? 0.649 : 0.588], [0.157, 0.073, 0.032], '#f79685', [
        0,
        s * 0.55,
        s * 0.11,
      ])
      const x = s * 0.398
      iris([x, 0.015, 0], [0.226, 0.266, 0.127], ink)
      iris([x, 0.002, 0.018], [0.218, 0.253, 0.132], '#fff8ee')
      iris([x, -0.012, 0.066], [0.177, 0.22, 0.118], cat ? '#208392' : '#834326')
      iris([x, 0.015, 0.103], [0.151, 0.181, 0.102], '#281b29')
      iris([x - 0.054, 0.099, 0.197], [0.052, 0.055, 0.023], '#ffffff')
      iris([x + 0.073, -0.055, 0.192], [0.022, 0.023, 0.013], '#fffdeb')
      curve(
        smile,
        [
          [x - 0.15, -0.035, 0.052],
          [x, 0.066, 0.087],
          [x + 0.15, -0.035, 0.052],
        ],
        0.034,
        ink,
      )
      detail([s * 0.437, 0.354, monkey ? 0.738 : 0.621], [0.122, 0.039, 0.043], dark, [
        0,
        s * 0.31,
        -s * 0.26,
      ])
      if (cat) {
        for (const i of [0, 1])
          curve(
            head,
            [
              [s * 0.538, -0.291 - i * 0.079, 0.64],
              [s * 0.86, -0.298 - i * 0.134, 0.57],
              [s * 1.145, -0.24 - i * 0.23, 0.48],
            ],
            0.012,
            '#96563f',
          )
        detail([s * 0.246, 0.62, 0.461], [0.058, 0.174, 0.047], dark, [-0.83, 0, -s * 0.21])
      }
    }
    if (cat || squirrel) detail([0, 0.671, 0.478], [0.082, 0.187, 0.044], dark, [-0.92, 0, 0])
    // Small swept forelock, open mouth and tongue nestled behind the muzzle.
    for (let i = 0; i < 3; i++)
      detail([-0.13 + 0.125 * i, 0.837, 0.141], [0.091, 0.164 - 0.016 * i, 0.107], fur, [
        -0.26,
        0,
        0.74 - i * 0.71,
      ])
    face([0, -0.395, 0.725], [0.22, 0.175, 0.058], ink)
    face([0, -0.473, 0.762], [0.128, 0.075, 0.033], '#f6717b')
    if (rabbit || squirrel)
      mesh(
        head,
        new RoundedBoxGeometry(0.129, 0.136, 0.079, 2, 0.032),
        paint('#fffdf4'),
        [0, -0.389, 0.786],
        undefined,
        false,
      )
    for (const s of [-1, 1]) face([s * 0.169, -0.258, 0.69], [0.242, 0.158, 0.142], cream)
    face(
      [0, -0.162, 0.841],
      [dog ? 0.153 : 0.11, dog ? 0.105 : 0.075, 0.079],
      dog || monkey ? '#432533' : '#dc686b',
    )
    detail([-0.025, -0.139, 0.917], [0.035, 0.014, 0.009], '#ffcec1')
    const height = rabbit ? 3.04 : cat || squirrel ? 2.34 : 2.19
    const width = squirrel ? 3.12 : monkey ? 2.69 : dog ? 2.77 : 2.14
    combine(head)
    combine(smile)
    let servedAt: number | null = null
    return {
      body,
      height,
      width,
      pose(t: number, happy: boolean, look: number) {
        const blink = Math.abs(((t + 1.35) % 4.7) - 2.35)
        eyes.scale.y = Math.max(0.056, Math.min(1, blink * 10))
        if (!happy) servedAt = null
        else servedAt ??= t
        const cheer =
          servedAt === null ? 0 : Math.sin(Math.PI * Math.min(1, (t - servedAt) / 0.46))
        eyes.visible = !happy
        smile.visible = happy
        head.rotation.x = cheer * 0.135
        head.rotation.y = look * 0.14
        head.rotation.z = 0.027 * Math.sin(t * 1.9) + (happy ? -0.087 : 0)
        head.position.y = 1.19 + 0.021 * Math.sin(t * 2.35) + (happy ? 0.048 : 0) + cheer * 0.075
        ears.rotation.z = 0.023 * Math.sin(2.5 * t)
      },
    }
  }

  function food(parent: T.Object3D, id: string) {
    const item = group(parent)
    const bits = dots(item, 30, false, true)
    const brown = '#75412b'
    if (id === 'carrot') {
      item.rotation.z = -0.99
      turned(
        item,
        [
          [0, -0.91],
          [0.05, -0.89],
          [0.11, -0.77],
          [0.234, -0.31],
          [0.296, 0.09],
          [0.294, 0.252],
          [0.25, 0.343],
          [0.13, 0.394],
          [0, 0.392],
        ],
        '#ff7c18',
      )
      for (let j = -1; j <= 1; j++) {
        bits(
          [j * 0.15, 0.573 - Math.abs(j) * 0.036, 0],
          [0.103, 0.293, 0.089],
          j === 0 ? '#83c839' : '#55ad33',
          [0, 0, -j * 0.56],
        )
        bits([j * 0.15, 0.683 - Math.abs(j) * 0.04, 0.017], [0.115, 0.139, 0.083], '#77c437')
      }
      for (const [y, x, r] of [
        [-0.55, -0.06, 0.16],
        [-0.3, 0.08, 0.22],
        [-0.02, -0.121, 0.254],
        [0.178, 0.09, 0.282],
      ] as const)
        bits([x, y, r], [0.096, 0.015, 0.016], '#ce541a', [0, x * 1.67, 0])
    } else if (id === 'banana') {
      const path = new T.CatmullRomCurve3(
        [
          [-0.82, 0.063, 0],
          [-0.55, -0.18, 0],
          [-0.127, -0.247, 0],
          [0.322, -0.163, 0],
          [0.628, 0.113, 0],
          [0.714, 0.486, 0],
        ].map(([x, y, z]) => new T.Vector3(x, y, z)),
      )
      const geometry = new T.TubeGeometry(path, 36, 1, 16)
      const pos = geometry.attributes.position!
      for (let i = 0; i < pos.count; i++) {
        const t = Math.floor(i / 17) / 36,
          v = path.getPointAt(t)
        const radius = 0.067 + 0.158 * Math.sin(Math.PI * t) ** 0.65
        v.lerp(new T.Vector3().fromBufferAttribute(pos, i), radius)
        pos.setXYZ(i, v.x, v.y, v.z)
      }
      geometry.computeVertexNormals()
      mesh(item, geometry, paint('#ffd127'), [0, 0, 0], undefined, false)
      bits([0.714, 0.497, 0], [0.084, 0.065, 0.08], brown)
      bits([-0.818, 0.061, 0], [0.061, 0.093, 0.082], brown, [0, 0, -0.56])
      curve(
        item,
        [
          [-0.668, -0.031, 0.139],
          [-0.25, -0.172, 0.214],
          [0.187, -0.146, 0.226],
          [0.514, 0.043, 0.178],
        ],
        0.018,
        '#ffef78',
      )
    } else if (id === 'biscuit') {
      item.rotation.z = 0.275
      mesh(
        item,
        new RoundedBoxGeometry(1.292, 0.37, 0.307, 4, 0.129),
        paint('#f7bf72'),
        [0, 0, 0],
        undefined,
        false,
      )
      for (const s of [-1, 1])
        for (const h of [-1, 1]) bits([s * 0.602, h * 0.143, 0], [0.222, 0.216, 0.192], '#f7bf72')
      for (let i = -1; i <= 1; i++) bits([i * 0.197, 0, 0.154], [0.029, 0.029, 0.012], '#c5874b')
    } else if (id === 'fish') {
      bits([-0.144, 0, 0], [0.64, 0.355, 0.253], '#50b9df')
      for (const s of [-1, 1]) {
        bits([0.579, s * 0.113, -0.025], [0.25, 0.126, 0.091], '#3089c4', [0, 0, s * 0.67])
        bits([-0.037, s * 0.301, -0.06], [0.206, 0.131, 0.093], '#339bd0', [0, 0, -s * 0.41])
      }
      bits([-0.49, 0.041, 0.212], [0.104, 0.11, 0.042], '#fffdf1')
      bits([-0.516, 0.053, 0.243], [0.072, 0.076, 0.027], '#233853')
      bits([-0.53, 0.087, 0.266], [0.022, 0.025, 0.009], '#ffffff')
      bits([-0.043, -0.081, 0.24], [0.181, 0.089, 0.049], '#2787bc', [0, 0, -0.29])
      curve(
        item,
        [
          [-0.328, 0.231, 0.16],
          [-0.261, 0, 0.259],
          [-0.303, -0.231, 0.166],
        ],
        0.02,
        '#2575aa',
      )
    } else if (id === 'cheese') {
      const shape = new T.Shape()
      shape.moveTo(-0.677, -0.278)
      shape.lineTo(0.631, -0.278)
      shape.lineTo(0.631, 0.281)
      shape.lineTo(-0.677, -0.174)
      shape.closePath()
      const block = mesh(
        item,
        new T.ExtrudeGeometry(shape, {
          depth: 0.525,
          bevelSize: 0.046,
          bevelThickness: 0.052,
          bevelSegments: 4,
        }),
        paint('#ffbf25'),
        [0, 0.084, -0.236],
        undefined,
        false,
      )
      block.rotation.set(0.41, -0.21, 0.067)
      const holes = dots(block, 8)
      for (const [x, y, r] of [
        [-0.39, -0.16, 0.071],
        [-0.067, -0.056, 0.055],
        [0.265, -0.129, 0.1],
        [0.43, 0.106, 0.064],
      ] as const)
        holes([x, y, 0.574], [r, r, 0.015], '#d88a14')
    } else if (id === 'nut' || id === 'seed') {
      for (const s of [-1, 1]) {
        const n = group(item, [s * 0.286, s * 0.059, 0])
        n.rotation.z = -s * 0.413
        const pair = dots(n, 4, true)
        pair([0, 0, 0], [0.263, 0.389, 0.242], id === 'nut' ? '#c37a37' : '#dab98b')
        if (id === 'nut') {
          pair([0, 0.214, 0], [0.3, 0.178, 0.27], '#8d4a23')
          pair([0, 0.38, 0], [0.047, 0.108, 0.051], brown)
        }
        pair([-0.054, -0.108, 0.218], [0.03, 0.126, 0.018], '#ffcc83', [0.3, 0, 0.147])
      }
    } else if (id === 'leaf') {
      item.rotation.z = 0.523
      bits([0, 0, 0], [0.76, 0.342, 0.135], '#63bb3d')
      curve(
        item,
        [
          [-0.89, 0, 0.069],
          [0, 0.012, 0.141],
          [0.571, 0, 0.097],
        ],
        0.028,
        '#b4df62',
      )
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          bits([0.223 * i, 0.123 * j, 0.115], [0.158, 0.016, 0.02], '#b4df62', [0, 0, j * 0.64])
    } else if (id === 'stone') {
      bits([-0.142, 0.016, 0], [0.493, 0.35, 0.38], '#9c9495')
      bits([0.348, -0.136, 0.163], [0.328, 0.207, 0.23], '#c0b3a9')
    } else {
      const root = id === 'radish'
      const fruit = id === 'apple'
      const tone = fruit ? '#ed4949' : root ? '#f96888' : '#c4d935'
      if (fruit)
        for (const s of [-1, 1])
          bits([s * 0.153, -0.046, 0], [0.355, 0.46, 0.44], tone, [0, 0, -s * 0.16])
      else {
        bits([0, -0.075, 0], [0.457, 0.425, 0.415], tone)
        if (!root) bits([0, 0.17, 0], [0.296, 0.355, 0.305], tone)
        else
          curve(
            item,
            [
              [0, -0.33, 0],
              [0.048, -0.49, 0.072],
              [0.15, -0.563, 0.083],
            ],
            0.044,
            '#fff0d2',
          )
      }
      bits([0, 0.431, 0], [0.039, 0.16, 0.039], brown, [0, 0, -0.2])
      bits([0.157, 0.47, 0], [0.182, 0.082, 0.069], '#4f9c31', [0, 0, 0.44])
    }
    return item
  }
  return { dots, curve, paint, dish, animal, food, combine }
}
