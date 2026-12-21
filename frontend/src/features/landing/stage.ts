import { Vector3, Group } from 'three'
import { Resources } from '@/engine/scene/resources'
import { defaults } from '@/engine/scene/options'
import { gardenPalette } from '@/engine/environment/garden'
import { spark } from '@/engine/environment/spark'
import { shaders } from '@/engine/shaders/magic'
import { rig } from '@/engine/lighting/rig'
import { contacts, group, mesh } from '@/engine/environment/forms'
import { CylinderGeometry, TorusGeometry } from 'three'
import { surface } from '@/engine/materials/library'
import { profiles } from '@/engine/rendering/profiles'
import type { Quality } from '@/engine/rendering/config'
import { free, loadPart } from '@/engine/character/assets'
import type { Catalog, Detail } from '@/engine/character/config'
import type { Frame } from '@/engine/scene/options'
import { Director, lens } from '@/engine/camera/Director'
import type { Setting } from './story'
export const folder = '/adventure/rig/'
export const motions = ['Idle', 'Wave', 'Cheer', 'Thinking', 'Outfit'] as const
export async function cast(signal: AbortSignal) {
  const response = await fetch(folder + 'cast.json', { signal })
  if (!response.ok) throw Error('cast')
  const c = (await response.json()) as Catalog & {
    star: Pick<Detail, 'file' | 'bytes' | 'sha256'>
  }
  if (
    c.skeleton !== 'hero-v1' ||
    c.star.file !== 'spark.glb' ||
    c.motion.file !== 'welcome.glb' ||
    motions.some((k) => !c.motion.clips[k])
  )
    throw Error('motion')
  for (const part of c.assets) {
    if (!/^(base|hair|outfit|shoes|trim)-[0-5]$/.test(part.id)) throw Error('id')
    for (const level of ['low', 'medium', 'high'] as const)
      if (part.lod[level].file !== part.id + '-' + level + '.glb') throw Error('file')
  }
  return c
}
export async function stage(
  level: Quality,
  catalog: Awaited<ReturnType<typeof cast>>,
  signal: AbortSignal,
  atlas = false,
) {
  const scope = new Resources(),
    profile = profiles[level]
  const star = await loadPart(catalog.star, signal, folder)
  scope.finally(() => free(star))
  try {
    signal.throwIfAborted()
    const source = star.scene.getObjectByName('Star')!
    const world = new Resources()
    scope.finally(() => world.dispose())
    const options = defaults('environment'),
      bank = shaders(world, profile.detail, false)
    const palette = atlas ? gardenPalette() : undefined
    const content = spark(
      world,
      options,
      bank,
      profile,
      false,
      {
        clone: () => world.borrow(source.clone(true)),
      },
      true,
      palette,
    )
    const island = content.zones.find((z) => z.action === 'island')!.object
    const portal = content.zones.find((z) => z.action === 'portal')!.object
    const stars = content.zones.filter((z) => z.action === 'star')
    const hero = group(island, atlas ? [0.32, 0.11, 2.43] : [0.78, 0.13, 2.61])
    if (atlas) portal.rotation.y = -0.13
    const shade = contacts(world, profile.texture)
    shade(hero, [0, 0.002, 0], 1.92, 0.94)
    const studio = new Group()
    mesh(
      studio,
      new CylinderGeometry(1.15, 1.24, 0.18, 72),
      surface('Plastik lembut', '#e4ddff'),
      [0, -0.115, 0],
    )
    mesh(
      studio,
      new CylinderGeometry(1.15, 1.16, 0.06, 72),
      surface('Plastik lembut', '#fff9ef'),
      [0, -0.03, 0],
    )
    mesh(studio, new TorusGeometry(1.15, 0.028, 12, 64), surface('Emas'), [0, 0, 0]).rotation.x =
      Math.PI / 2
    contacts(scope, profile.texture)(studio, [0, 0.003, 0], 1.55, 0.74)
    const stand = group(studio)
    const lights = rig(scope, profile.range)
    scope.borrow(world.root)
    scope.root.add(studio, world.root)
    const opts = { ...options, shadow: profile.shadow, sun: 0.94, ambient: 1.04 }
    const director = new Director(),
      view = lens('Hero'),
      look = new Vector3()
    let last: Setting | undefined
    function update(
      place: Setting,
      t: number,
      dt: number,
      still: boolean,
      aspect: number,
      k: number,
      x: number,
      y: number,
    ) {
      const portrait = place === 'portrait',
        end = place === 'gate'
      const change = last !== place
      last = place
      studio.visible = portrait
      world.root.visible = !portrait
      const distance = Math.max(1, 1.19 / aspect)
      view.frame = portrait
        ? [0.24, 1.64, 4.86, 0, 0.96, 0]
        : end
          ? [2.9, 2.92, 10.95 * distance, 0.27, 1.1, 0.15]
          : [
              5.25 - k * 1.14,
              5.8 - 2.05 * k,
              (13.5 - 3.22 * k) * distance,
              0.1,
              0.52 + 0.22 * k,
              0,
            ]
      if (atlas && place === 'island') {
        // Fit the entire floating base and canopy. Director adds portrait framing below 0.68.
        const fit = Math.max(1, 1.07 / Math.max(aspect, 0.68))
        view.frame = [0.52, 4.35 * fit, 12.6 * fit, 0.06, 0.48, 0.42]
      } else if (atlas) {
        const retreat = Math.max(1.09, 0.96 / Math.max(aspect, 0.68))
        view.frame = [0.52, 3.35 * retreat, 8.35 * retreat, 0.06, 1.17, 0.42]
      }
      view.yaw = x * 0.03
      view.pitch = y * 0.115
      if (change && !atlas) director.reset()
      const camera = director.update(view, aspect, t, dt, still, false)
      opts.look = portrait
        ? 'Character Studio'
        : end && !atlas
          ? 'Dreamy Twilight'
          : 'Magical Morning'
      lights(opts, t)
      bank.update(t, level === 'Rendah' ? 0.53 : 0.85)
      if (!portrait) {
        const f: Frame = { t, dt, still, film: false, camera, options }
        content.update(f)
        portal.position.x = atlas ? 1.31 : 0.93
        portal.position.y = 1.53
        portal.scale.setScalar(0.94)
        stars[2]!.object.position.set(-0.35, 1.49 + Math.sin(t * 1.82) * 0.08, 3.22)
        stars[1]!.object.position.x = 2.66
        stars[1]!.object.position.y = 1.33 + Math.sin(t * 1.34) * 0.09
        hero.scale.setScalar(atlas ? (aspect < 0.85 ? 1.4 : 1.17) : end ? 1.08 : 1.32)
        if (atlas) {
          stars[0]!.object.position.set(-3.18, 2.17 + 0.07 * Math.sin(t * 1.4), 0.8)
          stars[1]!.object.position.x = 3.03
          stars[1]!.object.position.y += 0.32
          stars[2]!.object.position.set(-0.87, 0.91 + 0.07 * Math.sin(t * 1.9), 2.26)
        }
      }
      const anchor = portrait ? stand : hero
      anchor.getWorldPosition(look)
      const turn = Math.atan2(camera.position.x - look.x, camera.position.z - look.z)
      return { camera, anchor, turn, portal }
    }
    return {
      scope,
      island,
      palette,
      update,
      shadow: profile.shadow,
      activate: (t: number) => content.act?.('portal', t),
    }
  } catch (e) {
    scope.dispose()
    throw e
  }
}
