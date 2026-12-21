import {
  BoxGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  type Camera,
  type BufferGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Resources } from '@/engine/scene/resources'
import type { GardenPlay } from './learning'

type Point = [number, number, number]
// Bake local primitives once per challenge. All solid parts share one draw call.
export function worldScene(world: string, cue: (number | string)[], low: boolean) {
  const scope = new Resources(),
    root = scope.root,
    model = new Group()
  root.add(model)
  const pieces: BufferGeometry[] = []
  const wood = '#9b523c',
    gold = '#ffba36',
    cream = '#fff5ce',
    mint = '#39cc93',
    ink = '#322563',
    sky = '#37baff',
    rose = '#ff4978'
  function part(g: BufferGeometry, color: string, at: Point, scale: Point, angle = 0) {
    const item = g.index ? g.toNonIndexed() : g
    if (item !== g) g.dispose()
    item
      .scale(...scale)
      .rotateZ(angle)
      .translate(...at)
    const tone = new Color(color),
      n = item.getAttribute('position').count
    const data = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) tone.toArray(data, 3 * i)
    item.setAttribute('color', new Float32BufferAttribute(data, 3))
    pieces.push(item)
  }
  const box = (color: string, at: Point, scale: Point, angle = 0) =>
    part(new BoxGeometry(), color, at, scale, angle)
  const ball = (color: string, at: Point, r: number, h = r) =>
    part(new SphereGeometry(1, low ? 9 : 15, low ? 6 : 10), color, at, [r, h, r])
  const cone = (color: string, at: Point, r: number, h: number) =>
    part(new ConeGeometry(1, 1, 8), color, at, [r, h, r])
  const disc = (color: string, at: Point, r: number) =>
    part(new CylinderGeometry(1, 1, 1, 20).rotateX(Math.PI / 2), color, at, [r, r, 0.04])
  const surface = (x: number, y: number, z: number) => {
    box(wood, [x, y, z], [0.95, 0.095, 0.43])
    box(gold, [x, y + 0.04, z], [0.96, 0.045, 0.44])
  }
  if (world === 'number-island') {
    for (let i = 0; i < 6; i++)
      box(i % 2 ? wood : '#c87a43', [-0.365 + 0.146 * i, -0.27, 0], [0.14, 0.075, 0.54])
    for (const x of [-0.4, 0.4]) {
      box(wood, [x, -0.29, -0.17], [0.09, 0.48, 0.09])
      ball(gold, [x, -0.045, -0.17], 0.055)
    }
    box(sky, [0, -0.48, 0], [1.01, 0.11, 0.54])
    box(rose, [0, -0.384, 0.23], [0.56, 0.115, 0.21])
    box(cream, [0, -0.319, 0.23], [0.62, 0.03, 0.22])
    const apples = cue.length || 3
    for (let i = 0; i < apples; i++) {
      const x = ((i % 5) - (Math.min(5, apples - 5 * Math.floor(i / 5)) - 1) / 2) * 0.164,
        y = -0.14 + 0.17 * Math.floor(i / 5)
      ball('#ed2641', [x, y, 0.085], 0.082)
      box(mint, [x + 0.022, y + 0.089, 0.085], [0.075, 0.034, 0.04], 0.6)
      ball(cream, [x - 0.025, y + 0.035, 0.151], 0.014)
    }
    box(wood, [-0.33, 0.22, -0.18], [0.032, 0.52, 0.04])
    part(new ConeGeometry(1, 1, 3), cream, [-0.2, 0.26, -0.18], [0.25, 0.37, 0.045])
  } else if (world === 'alphabet-forest') {
    surface(0, -0.44, 0)
    box(wood, [0, -0.11, 0], [0.19, 0.69, 0.19])
    for (const x of [-1, 1]) box(wood, [x * 0.14, -0.035, 0], [0.095, 0.43, 0.09], -x * 0.7)
    for (const [i, x] of [-0.26, 0, 0.26].entries())
      ball(i === 1 ? '#179b6e' : mint, [x, i === 1 ? 0.31 : 0.15, 0], 0.25, 0.27)
    for (const x of [-0.32, 0.32]) {
      ball(gold, [x, 0.21, 0.2], 0.048)
      ball(rose, [x * 0.75, 0.38, 0.14], 0.047)
    }
    disc(wood, [0, 0.11, 0.25], 0.218)
    disc(cream, [0, 0.11, 0.28], 0.19)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.font = 'bold 105px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = ink
    ctx.fillText(String(cue[0] ?? 'A'), 64, 102)
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    const letter = new Mesh(
      new PlaneGeometry(0.36, 0.36),
      new MeshBasicMaterial({ map, transparent: true }),
    )
    letter.position.set(0, 0.11, 0.309)
    model.add(letter)
  } else if (world === 'math-mountain') {
    for (const x of [-0.34, 0.34]) {
      box('#70589b', [x, -0.3, 0], [0.28, 0.42, 0.34])
      cone('#8673c7', [x, 0.1, -0.14], 0.29, 0.81)
      cone(cream, [x, 0.377, -0.14], 0.104, 0.29)
    }
    box(wood, [0, -0.145, 0.15], [0.95, 0.075, 0.24])
    for (let i = -2; i <= 2; i++) box(gold, [i * 0.18, -0.08, 0.15], [0.166, 0.067, 0.26])
    for (const [i, key] of (cue.length ? cue : ['circle', 'triangle', 'square']).entries()) {
      const x = (i - ((cue.length || 3) - 1) / 2) * 0.245
      if (key === 'circle') ball(sky, [x, 0.059, 0.22], 0.104)
      else if (key === 'triangle') cone(rose, [x, 0.067, 0.22], 0.129, 0.224)
      else box(mint, [x, 0.053, 0.22], [0.19, 0.195, 0.18])
    }
  } else if (world === 'coding-city') {
    box(ink, [0, -0.415, 0], [0.96, 0.12, 0.55])
    for (let i = -2; i <= 2; i++) box(cream, [i * 0.19, -0.344, 0.195], [0.115, 0.02, 0.035])
    for (const x of [-0.36, 0.36]) {
      box('#9672ec', [x, -0.06, -0.19], [0.19, 0.55, 0.2])
      for (let i = 0; i < 3; i++) box(gold, [x, 0.135 - i * 0.14, -0.073], [0.09, 0.074, 0.025])
      box(ink, [x * 0.36, -0.27, 0.08], [0.118, 0.16, 0.2])
      ball(sky, [x * 0.73, -0.085, 0.1], 0.077)
    }
    box(sky, [0, -0.089, 0.05], [0.38, 0.26, 0.24])
    box(gold, [0, -0.09, 0.18], [0.22, 0.15, 0.04])
    box(ink, [0, 0.33, 0], [0.03, 0.22, 0.03])
    ball(rose, [0, 0.47, 0], 0.061)
    box(cream, [0, 0.154, 0.04], [0.54, 0.315, 0.29])
    box(ink, [0, 0.15, 0.19], [0.445, 0.205, 0.042])
    for (const x of [-0.1, 0.1]) ball(mint, [x, 0.156, 0.214], 0.036, 0.055)
  } else {
    surface(0, -0.345, 0)
    const columns = cue.length === 5 ? 2 : 3
    for (let i = 0; i < columns * 3; i++) {
      const x = ((i % columns) - (columns - 1) / 2) * 0.25,
        y = 0.32 - Math.floor(i / columns) * 0.245
      box(i % 2 ? '#7c5bcc' : '#543c9c', [x, y, 0], [0.239, 0.232, 0.14])
      const key = cue[i] ?? (!cue.length ? ['circle', 'square', 'triangle'][i % 3] : null)
      if (!key) {
        box(gold, [x, y, 0.075], [0.17, 0.17, 0.01])
        box(ink, [x, y, 0.09], [0.13, 0.13, 0.01])
      }
      if (key === 'circle') disc(sky, [x, y, 0.09], 0.075)
      if (key === 'triangle') cone(rose, [x, y, 0.11], 0.084, 0.158)
      if (key === 'square') box(mint, [x, y, 0.09], [0.14, 0.14, 0.055])
    }
    for (const x of [-0.42, 0.42]) {
      box(wood, [x, -0.19, 0], [0.04, 0.25, 0.04])
      ball(mint, [x, -0.06, 0], 0.085, 0.155)
    }
  }
  const base =
    world === 'number-island'
      ? -0.54
      : world === 'math-mountain'
        ? -0.52
        : world === 'logic-land'
          ? -0.406
          : -0.49
  ball('#785f9f', [0, base, -0.01], 0.39, 0.033)
  const combined = mergeGeometries(pieces)
  for (const piece of pieces) piece.dispose()
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })
  model.add(new Mesh(combined, material))
  const origin = new Vector3()
  let last = '',
    since = 0
  function update(camera: Camera, game: GardenPlay | null, t: number, active: boolean) {
    root.position.copy(origin.set(0, 0, -2).applyMatrix4(camera.matrixWorld))
    root.quaternion.copy(camera.quaternion)
    const scale = 2 / camera.projectionMatrix.elements[5]!
    root.scale.setScalar(scale)
    const won = game?.result === 'correct' || game?.result === 'completed'
    if (last !== game?.result) {
      last = game?.result ?? ''
      since = t
    }
    const phase = active ? Math.min(1, (t - since) * 1.6) : 1
    model.position.set(0.63, -0.045 + (won ? 0.067 * Math.sin(phase * Math.PI) : 0), 0)
    model.scale.setScalar(0.76 + (won ? 0.045 : 0))
    model.rotation.set(
      0.095,
      -0.19 + (active ? 0.055 * Math.sin(t * 1.3) : 0),
      active && game?.result === 'retry' ? 0.05 * (1 - phase) * Math.sin(phase * 2 * Math.PI) : 0,
    )
    material.emissive.set(won ? '#5b3607' : game?.result === 'hint' ? '#17254b' : '#000000')
  }
  return { root, update, dispose: () => scope.dispose() }
}
