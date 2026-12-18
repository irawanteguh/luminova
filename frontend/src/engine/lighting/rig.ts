import * as T from 'three'
import type { Resources } from '../scene/resources'
const light = (
  sky: string,
  horizon: string,
  bounce: string,
  key: string,
  rim: string,
  power: number,
) => ({ sky, horizon, bounce, key, rim, power })
export const looks = {
  'Magical Morning': light('#4aacef', '#c7f2ff', '#ffe2d7', '#fff1d4', '#ffefbc', 2.25),
  'Sunny Adventure': light('#308cfa', '#9de5ff', '#faeabf', '#fff3d9', '#bbf8ff', 2.65),
  'Golden Hour': light('#9970d3', '#ffd19d', '#ffc5ae', '#ffcb88', '#ff8c62', 2.6),
  'Enchanted Forest': light('#308596', '#bcffe6', '#bae7e3', '#fff6c5', '#56fbc2', 2.05),
  'Dreamy Twilight': light('#5346c1', '#f9aaee', '#cbb0ff', '#ffddb8', '#ff9ed2', 1.95),
  'Magical Night': light('#272665', '#776bd9', '#b6b8ff', '#b1d4ff', '#ff98de', 1.5),
  'Character Studio': light('#8477ee', '#e8e3ff', '#ffdecf', '#fff3e8', '#a3e6ff', 2.25),
  'Reward Celebration': light('#e7849d', '#fff1b1', '#ffe7b8', '#ffed97', '#ffbefd', 2.55),
  'Coding City': light('#383e96', '#6bdce1', '#aba8ff', '#9ff6ff', '#ff9cd9', 1.95),
}
export type LightSettings = {
  look: keyof typeof looks
  sun: number
  azimuth: number
  ambient: number
  shadow: number
}
export function rig(scope: Resources, range: number) {
  const key = new T.DirectionalLight(),
    fill = new T.HemisphereLight(),
    rim = new T.DirectionalLight(),
    glow = new T.PointLight('#bb81ff', 3, 5),
    soft = new T.AmbientLight(0xfff6ff, 0.35)
  const spot = new T.SpotLight(0xe7fcff, 12, 12, 0.65, 0.7)
  spot.position.set(2, 4, 3)
  rim.position.set(1, 4, -6)
  glow.position.set(0.4, 1.8, 0)
  scope.root.add(key, fill, rim, soft, glow, spot)
  Object.assign(key.shadow.camera, {
    left: -range,
    right: range,
    bottom: -range,
    top: range,
    near: 0.1,
    far: 30,
  })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.024
  key.shadow.bias = -0.0003
  key.shadow.radius = 3
  return (s: LightSettings, time: number) => {
    const l = looks[s.look]
    key.color.set(l.key)
    key.intensity = l.power * s.sun
    key.position.set(Math.sin(s.azimuth) * 8, 9, Math.cos(s.azimuth) * 8)
    key.castShadow = s.shadow > 0
    if (s.shadow && key.shadow.mapSize.x !== s.shadow) {
      key.shadow.map?.dispose()
      key.shadow.map = null
      key.shadow.mapSize.setScalar(s.shadow)
    }
    fill.color.set(l.horizon)
    fill.groundColor.set(l.bounce)
    fill.intensity = 1.45 * s.ambient
    rim.color.set(l.rim)
    rim.intensity = 1.6 * s.sun
    glow.intensity = (1.6 + 0.45 * Math.sin(time * 1.7)) * s.sun
    spot.visible = s.look === 'Character Studio'
    return l
  }
}
