import * as T from 'three'
import { surface } from '../materials/library'
import { group, mesh, contacts } from '../environment/forms'
import { emitter } from '../particles/emitter'
import { proxyMotion, Animator, type Pose } from '../animation/Animator'
import { follow } from '../animation/procedural'
import type { Resources } from './resources'
import type { Shaders } from '../shaders/magic'
import type { Kit } from '../assets/kit'
import type { Profile } from '../rendering/profiles'
import type { Lab } from './registry'
import type { Content, Options } from './options'
export function exhibit(
  scope: Resources,
  lab: Lab,
  o: Options,
  bank: Shaders,
  profile: Profile,
  kit?: Kit,
): Content {
  const base = group(scope.root, [0, 0, 0]),
    stand = surface('Plastik lembut', '#fff7ed')
  mesh(base, new T.CylinderGeometry(1.73, 1.63, 0.24, 64), stand, [0, -0.15, 0])
  mesh(base, new T.TorusGeometry(1.59, 0.04, 8, 64), surface('Emas'), [0, -0.02, 0]).rotation.x =
    Math.PI / 2
  contacts(scope, profile.texture)(base, [0, -0.023, 0], 2.4, 1.85)
  const pivot = group(base, [0, 1.05, 0]),
    motion = group(pivot),
    item = group(motion)
  const spin = follow(item),
    sphere = new T.SphereGeometry(0.92, 44, 30)
  scope.keep(sphere)
  let pose: Pose = 'Idle',
    last: Pose | undefined,
    hover = false,
    override = 0
  if (lab === 'animation' || lab === 'assets') {
    const model = lab === 'animation' ? 'Proxy' : o.model
    const sample = kit?.clone(model) ?? mesh(item, sphere, surface('Portal'), [0, 0, 0])
    item.add(sample)
    const animator = new Animator(item, () => undefined)
    if (lab === 'assets' && kit && model === 'Proxy') {
      animator.register(kit.clip)
      animator.play(kit.clip.name, true, 0)
    }
    const runtime = proxyMotion(motion, (p) => {
      pose = p
    })
    scope.finally(() => {
      runtime.dispose()
      animator.dispose()
    })
    return {
      zones: [{ action: 'proxy', object: motion, radius: 0.91 }],
      focus: motion,
      rotate: pivot,
      act() {
        runtime.play('Celebrating', false, o.fade)
        override++
      },
      hover(zone) {
        if (zone && !hover && lab === 'animation' && pose === 'Idle') runtime.play('Hover')
        hover = !!zone
      },
      status: () => (lab === 'animation' ? pose + (override ? ' · ' + override : '') : model),
      update({ t, dt, options, still }) {
        if (last !== options.pose || options.loop !== o.loop) {
          last = options.pose
          o = options
          runtime.play(last, o.loop, o.fade)
        }
        runtime.update(dt)
        animator.update(dt)
        pivot.rotation.y = options.turn
        spin(t, dt, hover ? 0.56 : 0.21, motion.position.y, still)
      },
    }
  }
  if (lab === 'particle') {
    const spray = emitter(scope, base, o.particle, profile.budget, [0, 0.35, 0], 1.1)
    mesh(pivot, new T.IcosahedronGeometry(0.41, 0), surface('Permata'), [0, -0.6, 0])
    return {
      zones: [],
      update({ t, options, camera, still }) {
        spray.update(t, still ? 0 : options.density, camera)
        pivot.rotation.y = t * 0.52
      },
    }
  }
  const gallery = lab === 'material',
    material = gallery
      ? surface(o.material)
      : bank.create(
          o.shader,
          o.shader === 'Portal'
            ? '#7464e8'
            : o.shader === 'Rumput' || o.shader === 'Daun'
              ? '#7ee881'
              : '#4fe8ff',
        )
  const geometry = gallery
    ? o.material === 'Permata' || o.material === 'Kristal'
      ? new T.OctahedronGeometry(0.99, 0)
      : sphere
    : o.shader === 'Portal'
      ? new T.CircleGeometry(1, 80)
      : ['Air', 'Air terjun', 'Rumput', 'Angin', 'Daun'].includes(o.shader)
        ? new T.PlaneGeometry(2.5, 1.9, 32, 32)
        : sphere
  mesh(item, geometry, material, [0, 0, 0])
  if (o.shader === 'Portal' && !gallery)
    mesh(item, new T.TorusGeometry(1, 0.065, 16, 72), surface('Emas'), [0, 0, 0])
  if (gallery) {
    const ring = new T.TorusKnotGeometry(0.33, 0.1, 90, 14)
    mesh(base, ring, material, [1.12, 0.37, 0.55])
    mesh(base, new T.BoxGeometry(0.63, 0.63, 0.63), material, [-1.1, 0.31, 0.51]).rotation.y = 0.6
  }
  return {
    zones: [],
    rotate: pivot,
    update({ t, options }) {
      pivot.rotation.y = options.turn + (gallery ? t * 0.23 : Math.sin(0.74 * t) * 0.18)
      if (gallery && material instanceof T.MeshStandardMaterial) {
        material.roughness = options.roughness
        material.metalness = options.metalness
        material.emissiveIntensity = options.emission
      }
    },
  }
}
