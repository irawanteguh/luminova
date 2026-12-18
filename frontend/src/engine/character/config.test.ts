import { describe, it, expect } from 'vitest'
import { bloom, orbit, parseConfig, randomLumi, selected, compatible } from './config'
describe('Lumi v1', () => {
  it('merekonstruksi variasi sama dari seed dan JSON', () => {
    for (let i = 0; i < 100; i++) {
      const c = randomLumi(i)
      expect(parseConfig(JSON.stringify(c))).toEqual(randomLumi(i))
      expect(compatible(c)).toBe(true)
    }
    expect(selected(bloom)).not.toEqual(selected(orbit))
  })
  it.each([
    { schema: 2 },
    { body: 5 },
    { hair: -1 },
    { chin: 1.01 },
    { spacing: null },
    { trim: [2, 2] },
    { trim: [1], outfit: 3 },
    { url: 'x' },
    { base: 'unknown' },
  ])('menolak impor %j', (edit) => {
    expect(() => parseConfig(JSON.stringify({ ...orbit, ...edit }))).toThrow()
  })
})
