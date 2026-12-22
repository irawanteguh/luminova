import { test, expect } from 'vitest'
import { fits } from './battleRules'
import bank from '../../../../backend/app/Learning/math-cards.json'
import extras from '../../../../backend/app/Learning/math-battle-extra.json'
test('all 20 battle topics have 15 different questions and unambiguous answers', () => {
  for (const [i, rows] of bank.entries()) {
    const all = rows.concat(extras[i]!)
    expect(all).toHaveLength(15)
    expect(new Set(all.map(([q]) => q)).size).toBe(15)
    for (let start = 0; start < 15; start += 5) {
      const set = all.slice(start, start + 5)
      for (const [question, answer] of set) {
        expect(
          set.filter(([, a]) => fits(question!, a!)).map(([, a]) => a),
          question,
        ).toEqual([answer])
      }
    }
  }
})
