import { MathUtils, type Object3D } from 'three'
export function follow(body: Object3D) {
  let velocity = 0,
    lean = 0,
    height = 0
  return (t: number, dt: number, target: number, y: number, still: boolean) => {
    if (still) {
      body.scale.setScalar(1)
      body.rotation.set(0, target, 0)
      return
    }
    const step = Math.min(0.04, dt)
    velocity += ((target - lean) * 44 - velocity * 11) * step
    lean += velocity * step
    body.rotation.y = lean + 0.1 * Math.sin(t * 1.93)
    body.rotation.x = MathUtils.damp(
      body.rotation.x,
      Math.min(0.16, Math.max(-0.18, (y - height) * 3)),
      7,
      step,
    )
    height = y
    const breath = 0.022 * Math.sin(t * 2.1)
    const squash = 1 + breath + Math.min(0.15, y * 0.18) + Math.min(0, y) * 1.4
    body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash))
  }
}
