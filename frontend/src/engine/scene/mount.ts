import { Resources } from './resources'
import { scenes, type Lab } from './registry'
import type { Options, Content } from './options'
import { rig } from '../lighting/rig'
import { shaders } from '../shaders/magic'
import { atmosphere } from '../environment/sky'
import { profiles } from '../rendering/profiles'
import type { Quality } from '../rendering/config'
import type { KitCache, Kit } from '../assets/kit'
import { spark } from '../environment/spark'
import { exhibit } from './exhibit'

export async function mount(
  lab: Lab,
  o: Options,
  level: Quality,
  cache: KitCache,
  signal: AbortSignal,
) {
  const scope = new Resources(),
    profile = profiles[level],
    kind = scenes[lab].kind
  const island = kind === 'island',
    bank = shaders(scope, profile.detail, o.safe)
  const start = performance.now()
  try {
    let kit: Kit | undefined,
      missing = false
    if (island || kind === 'assets' || kind === 'proxy') {
      try {
        kit = await cache.preload(scope, signal)
      } catch {
        signal.throwIfAborted()
        missing = true
      }
    }
    signal.throwIfAborted()
    const lights = rig(scope, profile.range),
      sky = atmosphere(scope, profile.detail, o.safe, island, o.seed)
    let content: Content
    if (kind === 'physics') {
      const module = await import('../physics/sandbox')
      await module.initialize()
      signal.throwIfAborted()
      const sim = module.sandbox(scope, profile.detail)
      content = {
        zones: [],
        pick: sim.pick,
        focus: sim.ball,
        update: ({ dt, options }) => sim.update(dt, options),
        act(action) {
          if (action === 'push') sim.push()
          if (action === 'reset') sim.reset()
        },
        status: () =>
          String(sim.hits) +
          ' benturan · ' +
          (sim.collected ? 'Permata terkumpul' : 'Permata menunggu'),
      }
    } else if (island) content = spark(scope, o, bank, profile, lab === 'effects', kit)
    else content = exhibit(scope, lab, o, bank, profile, kit)
    return {
      scope,
      sky,
      lights,
      bank,
      content,
      missing,
      info: {
        bytes: kit?.bytes ?? 0,
        loadMs: kit?.loadMs ?? 0,
        initMs: performance.now() - start,
      },
      dispose: () => scope.dispose(),
    }
  } catch (error) {
    scope.dispose()
    throw error
  }
}
