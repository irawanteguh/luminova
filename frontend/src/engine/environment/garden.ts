import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { seeded } from '../scene/registry'
import { surface } from '../materials/library'
import type { Shaders } from '../shaders/magic'
import { batch, mesh, group, contacts, type Triple } from './forms'
import type { Resources } from '../scene/resources'
import type { Profile } from '../rendering/profiles'

export const steppingStones: Triple[] = [
  [0.48, 0.045, 0.45],
  [0.72, 0.04, 1],
  [1.11, 0.03, 1.47],
  [1.38, 0.04, 1.98],
  [1.18, 0.04, 2.52],
  [0.75, 0.035, 3.03],
]
const tau = Math.PI * 2
const brook = (z: number) => -1.25 + 0.38 * Math.cos(z * 1.46 - 0.2)
function ribbon(n: number, path: (u: number) => [number, number, number, number]) {
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  for (let i = 0; i <= n; i++) {
    const [x, y, z, w] = path(i / n)
    for (const side of [-1, 1]) {
      positions.push(x + w * side, y, z)
      uv.push((side + 1) / 2, i / n)
    }
    const j = i * 2
    if (i) indices.push(j - 2, j, j - 1, j - 1, j, j + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
export function gardenPalette() {
  return {
    grass: surface('Rumput'),
    foliage: surface('Daun'),
    blossom: surface('Daun'),
  }
}
export function garden(
  scope: Resources,
  parent: T.Object3D,
  bank: Shaders,
  profile: Profile,
  seed: number,
  distant = true,
  atlas?: ReturnType<typeof gardenPalette>,
) {
  const rand = seeded(seed),
    d = profile.detail,
    depth = 3.66
  const ball = distant
      ? new T.SphereGeometry(1, 14 + 4 * d, 10 + 2 * d)
      : new T.SphereGeometry(1, 10 + 3 * d, 7 + 2 * d),
    small = distant ? new T.SphereGeometry(1, 8, 6) : new T.SphereGeometry(1, 6, 4)
  const clay = new T.MeshStandardMaterial({ roughness: 0.78 })
  const oval = batch(parent, ball, clay, 246),
    detail = batch(parent, small, clay, 640, false)
  const blade = batch(parent, small, bank.create('Rumput', '#ffffff'), 640, false)
  const shade = contacts(scope, profile.texture)
  const rim = new T.LatheGeometry(
    [
      [0, -2.48],
      [1.38, -2.08],
      [2.84, -1.34],
      [3.65, -0.74],
      [3.89, -0.27],
      [3.85, -0.09],
      [0, -0.09],
    ].map(([x, y]) => new T.Vector2(x, y)),
    64,
  )
  mesh(parent, rim, surface('Batu', '#92668c'), [0, 0, 0], [1, 1, 0.91])
  const lawn = new T.LatheGeometry(
    [
      [0, -0.65],
      [3.6, -0.58],
      [3.94, -0.46],
      [4.08, -0.29],
      [4.06, -0.155],
      [3.94, -0.045],
      [3.68, 0],
      [0, 0],
    ].map(([x, y]) => new T.Vector2(x, y)),
    80,
  )
  mesh(parent, lawn, atlas?.grass ?? surface('Rumput', '#a2da53'), [0, 0, 0], [1, 1, 0.92])
  for (let i = 0; i < 26; i++) {
    const a = (i * tau) / 26,
      x = Math.sin(a),
      z = Math.cos(a)
    const r = 0.52 + rand() * 0.44
    oval(
      [x * 3.05, -1.08 - rand() * 0.23, z * 2.81],
      [r * 1.12, r * 1.07, r],
      ['#a27383', '#996887', '#745987', '#ba7e84'][i % 4]!,
    )
    oval(
      [x * 3.64, -0.28, z * 3.34],
      [0.47 + rand() * 0.28, 0.24 + rand() * 0.16, 0.55],
      i % 2 ? '#70c74e' : '#8ed94c',
    )
    if (i % 3 === 0)
      oval([x * 2.23, -1.54, z * 1.92], [0.63, 0.52 + rand() * 0.65, 0.62], '#8c6288')
    if (i % 2 && !(x < 0 && x > -0.68 && z > 0)) {
      for (let j = 0; j < 5; j++)
        detail(
          [x * (3.98 - j * 0.08), -0.37 - j * 0.14, z * (3.7 - j * 0.08)],
          [0.13, 0.16, 0.12],
          j % 2 ? '#35ac72' : '#5abf60',
        )
    }
  }
  // Ribbon meets the lip with a horizontal tangent before bending down.
  const endX = brook(3.42)
  mesh(
    parent,
    ribbon(64, (u) => {
      const z = -2.88 + 6.3 * u
      return [brook(z), 0.038, z, 0.48 + 0.13 * Math.sin(u * 8) ** 2]
    }),
    bank.create('Air', '#37d9ff'),
    [0, 0, 0],
    undefined,
    false,
  )
  mesh(
    parent,
    ribbon(48, (u) => [
      endX - 0.12 * u,
      0.038 - 5.05 * u * u,
      3.42 + 0.63 * (1 - Math.exp(-5 * u)) + 0.18 * u,
      0.53 + 0.15 * u,
    ]),
    bank.create('Air terjun', '#50dcff'),
    [0, 0, 0],
    undefined,
    false,
  )
  for (let i = 0; i < 32; i++) {
    const z = -2.66 + rand() * 5.87,
      side = i % 2 ? 1 : -1,
      r = 0.08 + rand() * 0.13
    oval(
      [brook(z) + side * (0.51 + rand() * 0.1), 0.035, z],
      [r * 1.45, r * 0.82, r],
      i % 3 ? '#a0a2ba' : '#ffe6bc',
    )
  }
  for (let i = 0; i < 24; i++)
    detail(
      [endX + rand() * 1.2 - 0.6, 0.01 - rand() * 0.1, 3.46 + rand() * 0.25],
      [0.11, 0.065, 0.076],
      '#e3ffff',
    )
  const bridge = group(parent, [brook(0.97), 0.08, 0.97])
  bridge.rotation.y = 0.22
  const slat = batch(bridge, new RoundedBoxGeometry(1, 1, 1, distant ? 2 : 1, 0.12), clay, 26)
  for (let i = -4; i <= 4; i++)
    slat(
      [i * 0.245, 0.18 - 0.01 * i * i, 0],
      [0.234, 0.13, 0.99],
      i % 2 ? '#ef9e51' : '#ffbf68',
      [0, 0, -0.082 * i],
    )
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      slat([a * 0.9, 0.2, b * 0.49], [0.14, 0.61, 0.14], '#9a5333')
      slat([a * 0.9, 0.53, b * 0.49], [0.18, 0.08, 0.18], '#ffcd64')
    }
  for (const [x, y, z] of steppingStones)
    oval([x, y, z], [0.51 + rand() * 0.12, 0.091, 0.295], rand() > 0.5 ? '#ffe1a6' : '#ffedbd', [
      0,
      rand() * 0.31 - 0.14,
      0,
    ])
  const trees: T.Group[] = []
  function tree(x: number, z: number, s: number, pink = false) {
    const trunk = group(parent, [x, 0, z])
    trunk.scale.setScalar(s)
    trees.push(trunk)
    const form = batch(trunk, ball, clay, 24)
    shade(parent, [x, 0.013, z], s * 2.85, s * 1.58)
    form([0, 0.84, 0], [0.22, 1.12, 0.21], '#9a533e', [0, 0, 0.07])
    form([-0.25, 1.32, 0], [0.135, 0.58, 0.14], '#ad6444', [0, 0, 0.66])
    form([0.31, 1.29, 0], [0.128, 0.66, 0.14], '#b26949', [0, 0, -0.82])
    const crown = atlas ? batch(trunk, ball, pink ? atlas.blossom : atlas.foliage, 6) : form
    const palette = atlas
      ? ['#e3eaff', '#fffbe0', '#fff6f1', '#ffffff']
      : pink
        ? ['#e85782', '#ff86a0', '#ff7794', '#ffabc2']
        : ['#069e85', '#24c99b', '#2cd6a2', '#63e2ac']
    const crowns: Triple[] = [
      [0, 1.98, 0],
      [-0.61, 1.93, 0.09],
      [0.59, 1.82, 0.04],
      [0.12, 2.55, -0.06],
      [-0.33, 2.28, 0.3],
      [0.44, 2.18, 0.32],
    ]
    for (const [i, [a, b, c]] of crowns.entries()) {
      const r = i === 0 ? 0.89 : i === 3 ? 0.76 : 0.61
      crown([a, b, c], [r, r * (i === 3 ? 1.06 : 0.94), r * 0.91], palette[i % 4]!)
    }
    for (let i = 0; i < 9; i++) {
      const a = rand() * 1.44 - 0.72,
        b = rand() * 0.82 + 1.76
      form([a, b, 0.77 - Math.abs(a) * 0.2], [0.073, 0.09, 0.075], i % 3 ? '#fff0ac' : '#ffffff')
    }
  }
  tree(atlas ? 3.1 : 2.67, -0.83, atlas ? 0.88 : 0.99, true)
  tree(atlas ? -3.17 : -2.66, -0.98, atlas ? 0.79 : 1.06)
  tree(atlas ? -3.26 : -2.94, 0.7, atlas ? 0.47 : 0.6)
  tree(2.92, 0.63, 0.52, true)
  for (let i = 0; i < 36; i++) {
    const a = rand() * tau,
      r = 3.15 + rand() * 0.55,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r * 0.9
    if (z > 0 && Math.abs(x) < 2.25) continue
    const s = 0.28 + rand() * 0.36
    oval([x, 0.07, z], [s, 0.37 + rand() * 0.27, s], ['#5dbd5c', '#20b888', '#6bdb78'][i % 3]!)
  }
  for (let i = 0; i < 95 + 40 * d; i++) {
    const x = (rand() - 0.5) * 7.9,
      z = (rand() - 0.5) * depth * 2
    if (
      x * x + z * z * 1.18 > 14.21 ||
      Math.abs(x - brook(z)) < 0.66 ||
      (z > -0.25 && x > -0.06 && x < 1.88) ||
      (z < 0.8 && Math.abs(x) < 1.7)
    )
      continue
    for (let j = -1; j < 2; j++)
      blade(
        [x + j * 0.061, 0.078, z],
        [0.038, 0.12 + rand() * 0.14, 0.062],
        j ? '#5bc154' : '#dcf46b',
        [0.18, 0, -j * 0.48],
      )
    if (i % 3 === 0) {
      const color = ['#fffdf2', '#ff6293', '#fff0a4', '#b484ff'][i % 4]!
      for (let j = 0; j < 5; j++) {
        const a = (j * tau) / 5
        detail(
          [x + Math.cos(a) * 0.086, 0.23 + Math.sin(a) * 0.071, z - Math.sin(a) * 0.044],
          [0.07, 0.071, 0.055],
          color,
        )
      }
      detail([x, 0.255, z + 0.035], [0.065, 0.06, 0.067], '#ffbe2f')
    }
  }
  for (let i = 0; i < (distant ? 6 : 0); i++) {
    const x = i % 2 ? 6.8 + rand() * 3 : -7 - rand() * 3,
      z = -2 - rand() * 8,
      y = rand() * 3 - 2.25,
      r = rand() * 0.89 + 0.45
    oval([x, y, z], [r, r * 0.86, r], '#9280af')
    oval([x, y + 0.49 * r, z], [r * 1.07, r * 0.46, r], '#80db8a')
    oval([x - 0.1, y + r, z], [r * 0.39, r * 0.76, r * 0.4], i % 2 ? '#ff91ac' : '#4ad2ae')
  }
  return (t: number) =>
    trees.forEach((tree, i) => {
      tree.rotation.z = Math.sin(i * 5 + t * 1.35) * 0.019
      tree.rotation.x = Math.sin(i + t * 0.82) * 0.012
    })
}
