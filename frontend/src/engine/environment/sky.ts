import * as T from 'three'
import type { Resources } from '../scene/resources'
import type { looks } from '../lighting/rig'
import { batch, group, mesh } from './forms'
import { seeded } from '../scene/registry'

export function atmosphere(
  scope: Resources,
  detail: number,
  safe: boolean,
  island: boolean,
  seed = 480,
) {
  const top = new T.Color(),
    horizon = new T.Color()
  const skyMaterial = safe
    ? new T.MeshBasicMaterial({ color: top, side: T.BackSide })
    : new T.ShaderMaterial({
        uniforms: { topColor: { value: top }, lowColor: { value: horizon } },
        vertexShader: `varying vec2 pt;
 void main(){pt=uv;gl_Position=vec4(position.xy,1.,1.);}`,
        fragmentShader: `varying vec2 pt;uniform vec3 topColor,lowColor;
 void main(){
 vec3 c=mix(lowColor,topColor,smoothstep(.27,1.06,pt.y));
 c=mix(c,topColor*.78+vec3(.18,.06,.29),.62*(1.-smoothstep(0.,.34,pt.y)));
 c+=.11*pow(max(0.,1.-length(pt-vec2(.22,.73))),5.);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
      })
  skyMaterial.depthWrite = false
  skyMaterial.toneMapped = false
  const sky = mesh(
    scope.root,
    safe ? new T.SphereGeometry(95, 16, 8) : new T.PlaneGeometry(2, 2),
    skyMaterial,
    [0, 0, 0],
    undefined,
    false,
  )
  sky.frustumCulled = false
  sky.renderOrder = -100
  const fog = new T.Fog(0xffffff, 16, 41)
  const layers: T.Group[] = []
  if (island) {
    const rand = seeded(seed),
      puff = scope.keep(new T.SphereGeometry(1, 12 + detail * 3, 9))
    const white = scope.keep(
      new T.MeshStandardMaterial({ roughness: 1, emissive: '#ebe6ff', emissiveIntensity: 0.32 }),
    )
    for (let side = 0; side < 2; side++) {
      const cloud = group(scope.root)
      layers.push(cloud)
      const add = batch(cloud, puff, white, 96, false)
      for (let i = 0; i < 10; i++) {
        const x = (i % 2 ? 1 : -1) * (6.8 + rand() * 9),
          y = i < 3 ? 0.6 + rand() * 2.4 : -6.4 + rand() * 3,
          z = 1 - rand() * 13,
          s = 0.66 + rand() * 1.26
        for (let j = -2; j <= 2; j++) {
          const r = s * (1 - 0.26 * Math.abs(j)) * (0.8 + 0.35 * rand())
          add(
            [x + j * s * 0.78, y + r * 0.46, z + rand() * 0.65],
            [r * 1.26, r * 0.86, r],
            '#fffaff',
          )
        }
      }
    }
    const peaks = batch(scope.root, puff, new T.MeshBasicMaterial(), 28, false)
    for (let i = 0; i < 25; i++)
      peaks(
        [(rand() - 0.5) * 60, -10, -12 - rand() * 8],
        [3 + rand() * 2, 3.5 + rand() * 4.6, 4],
        i % 2 ? '#7fc6eb' : '#979de4',
      )
  }
  return (
    scene: T.Scene,
    look: (typeof looks)[keyof typeof looks],
    t: number,
    clear: boolean,
    distance: number,
  ) => {
    top.set(look.sky)
    horizon.set(look.horizon)
    fog.color.copy(horizon)
    fog.near = distance + 3.8
    fog.far = distance + 24
    if (skyMaterial instanceof T.MeshBasicMaterial) skyMaterial.color.copy(horizon)
    sky.visible = !clear
    scene.fog = island ? fog : null
    for (const [i, layer] of layers.entries()) {
      layer.position.x = Math.sin(t * 0.085 + i * 3) * 1.22
      layer.position.y = Math.cos(0.15 * t + i) * 0.19
    }
  }
}
