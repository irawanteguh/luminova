import { it, expect } from 'vitest'
import { Group, Mesh, BoxGeometry, MeshBasicMaterial, Texture } from 'three'
import { labs, scenes, seeded, SceneManager } from './registry'
import { Resources } from './resources'
import { Director, lens, presets } from '../camera/Director'
it('mendaftarkan 16 konfigurasi dan seed yang dapat diulang', () => {
  expect(labs).toHaveLength(16)
  expect(labs.every((k) => Object.hasOwn(presets, scenes[k].camera))).toBe(true)
  expect(seeded(27)()).toEqual(seeded(27)())
})
it('pergantian cepat hanya mengaktifkan hasil terakhir', async () => {
  const m = new SceneManager<Resources>()
  const first = new Resources(),
    last = new Resources()
  first.root.add(new Group())
  const late = m.activate(async () => first)
  await m.activate(async () => last)
  await late
  expect(first.root.children).toHaveLength(0)
  expect(m.active).toBe(last)
  m.deactivate()
})
it('disposal unik dan idempoten', () => {
  const scope = new Resources()
  const m = new Mesh(new BoxGeometry(), new MeshBasicMaterial({ map: new Texture() }))
  scope.root.add(m, m.clone())
  expect(scope.dispose()).toMatchObject({ material: 1, texture: 1, geometry: 1 })
  expect(scope.dispose()).toBe(scope.dispose())
})
it('perspektif menyesuaikan framing dan reduced motion menghentikan spline', () => {
  const d = new Director(),
    l = lens('Panorama')
  const p = d.update(l, 2, 1, 0.016, true, true).position.clone()
  expect(d.update(l, 2, 8, 0.016, true, true).position.equals(p)).toBe(true)
  expect(d.update(l, 0.7, 8, 0.016, true, true).position.length()).toBeGreaterThan(p.length())
  l.mode = 'Ortografis'
  expect(d.update(l, 2, 0, 0, true, false).type).toBe('OrthographicCamera')
})
