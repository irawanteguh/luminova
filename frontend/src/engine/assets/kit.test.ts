import { expect, it, vi } from 'vitest'
import { AnimationClip, Group, Mesh } from 'three'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { Resources } from '../scene/resources'
import { KitCache, manifest, models } from './kit'
it('berbagi GLB sampai pemilik terakhir melepaskan aset', async () => {
  const scene = new Group(),
    clip = new AnimationClip()
  models.forEach((name) => {
    const m = new Mesh()
    m.name = name
    scene.add(m)
  })
  const spy = vi.spyOn((scene.children[0] as Mesh).geometry, 'dispose')
  const load = vi.fn(async () => ({ gltf: { scene } as GLTF, clip, bytes: 140, loadMs: 3 }))
  const cache = new KitCache(load),
    a = new Resources(),
    b = new Resources(),
    signal = new AbortController().signal
  const [x, y] = await Promise.all([cache.preload(a, signal), cache.preload(b, signal)])
  expect(manifest.spark.url).toContain('v1.glb')
  expect(load).toHaveBeenCalledTimes(1)
  expect(x.clone('Star')).not.toBe(y.clone('Star'))
  a.dispose()
  expect(spy).not.toHaveBeenCalled()
  b.dispose()
  expect(spy).toHaveBeenCalledOnce()
})
