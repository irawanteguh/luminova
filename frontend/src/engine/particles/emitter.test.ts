import { it, expect } from 'vitest'
import { PerspectiveCamera } from 'three'
import { emitter, particles } from './emitter'
import { Resources } from '../scene/resources'
import { effectAt } from '../effects/effects'
it('membatasi instans, mengakhiri burst, melepaskan sprite dan pool', () => {
  expect(Object.keys(particles)).toHaveLength(13)
  const scope = new Resources(),
    e = emitter(scope, scope.root, 'Hadiah', 20, [0, 0, 0], 1, true)
  const camera = new PerspectiveCamera()
  e.fire(0)
  e.update(0.5, 0.5, camera)
  expect(e.pool.count).toBe(10)
  e.update(4, 1, camera)
  expect(e.pool.visible).toBe(false)
  expect(scope.dispose()).toMatchObject({ instances: 1, texture: 1 })
  expect(effectAt('Tutup portal', 3).scale).toBe(0)
  expect(effectAt('Buka portal', 3).scale).toBe(1)
})
