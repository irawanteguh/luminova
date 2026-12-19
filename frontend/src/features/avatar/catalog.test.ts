import { expect, test } from 'vitest'
import cast from '../../../public/adventure/rig/cast.json'
import { acceptsAvatar, catalog, starter, surprise } from './catalog'

test('wardrobe combinations use released assets with compatible rig, materials and LODs', () => {
  const base = cast.assets.find((part) => part.id === 'base-0')!
  expect(cast.skeleton).toBe(catalog.rigVersion)
  for (const [kind, indices] of Object.entries(catalog.models))
    for (const index of indices) {
      const part = cast.assets.find((part) => part.id === kind + '-' + index)!
      expect(part).toBeDefined()
      for (const lod of ['low', 'medium', 'high'] as const) {
        expect(part.lod[lod].materials.length).toBeGreaterThan(0)
        expect(part.lod[lod].file).toBe(part.id + '-' + lod + '.glb')
        if (!part.socket) expect(part.lod[lod].bind).toBe(base.lod[lod].bind)
        else expect(cast.sockets).toHaveProperty(part.socket)
      }
    }
  let valid = 0
  for (const hair of catalog.models.hair)
    for (const outfit of catalog.models.outfit)
      for (const shoes of catalog.models.shoes)
        for (const trim of [[], ...catalog.models.trim.map((i) => [i])]) {
          if (acceptsAvatar({ ...starter, hair, outfit, shoes, trim })) valid++
        }
  expect(valid).toBe(66)
  for (let seed = 1; seed <= 1000; seed++) expect(acceptsAvatar(surprise(seed))).toBe(true)
})
