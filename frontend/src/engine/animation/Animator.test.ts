import { expect, it } from 'vitest'
import { Group } from 'three'
import { proxyMotion, type Pose } from './Animator'
it('interupsi, loop, crossfade dan kembali sesudah mendarat', () => {
  const states: Pose[] = [],
    root = new Group()
  const runtime = proxyMotion(root, (p) => states.push(p))
  runtime.play('Selected')
  runtime.play('Moving', true)
  for (let i = 0; i < 120; i++) runtime.update(1 / 60)
  expect(states.at(-1)).toBe('Moving')
  expect(root.position.x).toBeGreaterThan(0)
  runtime.play('Jumping', false, 0.12)
  for (let i = 0; i < 180; i++) runtime.update(1 / 60)
  expect(states.slice(-4)).toEqual(['Jumping', 'Landing', 'Returning', 'Idle'])
  runtime.dispose()
  expect(root.position.x).toBe(0)
})
