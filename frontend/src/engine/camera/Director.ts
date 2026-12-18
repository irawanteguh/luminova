import {
  CatmullRomCurve3,
  MathUtils,
  OrthographicCamera,
  PerspectiveCamera,
  Vector3,
} from 'three'
import { cutLength } from '../scene/registry'
export const presets = {
  Panorama: [2.6, 4.45, 12.4, 0, 0.04, 0],
  Hero: [-2.5, 3.6, 11, 0, 0.45, 0],
  Gerbang: [1, 2.3, 7.6, 0.45, 1.38, -0.8],
  Permainan: [0.1, 7, 9, 0, 0.55, 0],
  Hadiah: [1.9, 2.6, 6.9, 0, 1.1, 0],
  Studio: [2.1, 2, 6.7, 0, 0.68, 0],
  'Seluruh objek': [0, 1.45, 5, 0, 0.85, 0],
  Detail: [0.4, 1.55, 3.4, 0, 1.1, 0],
  Kostum: [-2.5, 1.5, 4.8, 0, 0.75, 0],
  'Ruang fisika': [3, 4.8, 11, 0, 1, 0],
  'Air terjun': [-3.4, 1.45, 8.8, -1.25, -0.6, 2.25],
} as const
export type Preset = keyof typeof presets
export const cameraModes = [
  'Perspektif',
  'Ortografis',
  'Orbit',
  'Ikuti',
  'Lintasan',
  'Pratinjau',
  'Panorama',
  'Permainan',
  'Tetap',
] as const
export type Lens = {
  frame?: readonly [number, number, number, number, number, number]
  mode: (typeof cameraModes)[number]
  preset: Preset
  yaw: number
  pitch: number
  zoom: number
  truck: number
  crane: number
  pan: number
  dolly: number
}
export function lens(preset: string): Lens {
  return {
    mode: 'Perspektif',
    preset: Object.hasOwn(presets, preset) ? (preset as Preset) : 'Panorama',
    yaw: 0,
    pitch: 0,
    zoom: 1,
    truck: 0,
    crane: 0,
    pan: 0,
    dolly: 0,
  }
}
export const shotPath = new CatmullRomCurve3([
  new Vector3(-5, 5.65, 16),
  new Vector3(-2.7, 4.45, 13.4),
  new Vector3(1.3, 3.95, 11.5),
  new Vector3(1.4, 2.6, 8.3),
  new Vector3(0.82, 2.15, 7.55),
  new Vector3(2.6, 4.45, 12.4),
])
export class Director {
  readonly perspective = new PerspectiveCamera(38, 1, 0.07, 120)
  readonly ortho = new OrthographicCamera(-6, 6, 4, -4, 0.07, 120)
  camera: PerspectiveCamera | OrthographicCamera = this.perspective
  private eye = new Vector3()
  private target = new Vector3()
  private desired = new Vector3()
  private focus = new Vector3()
  private started = false
  reset() {
    this.started = false
  }
  update(
    input: Lens,
    aspect: number,
    t: number,
    dt: number,
    still: boolean,
    film: boolean,
    tracking?: Vector3,
    paused = false,
  ) {
    if (paused && this.started) return this.camera
    const { mode } = input
    const preset =
      mode === 'Pratinjau'
        ? 'Seluruh objek'
        : mode === 'Panorama'
          ? 'Panorama'
          : mode === 'Permainan'
            ? 'Permainan'
            : input.preset
    const [x, y, z, a, b, c] = input.frame ?? presets[preset]
    const eye = this.desired.set(x, y, z),
      focus = this.focus.set(a, b, c)
    if (!still && (film || mode === 'Lintasan')) {
      const u = film ? Math.min(1, t / cutLength) : (1 - Math.cos(t * 0.32)) * 0.5
      shotPath.getPointAt(MathUtils.smoothstep(u, 0, 1), eye)
      const k = MathUtils.smoothstep(u, 0.24, 0.64) * (1 - MathUtils.smoothstep(u, 0.8, 1))
      focus.set(0.45 * k, 0.04 + k * 1.22, -0.85 * k)
    } else {
      if (mode === 'Ikuti' && tracking) focus.copy(tracking)
      if (mode !== 'Tetap') {
        eye
          .sub(focus)
          .applyAxisAngle(
            up,
            input.yaw + (mode === 'Orbit' && !still ? Math.sin(t * 0.34) * 0.4 : 0),
          )
        eye.y += input.pitch
        eye.multiplyScalar(Math.max(0.56, 1 + input.dolly))
        eye.add(focus)
        eye.x += input.truck
        focus.x += input.truck + input.pan
        eye.y += input.crane
        focus.y += input.crane
      }
    }
    const ratio = Math.max(1, (input.frame ? 0.68 : 1.105) / Math.max(0.32, aspect))
    eye.sub(focus).multiplyScalar(ratio).add(focus)
    const alpha = !this.started || still ? 1 : 1 - Math.exp(-5 * Math.min(0.06, dt))
    this.eye.lerp(eye, alpha)
    this.target.lerp(focus, alpha)
    this.started = true
    const height = 2 * Math.tan((19 * Math.PI) / 180) * this.eye.distanceTo(this.target)
    this.ortho.top = height / 2
    this.ortho.bottom = -height / 2
    this.ortho.right = (height * aspect) / 2
    this.ortho.left = -this.ortho.right
    this.perspective.aspect = aspect
    this.camera = mode === 'Ortografis' && !film ? this.ortho : this.perspective
    this.camera.position.copy(this.eye)
    this.camera.zoom = input.zoom
    this.camera.lookAt(this.target)
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    return this.camera
  }
}
const up = new Vector3(0, 1, 0)
