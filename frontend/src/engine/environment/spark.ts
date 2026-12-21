import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { garden, type gardenPalette } from './garden'
import { group, mesh, batch, contacts, type Triple } from './forms'
import { effectAt } from '../effects/effects'
import { surface } from '../materials/library'
import { emitter } from '../particles/emitter'
import type { Zone } from '../interaction/picking'
import type { Kit } from '../assets/kit'
import type { Content, Options } from '../scene/options'
import type { Profile } from '../rendering/profiles'
import type { Resources } from '../scene/resources'
import type { Shaders } from '../shaders/magic'

function balloon(parent: T.Object3D, welcome: boolean) {
  const air = group(parent, [-6.5, 2.27, -3])
  const stripe = new T.SphereGeometry(0.69, 6, 18, 0, Math.PI / 6)
  if (welcome) {
    const band = batch(air, stripe, surface('Kain', '#ffffff'), 12, false)
    for (let i = 0; i < 12; i++)
      band([0, 0, 0], [1, 1.16, 1], i % 2 ? '#ff6874' : '#ffe7b4', [0, (i * Math.PI) / 6, 0])
  } else {
    const silk = surface('Kain', '#ff6874'),
      ivory = surface('Kain', '#ffe7b4')
    for (let i = 0; i < 12; i++)
      mesh(air, stripe, i % 2 ? silk : ivory, [0, 0, 0], [1, 1.16, 1], false).rotation.y =
        (i * Math.PI) / 6
  }
  const wood = surface('Kayu')
  mesh(air, new T.CylinderGeometry(0.22, 0.16, 0.26, 16), wood, [0, -1.14, 0])
  mesh(air, new T.CylinderGeometry(0.24, 0.18, 0.17, 16), surface('Emas'), [0, -0.76, 0])
  const string = new T.CylinderGeometry(0.014, 0.014, 0.37)
  for (const x of [-0.135, 0.135]) mesh(air, string, wood, [x, -0.91, 0])
  return air
}
export function spark(
  scope: Resources,
  o: Options,
  bank: Shaders,
  profile: Profile,
  fx: boolean,
  kit?: Pick<Kit, 'clone'>,
  welcome = false,
  atlas?: ReturnType<typeof gardenPalette>,
): Content {
  const island = group(scope.root),
    wind = garden(scope, island, bank, profile, o.seed, !welcome, atlas),
    air = balloon(scope.root, welcome)
  const shade = contacts(scope, profile.texture),
    gold = surface('Emas'),
    mint = surface('Daun'),
    cream = surface('Batu', '#ffedcd')
  const portal = group(island, [0.35, 1.54, -0.99])
  portal.rotation.y = 0.18
  const disc = mesh(
    portal,
    new T.CircleGeometry(1.16, 80),
    bank.create(fx && o.effect === 'Larut' ? 'Larut' : 'Portal', '#9061f7'),
    [0, 0, 0],
    undefined,
    false,
  )
  mesh(portal, new T.TorusGeometry(1.22, 0.13, 16, 72), gold, [0, 0, -0.02])
  mesh(
    portal,
    new T.TorusGeometry(1.11, 0.035, 12, 72),
    surface('Sihir', '#fff6b1'),
    [0, 0, 0.08],
  )
  const brick = batch(
    portal,
    new RoundedBoxGeometry(1, 1, 1, welcome ? 1 : 3, 0.15),
    new T.MeshStandardMaterial(),
    24,
  )
  const jewels = batch(
    portal,
    new T.OctahedronGeometry(1),
    surface('Plastik lembut', '#ffffff'),
    18,
  )
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 9,
      x = Math.sin(a),
      y = Math.cos(a)
    brick([x * 1.38, y * 1.38, -0.04], [0.49, 0.38, 0.52], i % 3 ? '#fff2d3' : '#ffcd84', [
      0,
      0,
      -a,
    ])
    if (i % 2 === 0)
      jewels([x * 1.38, y * 1.38, 0.245], [0.083, 0.139, 0.077], i % 4 ? '#38e4d5' : '#9961ff', [
        0,
        0,
        -a,
      ])
  }
  const steps = group(island, atlas ? [0.96, 0, 0] : [0, 0, 0])
  for (let i = 0; i < 3; i++)
    mesh(
      steps,
      new T.CylinderGeometry(1.32 - 0.12 * i, 1.37 - 0.12 * i, 0.17, 48),
      i === 1 ? gold : cream,
      [0.35, 0.075 + i * 0.155, -0.79],
      [1, 1, 0.75],
    )
  shade(steps, [0.35, 0.014, -0.71], 4, 2.91)
  const leaf = batch(portal, new T.SphereGeometry(1, 14, 10), mint, 12)
  for (const dir of [-1, 1])
    for (let i = 0; i < 3; i++)
      leaf([dir * (0.47 + i * 0.19), 1.58 - i * 0.105, -0.06], [0.15, 0.36, 0.13], '#edffdd', [
        0,
        0,
        -dir * (0.53 + i * 0.32),
      ])
  function star(parent: T.Object3D, at: Triple, s: number) {
    const node = kit?.clone('Star') ?? mesh(parent, new T.OctahedronGeometry(1), gold, at)
    parent.add(node)
    node.position.set(...at)
    node.scale.setScalar(s)
    return node
  }
  star(portal, [0, 1.51, 0.34], 0.48)
  const stars = [
    star(island, [-1.78, 1.38, 0.36], 0.37),
    star(island, [1.97, 1.06, 1.5], 0.34),
    star(island, [-0.12, 0.8, 2.55], 0.3),
  ]
  const crystal = group(island, [-2.26, 0.9, 1.82])
  const geode = new T.OctahedronGeometry(1, 0),
    glow = bank.create('Kristal', '#3fffff'),
    lilac = bank.create('Kristal', '#bd6cff')
  const compact = welcome && profile.detail === 0
  const main = mesh(crystal, geode, glow, [0, 0, 0], [0.43, 0.86, 0.4])
  for (const dir of [-1, 1]) {
    mesh(crystal, geode, lilac, [dir * 0.34, -0.36, 0.01], [0.22, 0.48, 0.23]).rotation.z =
      -dir * 0.37
    if (compact) continue
    const x = dir * 1.48 + (atlas ? 1.31 : 0.33)
    mesh(island, geode, glow, [x, 0.69, -0.44], [0.26, 0.57, 0.26])
    mesh(island, new T.CylinderGeometry(0.22, 0.31, 0.42, 8), gold, [x, 0.23, -0.44])
  }
  if (!compact) shade(island, [-2.26, 0.01, 1.82], 1.85, 1.05)
  for (let i = 0; i < (compact ? 0 : 6); i++) {
    const a = i * 0.54 + 0.12
    mesh(
      island,
      geode,
      i % 2 ? glow : lilac,
      [2.82 + 0.52 * Math.cos(a * 2), 0.29, 1.48 + 0.47 * Math.sin(a * 2)],
      [0.19, 0.41 + 0.11 * Math.sin(i), 0.21],
      !welcome,
    ).rotation.z = 0.41 * Math.cos(a * 2)
  }
  const halo = mesh(
    portal,
    new T.TorusGeometry(1.62, 0.036, 8, 76),
    new T.MeshBasicMaterial({ transparent: true, color: '#fff69b', depthWrite: false }),
    [0, 0, 0.14],
    undefined,
    false,
  )
  const cursor = mesh(
    island,
    new T.TorusGeometry(1, 0.036, 8, 48),
    new T.MeshBasicMaterial({ color: '#fff6a3' }),
    [0, 0, 0],
    undefined,
    false,
  )
  cursor.visible = false
  const cap = profile.budget
  const dust = emitter(scope, island, 'Serbuk', Math.floor(cap * 0.21), [0, 0.28, 0], 7.1)
  const fireflies = emitter(
    scope,
    island,
    'Kunang-kunang',
    Math.floor(cap * 0.13),
    [-1, 0.1, 0.5],
    4.6,
  )
  const sparkles = emitter(scope, portal, 'Kilau', Math.floor(cap * 0.19), [0, -0.86, 0.15], 1.36)
  const splash = emitter(
    scope,
    island,
    'Percikan',
    Math.floor(cap * 0.16),
    [-1.18, -0.23, 3.88],
    0.85,
  )
  const burst = emitter(
    scope,
    island,
    fx ? effectAt(o.effect, 0).particle : 'Hadiah',
    Math.floor(cap * 0.31),
    [0.38, 1.47, 0.03],
    0.54,
    true,
  )
  const coin = mesh(portal, new T.CylinderGeometry(0.44, 0.44, 0.13, 36), gold, [0, 0, 0.54])
  coin.rotation.x = Math.PI / 2
  const prize = star(portal, [0, 0, 0.55], 0.5)
  const zones: Zone[] = [
    ...stars.map((object) => ({ action: 'star' as const, object, radius: 0.47 })),
    { action: 'crystal', object: crystal, radius: 0.82 },
    { action: 'portal', object: portal, radius: 1.58 },
    { action: 'island', object: island, radius: 3.65 },
  ]
  let active: Zone | undefined,
    opened = -10,
    collected = 0,
    lit = -4,
    selected = -10,
    highlight: Zone | undefined,
    initial = true
  const v = new T.Vector3()
  return {
    zones,
    focus: crystal,
    hover(zone) {
      active = zone
    },
    act(action, t) {
      if (action === 'reset') {
        collected = 0
        stars.forEach((s) => {
          s.visible = true
        })
        crystal.position.set(-2.26, 0.9, 1.82)
        return
      }
      if (action === 'portal') opened = t
      if (action === 'crystal') lit = t
      const zone =
        active?.action === action && active.object.visible
          ? active
          : zones.find((z) => z.action === action && z.object.visible)
      if (!zone) return
      highlight = zone
      selected = t
      burst.pool.position.copy(island.worldToLocal(zone.object.getWorldPosition(v)))
      burst.fire(t)
      if (action === 'star') {
        zone.object.visible = false
        collected++
      }
    },
    status: () => String(collected),
    update({ t, camera, options, film, still }) {
      const time = still ? 0 : t
      if (initial && fx) {
        burst.fire(t)
        initial = false
      }
      const effect = effectAt(options.effect, still ? 2 : t)
      island.position.y = Math.sin(time * 0.74) * 0.078
      wind(time)
      air.position.y = (welcome ? 3.98 : 1.53) + Math.sin(time * 0.57) * 0.17
      air.position.x = (welcome ? 3.16 : 6.25) + Math.sin(time * 0.12) * (welcome ? 0.26 : 0.73)
      if (welcome) air.scale.setScalar(0.71)
      const gate = film
        ? T.MathUtils.smoothstep(t, 6, 8.3)
        : fx
          ? effect.scale
          : still
            ? 1
            : T.MathUtils.smoothstep(t - opened, 0, 0.86)
      disc.scale.setScalar(Math.max(0.001, gate))
      disc.visible = gate > 0.005
      const pulse = still ? 0 : Math.max(0, 1 - (t - lit) * 0.7)
      crystal.position.y = 0.94 + Math.sin(time * 1.7) * 0.1 + pulse * 0.36
      main.rotation.y = time * 0.51
      main.scale.y =
        (film ? 0.45 + 0.41 * T.MathUtils.smoothstep(t, 4, 5.6) : 0.86) + pulse * 0.27
      halo.material.opacity = fx
        ? effect.ring
        : film
          ? 0.65 * gate
          : Math.max(0, 1 - (t - opened) * 0.84)
      halo.visible = halo.material.opacity > 0.01
      halo.scale.setScalar(fx ? effect.radius : 1)
      coin.visible = fx && options.effect === 'Koin'
      prize.visible = fx && effect.reward && !coin.visible
      coin.rotation.z = time
      prize.rotation.y = Math.sin(time * 1.75) * 0.42
      stars.forEach((s, i) => {
        s.position.y = [1.38, 1.06, 0.8][i]! + Math.sin(time * 1.92 + i * 1.94) * 0.12
        s.rotation.y = 0.24 + Math.sin(time * 1.4 + i) * 0.32
        s.rotation.z = Math.sin(time * 1.5 + i) * 0.13
        s.scale.setScalar(
          [0.37, 0.34, 0.3][i]! *
            (film ? T.MathUtils.smoothstep(t, 9 + i * 0.39, 9.62 + i * 0.39) : 1),
        )
      })
      const over = active ?? (t - selected < 1.35 ? highlight : undefined)
      cursor.visible = !!over && over.object.visible
      if (over && cursor.visible) {
        cursor.position.copy(island.worldToLocal(over.object.getWorldPosition(v)))
        cursor.scale.setScalar(over.radius)
        if (over.action === 'island') {
          cursor.rotation.set(-Math.PI / 2, 0, 0)
          cursor.position.y = 0.12
        } else cursor.quaternion.copy(camera.quaternion)
      }
      const density = still ? 0 : options.density
      for (const e of [dust, fireflies, sparkles, splash, burst])
        e.update(t, e === sparkles ? density * gate : density, camera)
    },
  }
}
