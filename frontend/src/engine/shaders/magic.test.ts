import { expect, it } from 'vitest'
import { Resources } from '../scene/resources'
import { looks, rig } from '../lighting/rig'
import { surfaces, surface, type Surface } from '../materials/library'
import { spells, shaders } from './magic'
it('memisahkan material standar dan uniform bersama, termasuk jalur aman', () => {
  const r = new Resources(),
    update = rig(r, 8)
  for (const look of Object.keys(looks) as (keyof typeof looks)[])
    expect(update({ look, shadow: 512, sun: 1, ambient: 1, azimuth: 1 }, 0)).toBe(looks[look])
  for (const name of Object.keys(surfaces) as Surface[])
    expect(r.keep(surface(name)).roughness).toBeGreaterThan(0)
  for (const safe of [false, true]) {
    const bank = shaders(r, 1, safe)
    for (const name of spells)
      expect(bank.create(name, '#ffffff').type).toBe(
        safe ? 'MeshStandardMaterial' : 'ShaderMaterial',
      )
  }
  expect(r.dispose().material).toBe(45)
})
