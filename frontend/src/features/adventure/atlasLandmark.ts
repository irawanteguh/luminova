import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { batch, contacts, group, mesh, type Triple } from '@/engine/environment/forms'
import type { gardenPalette } from '@/engine/environment/garden'
import { Resources } from '@/engine/scene/resources'

const cream = '#fff2d2',
  gold = '#ffb120',
  coral = '#ff496e',
  orange = '#ff7641',
  violet = '#8150d9',
  ink = '#302863',
  blue = '#2389ed',
  aqua = '#4ee7ff',
  mint = '#18bf8f',
  lime = '#89db47',
  wood = '#ad5832',
  snow = '#f7fcff'
const tau = 2 * Math.PI
const gardens: Record<string, readonly [string, string, string]> = {
  preschool: ['#abe975', '#59ccaa', '#ff96b2'],
  animals: ['#a5dd55', '#23aa84', '#ffb54f'],
  'color-kingdom': ['#abe258', '#28cfa1', '#ff829c'],
  'number-island': ['#f2cb83', '#1bbda2', '#6bdbbe'],
  'alphabet-forest': ['#8cde64', '#64cd60', '#17b688'],
  'math-mountain': ['#cdf0ff', '#309fba', '#77bde3'],
  'coding-city': ['#a6a5ee', '#4b94ed', '#be81ff'],
  'logic-land': ['#f3cb68', '#4dcba7', '#ff845a'],
}

