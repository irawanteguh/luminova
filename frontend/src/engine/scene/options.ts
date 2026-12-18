import { lens } from '../camera/Director'
import { scenes, type Lab } from './registry'
import type { Pose } from '../animation/Animator'
import type { Model } from '../assets/kit'
import type { Action, Zone } from '../interaction/picking'
import type { LightSettings } from '../lighting/rig'
import type { Surface } from '../materials/library'
import type { Particle } from '../particles/emitter'
import type { Effect } from '../effects/effects'
import type { Spell } from '../shaders/magic'
import type { mappings } from '../rendering/finish'
import type { Camera, Object3D, Ray } from 'three'
export function defaults(lab: Lab) {
  const scene = scenes[lab]
  return {
    lens: lens(scene.camera),
    look: scene.light as LightSettings['look'],
    sun: 1,
    azimuth: -0.76,
    ambient: 1,
    shadow: -1,
    aa: 'Profil',
    post: 'Profil',
    clear: false,
    tone: 'Asli' as keyof typeof mappings,
    scale: 1,
    safe: false,
    material: 'Plastik lembut' as Surface,
    roughness: 0.31,
    metalness: 0,
    emission: 0,
    shader: 'Portal' as Spell,
    model: 'Star' as Model,
    particle: 'Bintang' as Particle,
    effect: 'Buka portal' as Effect,
    pose: 'Idle' as Pose,
    fade: 0.18,
    loop: false,
    gravity: 9.81,
    bounce: 0.8,
    friction: 0.45,
    turn: 0,
    speed: 1,
    density: 0.86,
    power: 1,
    seed: 318,
    revision: 0,
  }
}
export type Options = ReturnType<typeof defaults>
export type Frame = {
  t: number
  dt: number
  still: boolean
  film: boolean
  camera: Camera
  options: Options
}
export type Content = {
  zones: Zone[]
  focus?: Object3D
  rotate?: Object3D
  pick?: (ray: Ray) => boolean
  update: (frame: Frame) => void
  act?: (action: Action, t: number) => void
  hover?: (zone?: Zone) => void
  status?: () => string
}
