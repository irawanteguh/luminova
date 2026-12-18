import { it, expect } from 'vitest'
import { dpr, Adaptive } from './profiles'
import { distribution } from '../performance/Meter'
it('mempertahankan kualitas saat sampel terpencil dan selama cooldown', () => {
  const auto = new Adaptive()
  expect(dpr('Rendah', 3, 1)).toBeLessThan(1)
  expect(distribution([10, 13, 25, 26, 28]).p95).toBe(28)
  for (let i = 0; i < 3; i++) expect(auto.sample(i * 1000, 50, 'Tinggi')).toBe('Tinggi')
  expect(auto.sample(4000, 50, 'Tinggi')).toBe('Sedang')
  expect(auto.sample(5000, 55, 'Sedang')).toBe('Sedang')
})
