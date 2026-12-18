import R from '@dimforge/rapier3d-compat'
import { initialize } from '../physics/sandbox'
import { steppingStones } from '../environment/garden'
import type { Resources } from '../scene/resources'

export async function pathContact(scope: Resources, signal: AbortSignal) {
  await initialize()
  signal.throwIfAborted()
  const world = new R.World({ x: 0, y: -9.81, z: 0 })
  scope.finally(() => world.free())
  for (const [x, y, z] of steppingStones)
    world.createCollider(R.ColliderDesc.cuboid(0.48, 0.091, 0.3).setTranslation(x, y, z))
  world.step()
  const ray = new R.Ray({ x: 0, y: 1, z: 0 }, { x: 0, y: -1, z: 0 })
  return (x: number, z: number) => {
    ray.origin.x = x
    ray.origin.z = z
    const hit = world.castRay(ray, 1.5, true)
    return hit ? 1 - hit.timeOfImpact : 0
  }
}
