import * as T from 'three'
import { seeded } from '../scene/registry'
import type { Resources } from '../scene/resources'
import type { Triple } from '../environment/forms'
const recipe = (
  color: string,
  shape: 'spark' | 'dot' | 'star' | 'strip' | 'ring',
  life: number,
  size: number,
  rise: number,
  gravity: number,
  spread: number,
) => ({ color, shape, life, size, rise, gravity, spread })
export const particles = {
  Kilau: recipe('#fffbb8', 'spark', 2, 0.16, 0.55, 0, 0.65),
  Bintang: recipe('#ffd545', 'star', 3, 0.23, 0.8, 0.32, 0.49),
  Debu: recipe('#ffefd4', 'dot', 4, 0.058, 0.21, 0, 0.42),
  'Kunang-kunang': recipe('#ffff71', 'dot', 3, 0.081, 0.34, 0, 0.54),
  Daun: recipe('#a1eb62', 'strip', 4, 0.19, 0.5, 0.6, 0.4),
  Gelembung: recipe('#aff9ff', 'ring', 3, 0.22, 0.86, 0, 0.38),
  Konfeti: recipe('#fc8695', 'strip', 2.4, 0.18, 2.22, 2.8, 1.45),
  Percikan: recipe('#ebffff', 'dot', 0.88, 0.09, 0.93, 2.6, 0.67),
  Portal: recipe('#dbb2ff', 'spark', 1.8, 0.16, 0.69, 0, 0.88),
  Hadiah: recipe('#ffe647', 'star', 1.6, 0.19, 1.85, 2.6, 1.28),
  Koin: recipe('#ffba24', 'ring', 1.9, 0.17, 1.72, 2.1, 1.2),
  Kristal: recipe('#58efff', 'spark', 2.3, 0.14, 0.72, 0.3, 0.62),
  Serbuk: recipe('#fffac2', 'dot', 4, 0.066, 0.18, 0.04, 0.59),
}
export type Particle = keyof typeof particles
function sprite(shape: (typeof particles)[Particle]['shape']) {
  const bytes = new Uint8Array(32 * 32 * 4)
  for (let i = 0; i < 1024; i++) {
    const x = (i % 32) - 15.5,
      y = Math.floor(i / 32) - 15.5,
      r = Math.hypot(x, y),
      a = Math.atan2(x, -y)
    const radius =
      shape === 'strip'
        ? Math.abs(x) < 5
          ? 15
          : 0
        : shape === 'star'
          ? 10 + 4.5 * Math.cos(5 * a)
          : shape === 'spark'
            ? 14 / (1 + Math.abs(x * y) * 0.19)
            : 14
    const alpha =
      shape === 'ring'
        ? 1 - Math.min(1, Math.abs(r - 12) / 2.8)
        : T.MathUtils.clamp((radius - r) / (shape === 'dot' ? 7 : 1.6), 0, 1)
    bytes.set([255, 255, 255, Math.round(255 * alpha)], 4 * i)
  }
  const map = new T.DataTexture(bytes, 32, 32)
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
export function emitter(
  scope: Resources,
  parent: T.Object3D,
  name: Particle,
  count: number,
  at: Triple,
  range: number,
  burst = false,
) {
  const p = particles[name],
    rand = seeded(90 + count)
  const mat = new T.MeshBasicMaterial({
    map: sprite(p.shape),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute float fade; varying float lifeFade;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n lifeFade=fade;',
      )
    shader.fragmentShader =
      'varying float lifeFade;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\n diffuseColor.a*=lifeFade;',
      )
  }
  const geo = new T.PlaneGeometry(),
    opacity = new T.InstancedBufferAttribute(new Float32Array(count), 1)
  geo.setAttribute('fade', opacity)
  const pool = new T.InstancedMesh(geo, mat, count)
  pool.frustumCulled = false
  pool.renderOrder = 4
  pool.position.set(...at)
  parent.add(pool)
  const slots = Array.from({ length: count }, () => ({
    x: (rand() - 0.5) * range,
    y: rand() * range * 0.45,
    z: (rand() - 0.5) * range,
    offset: rand(),
    angle: rand() * Math.PI * 2,
    v: 0.28 + rand() * 0.72,
  }))
  const from = new T.Color(p.color),
    to = new T.Color('#fff9ef'),
    color = new T.Color(),
    tmp = new T.Object3D(),
    inv = new T.Quaternion()
  let start = burst ? Infinity : 0
  function update(t: number, density: number, camera: T.Camera) {
    pool.count = Math.round(T.MathUtils.clamp(density, 0, 1) * count)
    pool.visible = pool.count > 0 && (!burst || (t >= start && t < start + p.life))
    if (!pool.visible) return
    pool.getWorldQuaternion(inv).invert().multiply(camera.quaternion)
    for (let i = 0; i < pool.count; i++) {
      const s = slots[i]!,
        u = burst ? (t - start) / p.life : (t / p.life + s.offset) % 1
      const dt = u * p.life,
        r = dt * p.spread * s.v,
        fade = Math.sin(u * Math.PI)
      tmp.position.set(
        s.x + Math.cos(s.angle) * r,
        s.y + p.rise * (s.v + 0.5) * dt - 0.5 * p.gravity * dt * dt,
        s.z + Math.sin(s.angle) * r,
      )
      tmp.quaternion.copy(inv)
      tmp.rotateZ(s.angle + dt * s.v * 2)
      tmp.scale.setScalar(p.size * (0.55 + s.v) * (0.38 + fade * 0.62))
      tmp.updateMatrix()
      pool.setMatrixAt(i, tmp.matrix)
      pool.setColorAt(i, color.copy(from).lerp(to, u * 0.85))
      opacity.setX(i, fade)
    }
    opacity.needsUpdate = pool.instanceMatrix.needsUpdate = true
    if (pool.instanceColor) pool.instanceColor.needsUpdate = true
  }
  scope.finally(() => {
    slots.length = 0
  })
  return {
    pool,
    update,
    fire(t: number) {
      start = t
    },
  }
}
