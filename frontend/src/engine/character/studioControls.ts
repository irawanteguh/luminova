import type { LightSettings } from '../lighting/rig'
import type { Clip } from './config'
import type { FaceInput } from './face'
import type { View } from './timeline'

export const initialControls = {
  clip: 'Idle' as Clip,
  loop: false,
  fade: 0.19,
  speed: 1,
  angle: 0,
  zoom: 1,
  view: 'Seluruh tubuh' as View,
  look: 'Character Studio' as LightSettings['look'],
  expression: 'Netral',
  intensity: 0.85,
  viseme: 'Diam',
  gaze: 'Kamera' as FaceInput['gaze'],
  blink: true,
  rig: false,
  world: false,
  duo: false,
  playId: 0,
  blinkId: 0,
  speakId: 0,
}
export type Controls = typeof initialControls