// One small set of instanced solids per destination. All dimensions are in garden units.
export function atlasLandmark(world: string, low: boolean) {
  const scope = new Resources()
  const root = scope.root
  const clay = new T.MeshStandardMaterial({ roughness: 0.57 })
  const ball = batch(root, new T.SphereGeometry(1, low ? 12 : 20, low ? 8 : 12), clay, 144)
  const block = batch(root, new RoundedBoxGeometry(1, 1, 1, low ? 1 : 2, 0.14), clay, 170)
  const post = batch(root, new T.CylinderGeometry(1, 1, 1, low ? 16 : 28), clay, 64)
  const roof = batch(root, new T.CylinderGeometry(0.06, 1, 1, 20), clay, 26)
  const ring = batch(root, new T.TorusGeometry(1, 0.13, 8, 36), clay, 20)
  const shadow = contacts(scope, 64)
  const floats: { node: T.Group; y: number }[] = []
  function floating(at: Triple) {
    const node = group(root, at)
    floats.push({ node, y: at[1] })
    return node
  }
  function label(text: string, at: Triple, r: number, color: string, angle = 0, depth = 0.21) {
    const sign = floating(at)
    sign.rotation.z = angle
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.font = 'bold 94px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = cream
    ctx.fillText(text, 64, 69)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    mesh(
      sign,
      new RoundedBoxGeometry(r * 2, r * 2, depth, 3, Math.min(0.15, depth * 0.48)),
      new T.MeshStandardMaterial({ color }),
      [0, 0, 0],
    )
    mesh(
      sign,
      new T.PlaneGeometry(r * 2, r * 2),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      [0, 0, depth / 2 + 0.004],
      undefined,
      false,
    )
  }
  function flag(x: number, y: number, z: number, color: string) {
    post([x, y, z], [0.026, 0.54, 0.026], wood)
    ball([x, y + 0.29, z], [0.06, 0.06, 0.06], gold)
    block([x + 0.15, y + 0.13, z], [0.32, 0.18, 0.055], color, [0, 0, -0.08])
  }
  function tree(x: number, z: number, h: number) {
    post([x, h * 0.3, z], [0.08, h * 0.6, 0.08], wood)
    for (let i = 0; i < 3; i++)
      roof(
        [x, h * (0.47 + i * 0.18), z],
        [h * (0.31 - i * 0.05), h * 0.56, h * (0.31 - i * 0.05)],
        ['#0e9086', mint, lime][i]!,
      )
  }
  function lantern(x: number, z: number, color: string) {
    post([x, 0.45, z], [0.046, 0.88, 0.046], wood)
    ball([x, 0.92, z], [0.19, 0.25, 0.19], color)
    for (const y of [0.71, 1.13]) post([x, y, z], [0.14, 0.07, 0.14], gold)
    ring([x, 1.25, z], [0.09, 0.09, 0.09], gold)
    ball([x - 0.045, 1, 0.168 + z], [0.052, 0.065, 0.025], cream)
  }
  shadow(root, [-1.35, 0.05, -0.92], 3.6, 2.6)
  if (world === 'preschool') {
    // Three soft-edged building blocks with space for Lumi and the portal.
    label('A', [-2.12, 0.71, -0.84], 0.64, '#fa7493', -0.055, 1.2)
    label('B', [-0.77, 0.73, -0.93], 0.64, '#539fee', 0.045, 1.2)
    label('1', [-1.43, 2.06, -0.92], 0.65, '#9775f4', -0.095, 1.2)
    for (const [i, color] of ['#ffabbc', '#ffcf63', '#8de1cf'].entries()) {
      const r = 1.34 - i * 0.2
      mesh(
        root,
        new T.TorusGeometry(r, 0.1, 10, 40, Math.PI),
        new T.MeshStandardMaterial({ color }),
        [-1.43, 2.1, -1.89],
      )
    }
    for (const [x, z] of [
      [-2.06, 0.66],
      [2.02, 1.12],
    ] as const) {
      shadow(root, [x, 0.064, z], 1.22, 0.96)
      post([x, 0.44, z], [0.075, 0.9, 0.075], wood)
      for (const [i, c] of [violet, mint, gold, coral].entries()) {
        const r = 0.36 - i * 0.06
        ball([x, 0.16 + i * 0.2, z], [r, 0.125, r], c)
      }
      ball([x, 0.96, z], [0.135, 0.135, 0.135], cream)
    }
  } else if (world === 'animals') {
    tree(-2.53, -1.23, 2.8)
    tree(-0.38, -1.83, 3.2)
    tree(2.38, 0.21, 1.77)
    // Carved paw on a round wooden trail sign.
    const x = -1.45,
      z = -0.12
    for (const dx of [-0.36, 0.36]) post([x + dx, 0.68, z - 0.15], [0.1, 1.43, 0.1], wood)
    ball([x, 1.59, z - 0.12], [1.04, 1.04, 0.24], wood)
    ball([x, 1.59, z], [0.94, 0.94, 0.21], '#ffe1a1')
    ring([x, 1.59, z + 0.035], [0.934, 0.934, 0.79], '#e49b48')
    const fur = '#813c39'
    for (const side of [-1, 1]) {
      ball([x + side * 0.19, 1.3, z + 0.22], [0.255, 0.222, 0.071], fur)
      ball([x + side * 0.49, 1.74, z + 0.19], [0.135, 0.19, 0.081], fur, [0, 0, -side * 0.47])
      ball([x + side * 0.18, 1.99, z + 0.19], [0.147, 0.21, 0.08], fur, [0, 0, -side * 0.18])
    }
    ball([x, 1.43, z + 0.215], [0.32, 0.272, 0.075], fur)
    for (const [px, pz] of [
      [-2.22, 0.58],
      [-1.58, 0.89],
      [-0.64, 0.11],
      [1.92, 1.44],
      [2.55, 0.69],
    ] as const) {
      for (const i of [-1, 0, 1])
        ball([px + i * 0.135, 0.215, pz], [0.084, i ? 0.22 : 0.31, 0.085], i ? mint : lime, [
          0,
          0,
          -i * 0.58,
        ])
    }
  } else if (world === 'color-kingdom') {
    // Rainbow citadel and the lantern garden.
    for (const [i, color] of [coral, orange, gold, lime, aqua, violet].entries()) {
      const radius = 1.94 - i * 0.12
      mesh(
        root,
        new T.TorusGeometry(radius, 0.079, 10, 52, Math.PI),
        new T.MeshStandardMaterial({ color }),
        [-1.03, 1.59, -2.12],
      )
    }
    block([-1.31, 0.55, -0.85], [1.88, 1.08, 0.94], '#ff9a71')
    for (const [i, x] of [-2.14, -1.38, -0.54].entries()) {
      const h = i === 1 ? 2.02 : 1.42,
        z = i === 1 ? -1.04 : -0.69
      post([x, h / 2, z], [0.348, h, 0.348], cream)
      post([x, h - 0.05, z], [0.395, 0.16, 0.395], gold)
      roof([x, h + 0.4, z], [0.49, 0.84, 0.49], i === 1 ? violet : coral)
      ball([x, h + 0.84, z], [0.08, 0.08, 0.08], gold)
      block([x, h - 0.39, z + 0.336], [0.144, 0.34, 0.05], ink)
      ball([x, h - 0.24, z + 0.336], [0.072, 0.087, 0.03], ink)
      if (i === 1) flag(x, h + 1.05, z, coral)
    }
    block([-1.34, 0.39, -0.35], [0.61, 0.76, 0.12], violet)
    ball([-1.34, 0.76, -0.35], [0.305, 0.26, 0.064], violet)
    for (const [i, c] of [coral, gold, aqua].entries())
      lantern(1.68 + i * 0.38, 1.5 - i * 0.29, c)
    lantern(-1.96, 0.6, coral)
    lantern(-0.33, 0.77, gold)
  } else if (world === 'number-island') {
    // Fruit pier, lighthouse, tally blocks and a wooden cargo boat.
    for (let i = 0; i < 5; i++) {
      const r = 0.47 - 0.042 * i
      post([-1.91, 0.25 + i * 0.41, -1.27], [r, 0.43, r], i % 2 ? cream : '#f44353')
    }
    for (const y of [2.11, 2.67]) post([-1.91, y, -1.27], [0.47, 0.105, 0.47], ink)
    post([-1.91, 2.39, -1.27], [0.286, 0.52, 0.286], '#ffe44e')
    for (const dx of [-0.25, 0.25]) post([-1.91 + dx, 2.39, -1.03], [0.035, 0.51, 0.035], ink)
    roof([-1.91, 2.88, -1.27], [0.52, 0.4, 0.52], coral)
    ball([-1.91, 3.09, -1.27], [0.073, 0.087, 0.073], gold)
    for (const y of [0.8, 1.6]) {
      ball([-1.91, y, -0.86], [0.144, 0.144, 0.046], ink)
      ring([-1.91, y, -0.823], [0.132, 0.132, 0.132], gold)
    }
    for (let i = 0; i < 9; i++)
      block([-2.2 + 0.245 * i, 0.24, -0.25], [0.235, 0.14, 1.06], i % 2 ? '#ee9747' : '#ffb957')
    for (const x of [-2.22, -0.26])
      for (const z of [-0.72, 0.23]) post([x, 0.32, z], [0.075, 0.69, 0.075], wood)
    block([-1.13, 0.52, -0.08], [1.45, 0.36, 0.74], '#e75633')
    block([-1.13, 0.73, -0.08], [1.62, 0.1, 0.79], cream)
    for (const x of [-1.55, -1.13, -0.71]) {
      ball([x, 0.95, -0.03], [0.208, 0.208, 0.208], x === -1.13 ? orange : '#ff314b')
      ball([x + 0.065, 1.175, -0.03], [0.128, 0.045, 0.063], mint, [0, 0, 0.5])
    }
    for (const [i, color] of [blue, coral, violet].entries())
      label(
        String(i + 1),
        [-2.43 + i * 0.77, 1.6 + (i % 2) * 0.18, 0.32],
        0.35,
        color,
        (i - 1) * -0.13,
      )
    for (const x of [1.95, 2.48]) {
      post([x, 0.43, 1.05], [0.09, 0.9, 0.09], wood)
      ring([x, 0.69, 1.22], [0.255, 0.255, 0.29], coral)
      for (const a of [0, 1, 2, 3])
        block(
          [
            x + 0.255 * Math.sin((a * Math.PI) / 2),
            0.69 + 0.255 * Math.cos((a * Math.PI) / 2),
            1.22,
          ],
          [0.115, 0.102, 0.09],
          cream,
        )
    }
    flag(-0.55, 2.25, -1.15, orange)
    post([-0.55, 1.08, -1.15], [0.033, 2.1, 0.033], wood)
    for (let i = 0; i < 5; i++)
      block(
        [-0.82 - i * 0.06, 1.18 + i * 0.2, -1.16],
        [0.8 - i * 0.122, 0.208, 0.074],
        i % 2 ? snow : aqua,
      )
  } else if (world === 'alphabet-forest') {
    // A hollow story tree with hanging letters and a pile of books.
    post([-1.44, 1.17, -1.07], [0.47, 2.33, 0.46], wood)
    for (const side of [-1, 1]) {
      post([-1.44 + side * 0.52, 1.56, -1.02], [0.19, 1.47, 0.2], '#bf7740', [0, 0, -side * 0.76])
      ball([-1.44 + side * 0.37, 0.15, -1.03], [0.47, 0.18, 0.3], wood)
    }
    for (let i = 0; i < 9; i++) {
      const a = (tau * i) / 9
      ball(
        [-1.46 + Math.cos(a) * 0.91, 2.44 + 0.45 * Math.sin(a), -1.04 + 0.13 * Math.cos(3 * a)],
        [0.73, 0.76, 0.71],
        [mint, '#28d79a', '#70d958', '#14ab82'][i % 4]!,
      )
    }
    block([-1.44, 0.55, -0.59], [0.6, 1.04, 0.16], ink)
    ball([-1.44, 1.05, -0.59], [0.3, 0.3, 0.09], ink)
    ring([-1.44, 0.94, -0.48], [0.176, 0.176, 0.17], gold)
    ball([-1.24, 0.51, -0.49], [0.05, 0.05, 0.05], gold)
    for (const [i, c] of [coral, blue, violet].entries()) {
      const x = -2.4 + i * 0.775,
        y = 1.91 + (i % 2) * 0.43
      post([x, y + 0.43, -0.05], [0.021, 0.83, 0.021], cream)
      label('ABC'[i]!, [x, y, 0.02], 0.358, c, (1 - i) * 0.12)
    }
    for (let i = 0; i < 3; i++) {
      const c = [blue, coral, gold][i]!,
        a = (i - 1) * 0.24
      block([2.02, 0.2 + i * 0.265, 1.1], [1.06, 0.24, 0.72], c, [0, a, 0])
      block([2.04, 0.2 + i * 0.265, 1.13], [1.04, 0.144, 0.73], cream, [0, a, 0])
    }
    for (const [x, z] of [
      [-1.98, 0.24],
      [-0.53, 0.12],
      [1.58, 1.7],
    ] as const) {
      post([x, 0.2, z], [0.106, 0.35, 0.106], cream)
      ball([x, 0.39, z], [0.26, 0.178, 0.26], coral)
      ball([x - 0.1, 0.49, z + 0.17], [0.055, 0.05, 0.053], snow)
    }
  } else if (world === 'math-mountain') {
    for (const [x, h, z] of [
      [-2.15, 2.61, -1.45],
      [-1.18, 3.08, -1.95],
      [-0.26, 2.3, -1.34],
    ] as const) {
      roof([x, h * 0.5, z], [1.09, h, 1.03], '#7462c5')
      roof([x, h * 0.851, z], [0.42, h * 0.33, 0.4], snow)
      for (let i = -1; i <= 1; i++)
        ball([x + i * 0.2, h * 0.712, z + 0.26 - Math.abs(i) * 0.08], [0.15, 0.135, 0.16], snow)
    }
    flag(-1.18, 3.23, -1.95, coral)
    for (const x of [-2.34, -0.37]) block([x, 0.5, -0.24], [0.39, 0.97, 0.65], '#886098')
    for (let i = 0; i < 9; i++)
      block(
        [-2.38 + i * 0.258, 0.92 + 0.16 * Math.sin((i * Math.PI) / 8), -0.25],
        [0.25, 0.17, 0.74],
        i % 2 ? orange : gold,
      )
    for (const [i, c] of [coral, blue, '#ff8e00'].entries())
      label(
        ['+', '−', '×'][i]!,
        [-2.4 + i * 0.78, 1.58 + (i % 2) * 0.36, 0.22],
        0.36,
        c,
        (1 - i) * 0.14,
      )
    for (const x of [1.75, 2.53, -2.44]) tree(x, 0.69, 1.15 + (x === 2.53 ? 0.51 : 0))
    block([1.85, 0.29, 1.51], [0.54, 0.54, 0.54], blue)
    ball([2.42, 0.31, 1.65], [0.31, 0.31, 0.31], coral)
    roof([1.85, 0.87, 1.51], [0.31, 0.64, 0.31], gold)
  } else if (world === 'coding-city') {
    for (let i = 0; i < 6; i++) {
      const x = -2.48 + i * 0.54,
        h = [1.65, 2.5, 2.1, 2.77, 2.39, 1.83][i]!,
        z = -1.51 - 0.12 * (i % 2)
      block([x, h / 2, z], [0.52, h, 0.79], [blue, ink, violet][i % 3]!)
      block([x, h, z], [0.51, 0.105, 0.8], aqua)
      for (let k = 0; k < 4; k++)
        for (const dx of [-0.113, 0.113])
          block(
            [x + dx, h - 0.26 - k * 0.285, z + 0.403],
            [0.118, 0.144, 0.026],
            (k + i) % 3 ? aqua : gold,
          )
      if (i % 2) {
        post([x, h + 0.21, z], [0.026, 0.41, 0.026], ink)
        ball([x, h + 0.45, z], [0.07, 0.07, 0.07], coral)
      }
    }
    const x = -1.36
    block([x, 0.71, -0.08], [0.88, 0.85, 0.69], cream)
    block([x, 0.76, 0.278], [0.59, 0.34, 0.07], violet)
    block([x, 1.57, -0.08], [1.47, 0.99, 0.88], snow)
    block([x, 1.56, 0.364], [1.23, 0.73, 0.15], '#201c50')
    for (const side of [-1, 1]) {
      ball([x + side * 0.25, 1.59, 0.454], [0.082, 0.137, 0.06], aqua)
      ball([x + side * 0.74, 1.54, -0.06], [0.174, 0.28, 0.26], gold)
      block([x + side * 0.27, 0.21, 0.02], [0.37, 0.32, 0.63], violet)
      ball([x + side * 0.574, 0.83, 0.015], [0.16, 0.29, 0.215], blue)
      for (const s of [-1, 1])
        block([x + side * 0.159, 0.756 + s * 0.053, 0.332], [0.148, 0.056, 0.052], aqua, [
          0,
          0,
          -side * s * 0.61,
        ])
    }
    post([x, 2.18, -0.08], [0.04, 0.43, 0.04], ink)
    ball([x, 2.4, -0.08], [0.143, 0.143, 0.143], coral)
    for (const [i, c] of [blue, violet, coral].entries())
      label(['↑', '→', '↑'][i]!, [1.39 + 0.55 * i, 0.72 + 0.13 * i, 1.32 - 0.19 * i], 0.24, c)
  } else {
    // Puzzle arch, clipped maze hedges and alternating shape tiles.
    for (const [i, c] of [coral, blue, gold, violet].entries()) {
      const x = -1.94 + (i % 2) * 1.08,
        y = 0.69 + Math.floor(i / 2) * 1.1,
        z = -0.65
      const a = i === 3 ? -0.19 : 0
      block([x, y + (i === 3 ? 0.27 : 0), z], [1.045, 1.045, 0.67], c, [0, 0, a])
      if (i !== 3) ball([x, y + 0.54, z + 0.056], [0.22, 0.233, 0.29], c)
      if (i % 2 === 0) ball([x + 0.53, y, z + 0.072], [0.238, 0.215, 0.293], c)
      if (i === 0 || i === 3)
        ring([x, y + (i === 3 ? 0.27 : 0), z + 0.37], [0.234, 0.234, 0.32], cream)
      else block([x, y, z + 0.366], [0.43, 0.43, 0.088], cream, [0, 0, i === 2 ? Math.PI / 4 : 0])
    }
    label('?', [-0.72, 3.03, -0.6], 0.34, coral, -0.12)
    for (let i = 0; i < 4; i++) {
      const x = 1.42 + 0.34 * i
      block([x, 0.125, 1.54 - 0.19 * i], [0.355, 0.22, 0.38], i % 2 ? gold : violet, [0, 0.45, 0])
      ball([x, 0.25, 1.54 - 0.19 * i], [0.097, 0.04, 0.097], cream)
    }
    for (const [x, z, w, d] of [
      [2.52, 0.6, 0.39, 1.11],
      [1.97, 0.32, 1.23, 0.4],
      [-2.47, 0.29, 1.35, 0.43],
      [-0.8, 0.07, 0.4, 1.05],
    ] as const)
      block([x, 0.32, z], [w, 0.58, d], mint)
  }
  function animate(t: number) {
    for (const [i, { node, y }] of floats.entries()) {
      node.position.y = y + 0.043 * Math.sin(t * 1.64 + i)
      node.rotation.y = 0.108 + 0.081 * Math.sin(t * 1.1 + i)
    }
  }
  function place(island: T.Object3D, palette?: ReturnType<typeof gardenPalette>) {
    island.add(root)
    if (!palette) return
    const [grass, foliage, blossom] = gardens[world] ?? gardens['color-kingdom']!
    palette.grass.color.set(grass)
    palette.foliage.color.set(foliage)
    palette.blossom.color.set(blossom)
  }
  return { root, place, animate, dispose: () => scope.dispose() }
}
