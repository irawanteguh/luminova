import { MathUtils, type Mesh } from 'three'
import { seeded } from '../scene/registry'
import type { Lumi } from './config'
import presets from './presets.json'
type Weights = Record<string, number>
export const expressions: Record<string, Weights> = {
  Netral: {},
  Senang: { Smile: 0.61, CheekRaise: 0.32, BrowUp: 0.2 },
  'Senyum lebar': { Smile: 0.93, Open: 0.34, Squint: 0.3, CheekRaise: 0.5 },
  Penasaran: { BrowInner: 0.47, BrowUp: 0.36, Wide: 0.36, SmileLeft: 0.47 },
  Berpikir: { BrowInner: 0.6, Squint: 0.32, Closed: 0.54, SmileRight: 0.28 },
  Antusias: { BrowUp: 0.68, Open: 0.75, Smile: 0.52, Wide: 0.58 },
  Terkejut: { Round: 0.82, Open: 0.66, Wide: 0.77, BrowUp: 0.65 },
  Bangga: { SmileLeft: 0.56, SmileRight: 0.49, CheekRaise: 0.32, Squint: 0.38 },
  Murung: { BrowInner: 1, BrowDown: 0.24, Closed: 0.93, Round: 0.58, Squint: 0.22 },
  Bingung: { BrowInner: 0.48, SmileLeft: 0.44, Closed: 0.51, Wide: 0.22 },
  Fokus: { Closed: 0.66, BrowDown: 0.38, Squint: 0.18 },
  Semangat: { Smile: 0.64, Open: 0.37, BrowUp: 0.48, CheekRaise: 0.35 },
  Mengantuk: { BrowInner: 0.24, Squint: 0.92, Closed: 0.3, Round: 0.44 },
  'Coba lagi': { BrowInner: 0.38, Closed: 0.51, CheekPuff: 0.2 },
  Merayakan: { BrowUp: 0.59, Smile: 0.71, Open: 0.85, Squint: 0.16, CheekRaise: 0.48 },
}
export const visemes: Record<string, Weights> = {
  Diam: {},
  Tutup: { Closed: 0.95 },
  A: { Open: 0.78, JawOpen: 0.42 },
  E: { Open: 0.32, WideMouth: 0.53 },
  I: { WideMouth: 0.88, Closed: 0.42 },
  O: { Round: 0.78, Open: 0.77 },
  U: { Round: 1, Closed: 0.21 },
  'M/B/P': { Closed: 1 },
  'F/V': { Closed: 0.58, WideMouth: 0.3 },
  Lebar: { WideMouth: 1 },
  Bulat: { Round: 1 },
}
export const syllables = [
  'M/B/P',
  'A',
  'I',
  'Tutup',
  'Lebar',
  'U',
  'M/B/P',
  'I',
  'Tutup',
] as const
export const directions = ['Kamera', 'Kiri', 'Kanan', 'Atas', 'Bawah', 'Bintang'] as const
export type FaceInput = {
  expression: string
  intensity: number
  viseme: string
  gaze: (typeof directions)[number]
  blink: boolean
}
export function identity(c: Lumi): Weights {
  const f = presets.face[c.face]!
  return {
    ID_Chin: Math.max(c.chin, f.ID_Chin ?? 0),
    CheekPuff: Math.max(c.cheeks, f.CheekPuff ?? 0),
    ID_Spacing: Math.max(c.spacing, f.ID_Spacing ?? 0),
    ID_Nose: Math.max(c.nose, f.ID_Nose ?? 0),
    ID_Lips: Math.max(c.lips, f.ID_Lips ?? 0),
    ...presets.brow[c.brow],
    ...presets.eye[c.eye],
  }
}
export class FacialRig {
  private rand = seeded(7824)
  private blinkAt = 1.93
  private twice = false
  private frown = 0
  private lookX = 0
  private lookY = 0
  private targets: { name: string; array: number[]; index: number }[] = []
  readonly weights: Weights = {}
  constructor(meshes: Mesh[]) {
    for (const mesh of meshes) {
      const array = mesh.morphTargetInfluences
      if (!array) continue
      for (const [name, index] of Object.entries(mesh.morphTargetDictionary ?? {})) {
        this.targets.push({ name, index, array })
        this.weights[name] = 0
      }
    }
  }
  update(
    t: number,
    dt: number,
    c: Lumi,
    f: FaceInput,
    still: boolean,
    yaw: number,
    manualBlink: number,
  ) {
    const goal = identity(c)
    const expression = expressions[f.expression] ?? {}
    for (const [key, v] of Object.entries(expression))
      goal[key] = Math.max(goal[key] ?? 0, v * f.intensity)
    const speech = visemes[f.viseme]
    if (speech && f.viseme !== 'Diam') {
      for (const key of ['Smile', 'Open', 'Closed', 'Round', 'WideMouth', 'JawOpen'])
        goal[key] = 0
      Object.assign(goal, speech)
    }
    if (t > this.blinkAt + (this.twice ? 0.55 : 0.24)) {
      this.blinkAt = t + 2.1 + this.rand() * 2.8
      this.twice = this.rand() < 0.28
    }
    const blink = (since: number) =>
      1 - MathUtils.smoothstep(Math.abs(since - 0.104), 0.024, 0.102)
    const w = still
      ? 0
      : Math.max(
          f.blink ? blink(t - this.blinkAt) : 0,
          f.blink && this.twice ? blink(t - this.blinkAt - 0.295) : 0,
          blink(t - manualBlink),
        )
    goal.Blink_L = goal.Blink_R = w
    const dx =
      f.gaze === 'Kiri'
        ? -1
        : f.gaze === 'Kanan'
          ? 1
          : f.gaze === 'Bintang'
            ? 0.76
            : MathUtils.clamp(-Math.sin(yaw) * 1.1, -1, 1)
    const dy =
      f.gaze === 'Atas' ? 1 : f.gaze === 'Bawah' ? -1 : f.gaze === 'Bintang' ? 0.65 : 0.08
    const alpha = still || !dt ? 1 : 1 - Math.exp(-dt * 13)
    this.lookX = MathUtils.lerp(this.lookX, dx + (still ? 0 : 0.13 * Math.sin(t * 1.54)), alpha)
    this.lookY = MathUtils.lerp(this.lookY, dy + (still ? 0 : 0.09 * Math.cos(t * 1.04)), alpha)
    goal.LookLeft = Math.max(0, -this.lookX)
    goal.LookRight = Math.max(0, this.lookX)
    goal.LookUp = Math.max(0, this.lookY)
    goal.LookDown = Math.max(0, -this.lookY)
    for (const k in this.weights) {
      const value = MathUtils.clamp(goal[k] ?? 0, 0, 1)
      const lid = k.startsWith('Blink')
      const eyes = k.startsWith('Look') || ['Squint', 'Wide', 'ID_Eye'].includes(k)
      this.weights[k] = lid
        ? w
        : MathUtils.lerp(this.weights[k]!, value, alpha) * (eyes ? 1 - w : 1)
    }
    // Reverse the two mouth-corner offsets without changing lip width or speech.
    this.frown = MathUtils.lerp(
      this.frown,
      f.expression === 'Murung' && f.viseme === 'Diam' ? f.intensity * 2 : 0,
      alpha,
    )
    for (const target of this.targets) {
      const corner = target.name === 'SmileLeft' || target.name === 'SmileRight'
      target.array[target.index] = this.weights[target.name]! - (corner ? this.frown : 0)
    }
  }
  dispose() {
    this.targets.length = 0
  }
}
