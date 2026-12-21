import {
  CylinderGeometry,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Camera,
} from 'three'
import { Resources } from '@/engine/scene/resources'
import { group, mesh, batch } from '@/engine/environment/forms'
import { surface } from '@/engine/materials/library'
import { lights, type GardenPlay } from './learning'

export function lanternScene(low: boolean) {
  const scope = new Resources()
  const root = scope.root
  const lamp = group(root, [0.54, 0.13, 0])
  const brass = surface('Plastik lembut', '#ffbf54')
  const trim = surface('Plastik lembut', '#673971')
  const sphere = new SphereGeometry(1, low ? 14 : 24, low ? 10 : 16)
  const glass = new MeshBasicMaterial()
  mesh(lamp, sphere, glass, [0, 0, 0], [0.158, 0.187, 0.158])
  const cap = new CylinderGeometry(0.086, 0.196, 0.09, 8)
  mesh(lamp, cap, brass, [0, 0.16, 0])
  mesh(lamp, cap, trim, [0, -0.16, 0]).rotation.z = Math.PI
  mesh(lamp, new TorusGeometry(0.065, 0.014, 8, 24), brass, [0, 0.247, 0])
  const rim = new TorusGeometry(0.165, 0.014, 8, 32)
  if (!low)
    for (const y of [-0.115, 0.115]) mesh(lamp, rim, trim, [0, y, 0]).rotation.x = Math.PI / 2
  const spark = new MeshBasicMaterial({ color: '#fff4b2' })
  const particles = new InstancedMesh(new SphereGeometry(0.013, 6, 4), spark, 16)
  const transform = new Matrix4()
  particles.frustumCulled = false
  lamp.add(particles)
  root.traverse((node) => {
    node.castShadow = false
    node.receiveShadow = false
  })
  const petals = batch(root, new SphereGeometry(1, 8, 6), new MeshBasicMaterial(), 36, false)
  for (let i = 0; i < 6; i++) {
    const x = -0.81 + i * 0.136,
      y = -0.52 + 0.055 * Math.sin(4 * i)
    for (let k = 0; k < 5; k++) {
      const angle = (k * Math.PI * 2) / 5
      petals(
        [x + 0.052 * Math.sin(angle), y + 0.052 * Math.cos(angle), 0],
        [0.028, 0.046, 0.02],
        i % 2 ? '#fff0f6' : '#d4adff',
        [0, 0, -angle],
      )
    }
    petals([x, y, 0.03], [0.034, 0.034, 0.026], '#ffba25')
  }
  const bulbs = Array.from({ length: 3 }, () => {
    const mat = new MeshBasicMaterial()
    const bulb = mesh(root, sphere, mat, [0, 0, 0], [0.111, 0.111, 0.111], false)
    if (!low)
      mesh(
        bulb,
        sphere,
        new MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.82 }),
        [-0.29, 0.34, 0.88],
        [0.2, 0.2, 0.09],
        false,
      )
    const ring = mesh(bulb, rim, spark, [0, 0, 0], [7.4, 7.4, 7.4], false)
    return { mat, bulb, ring }
  })
  const origin = new Vector3()
  let previous = '',
    start = 0
  function update(camera: Camera, game: GardenPlay, t: number, active: boolean) {
    const scale = 1 / camera.projectionMatrix.elements[5]!
    root.position.copy(origin.set(0, 0, -2).applyMatrix4(camera.matrixWorld))
    root.quaternion.copy(camera.quaternion)
    root.scale.setScalar(scale * 2)
    const won = game.result === 'correct' || game.result === 'completed'
    if (previous !== game.result) {
      previous = game.result
      start = t
    }
    const phase = active ? Math.min(1, (t - start) * 1.75) : 1
    glass.color.set(lights[game.target][0])
    if (won) glass.color.set('#ffdc59').lerp(spark.color, phase * 0.48)
    lamp.scale.setScalar(1 + (won ? 0.12 : 0) + (active ? 0.025 * Math.sin(t * 3) : 0))
    particles.count = won ? 16 : 6
    for (let i = 0; i < particles.count; i++) {
      const angle = i * 2.4 + t * 0.5,
        r = (won ? 0.36 : 0.26) + 0.12 * Math.sin(i * 7 + t)
      particles.setMatrixAt(
        i,
        transform.makeTranslation(Math.sin(angle) * r, Math.cos(angle) * r, 0.15),
      )
    }
    particles.instanceMatrix.needsUpdate = true
    bulbs.forEach(({ bulb, mat, ring }, i) => {
      const option = game.options[i]
      bulb.visible = !!option && (!won || phase < 1)
      if (!option) return
      mat.color.set(lights[option.ref as keyof typeof lights][0])
      ring.visible = option.id === game.selected
      bulb.position.set(
        0.5 + (i - (game.options.length - 1) / 2) * 0.35,
        -0.54 + (active ? 0.032 * Math.sin(t * 2 + i) : 0),
        0,
      )
      if (won && ring.visible) {
        bulb.position.lerp(lamp.position, phase)
        bulb.visible = phase < 1
      }
      if (game.result === 'retry') bulb.position.y += 0.12 * (1 - phase)
    })
  }
  return { root, update, lamp, bulbs, dispose: () => scope.dispose() }
}
