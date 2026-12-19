import * as T from 'three'
import { contacts, mesh } from '../environment/forms'
import { atmosphere } from '../environment/sky'
import { surface } from '../materials/library'
import { rig } from '../lighting/rig'
import { emitter } from '../particles/emitter'
import { profiles } from '../rendering/profiles'
import type { Quality } from '../rendering/config'
import { defaults, type Content } from '../scene/options'
import { Resources } from '../scene/resources'
export async function room(world: boolean, level: Quality, signal: AbortSignal) {
  const p = profiles[level]
  if (import.meta.env.DEV && world) {
    const [{ mount }, { KitCache }] = await Promise.all([
      import('../scene/mount'),
      import('../assets/kit'),
    ])
    signal.throwIfAborted()
    const env = await mount('environment', defaults('environment'), level, new KitCache(), signal)
    let height
    try {
      const { pathContact } = await import('./ground')
      height = await pathContact(env.scope, signal)
    } catch (error) {
      env.dispose()
      throw error
    }
    const island = env.content.zones.find((z) => z.action === 'island')!.object
    const ground = new T.Group()
    ground.position.set(0.81, height(0.81, 1.17), 1.17)
    island.add(ground)
    const shadow = contacts(env.scope, p.texture)
    shadow(ground, [0, 0.001, 0], 1.11, 0.52)
    return { ...env, ground, world, height, shadows: undefined }
  }
  const scope = new Resources(),
    ground = new T.Group()
  scope.root.add(ground)
  const platform = new T.Group()
  scope.root.add(platform)
  mesh(
    platform,
    new T.CylinderGeometry(1.08, 1.11, 0.092, 80),
    surface('Plastik lembut', '#b5a1ef'),
    [0, -0.081, 0],
  )
  mesh(
    platform,
    new T.CylinderGeometry(1.06, 1.09, 0.062, 80),
    surface('Plastik lembut', '#fff9ef'),
    [0, -0.033, 0],
  )
  mesh(
    platform,
    new T.TorusGeometry(1.02, 0.013, 8, 92),
    surface('Emas'),
    [0, 0.001, 0],
    undefined,
    false,
  ).rotation.x = Math.PI / 2
  const shadow = contacts(scope, p.texture)
  const shadows = [new T.Group(), new T.Group()]
  for (const group of shadows) {
    shadow(group, [0, 0.002, 0], 1.32, 0.79)
    platform.add(group)
  }
  const sky = atmosphere(scope, p.detail, false, false)
  const lights = rig(scope, 3)
  const dust = emitter(
    scope,
    platform,
    'Kilau',
    Math.floor(p.budget * 0.16),
    [0, 0.04, -0.85],
    3.15,
  )
  const content: Content = {
    zones: [],
    update({ camera, t, still, options }) {
      dust.update(t, still ? 0 : options.density, camera)
    },
  }
  return {
    scope,
    ground,
    height: undefined,
    shadows,
    sky,
    lights,
    content,
    world,
    bank: undefined,
    dispose: () => scope.dispose(),
  }
}
