// @vitest-environment node
import { it, expect } from 'vitest'
import { Ray, Vector3 } from 'three'
import { initialize, sandbox } from './sandbox'
import { Resources } from '../scene/resources'
it('Rapier melintasi sensor, memantul dan dapat dipilih melalui ray', async () => {
  await initialize()
  const r = new Resources(),
    sim = sandbox(r, 1)
  const cfg = { gravity: 9.81, bounce: 0.85, friction: 0.48 }
  for (let i = 0; i < 70; i++) sim.update(1 / 60, cfg)
  expect(sim.hits).toBeGreaterThan(0)
  expect(sim.collected).toBe(true)
  expect(sim.ball.position.y).toBeGreaterThan(0.46)
  sim.reset()
  sim.update(1 / 60, cfg)
  expect(sim.collected).toBe(false)
  expect(sim.pick(new Ray(new Vector3(-1.4, 6, 0), new Vector3(0, -1, 0)))).toBe(true)
  sim.push()
  sim.update(0.1, cfg)
  expect(sim.ball.position.x).toBeGreaterThan(-1.4)
  expect(r.dispose().tasks).toBe(1)
})
