import { quality, type Quality } from './config'
export const profiles = {
  Rendah: {
    detail: 0,
    shadow: 0,
    range: 5,
    budget: 60,
    texture: 32,
    msaa: false,
    post: false,
    scale: 0.86,
  },
  Sedang: {
    detail: 1,
    shadow: 512,
    range: 6,
    budget: 128,
    texture: 64,
    msaa: true,
    post: false,
    scale: 1,
  },
  Tinggi: {
    detail: 2,
    shadow: 1024,
    range: 7,
    budget: 224,
    texture: 128,
    msaa: true,
    post: true,
    scale: 1,
  },
}
export type Profile = (typeof profiles)[Quality]
export function initialQuality(level: Quality, coarse: boolean, ratio: number): Quality {
  if (!coarse || level === 'Rendah') return level
  return ratio > 1 ? 'Rendah' : 'Sedang'
}
export function dpr(level: Quality, device: number, scale: number) {
  return Math.max(0.5, Math.min(device, quality[level]) * scale * profiles[level].scale)
}
export class Adaptive {
  private slow = 0
  private changed = -Infinity
  sample(now: number, p95: number, level: Quality) {
    if (now - this.changed < 12000) return level
    this.slow = p95 > 34 ? this.slow + 1 : 0
    if (this.slow < 4) return level
    this.slow = 0
    this.changed = now
    return level === 'Tinggi' ? 'Sedang' : 'Rendah'
  }
}
