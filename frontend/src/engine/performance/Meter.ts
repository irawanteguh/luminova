import type { WebGLRenderer } from 'three'
import type { Quality } from '../rendering/config'
export function distribution(ms: number[]) {
  const sorted = [...ms].sort((a, b) => a - b)
  const at = (n: number) => sorted[Math.max(0, Math.ceil(sorted.length * n) - 1)] ?? 0
  const mean = ms.reduce((sum, n) => sum + n, 0) / ms.length
  return { fps: mean ? 1000 / mean : 0, p50: at(0.5), p95: at(0.95), p99: at(0.99) }
}
export class Meter {
  private frames: number[] = []
  private last = 0
  private since = 0
  private animation = 0
  private physics = 0
  reset() {
    this.last = 0
    this.since = 0
    this.frames = []
    this.animation = 0
    this.physics = 0
  }
  sample(
    renderer: WebGLRenderer,
    active: boolean,
    animation: number,
    physics: number,
    level: Quality,
  ) {
    const now = performance.now()
    if (!active) this.reset()
    if (this.last) {
      this.frames.push(now - this.last)
      this.animation += animation
      this.physics += physics
    }
    this.last = now
    if (!this.since) this.since = now
    if (active && now - this.since < 1000) return
    const { render, memory } = renderer.info,
      canvas = renderer.domElement,
      n = this.frames.length
    const snapshot = {
      ...distribution(this.frames),
      level,
      calls: render.calls,
      triangles: render.triangles,
      geometries: memory.geometries,
      textures: memory.textures,
      dpr: renderer.getPixelRatio(),
      width: canvas.width,
      height: canvas.height,
      frames: n,
      animation: n ? this.animation / n : animation,
      physics: n ? this.physics / n : physics,
    }
    this.reset()
    return snapshot
  }
}
export type Metrics = NonNullable<ReturnType<Meter['sample']>>
