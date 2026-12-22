import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Director } from '@/engine/camera/Director'
import { Resources } from '@/engine/scene/resources'
import { batch, contacts, group, mesh } from '@/engine/environment/forms'
import { rig } from '@/engine/lighting/rig'
import { surface } from '@/engine/materials/library'
import type { MathReaction } from './learning'

// DOM owns focus, text wrapping and hit areas. Match the clay faces to those areas
// when the board resizes. Card selections only update the corresponding materials.
export function mathScene(canvas: HTMLCanvasElement, invalidate: () => void, low: boolean) {
  const scope = new Resources(),
    root = scope.root
  const scene = new T.Scene(),
    camera = new Director().ortho
  scene.add(root)
  camera.position.z = 32
  camera.top = 5
  camera.bottom = -5
  const lights = rig(scope, 10)
  // Keep the rig's small violet accent away from the flat centre of the playfield.
  root.children.find((light) => light instanceof T.PointLight)?.position.set(-6, 3, 0)
  const sky = document.createElement('canvas')
  sky.width = 8
  sky.height = 512
  const ctx = sky.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, 0, 512)
  gradient.addColorStop(0, '#4cb5ed')
  gradient.addColorStop(0.35, '#84d8ff')
  gradient.addColorStop(0.67, '#abe7fa')
  gradient.addColorStop(1, '#e7f5ff')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 8, 512)
  const background = scope.keep(new T.CanvasTexture(sky))
  background.colorSpace = T.SRGBColorSpace
  scene.background = background
  const clay = surface('Plastik lembut', '#ffffff')
  const sphere = new T.SphereGeometry(1, low ? 12 : 20, low ? 8 : 14)
  // The petals and beads are a few pixels across, unlike the large clouds.
  const detailSphere = new T.SphereGeometry(1, low ? 8 : 12, low ? 6 : 8)
  const cylinder = new T.CylinderGeometry(1, 1, 1, 16)
  const cone = new T.CylinderGeometry(0.02, 1, 1, 8)
  const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.16)
  // Grassy sides and a shallow trapezoidal sand bed seen from above.
  const meadow = group(root)
  const turf = new RoundedBoxGeometry(1, 1, 1, 4, 0.19)
  const vertices = turf.attributes.position!
  for (let i = 0; i < vertices.count; i++) {
    vertices.setX(i, vertices.getX(i) * (1 - 0.16 * vertices.getY(i)))
  }
  turf.computeVertexNormals()
  // Bake the soft sunlit gradient into the meshes, without shadow maps or extra lights.
  function tint(geometry: T.BufferGeometry, contrast: number) {
    const pos = geometry.attributes.position!
    const colors = new T.BufferAttribute(new Float32Array(pos.count * 3), 3)
    for (let i = 0; i < pos.count; i++) {
      const v = 1 + contrast * (pos.getY(i) - 0.22 * pos.getX(i) + 0.2)
      colors.setXYZ(i, v, v, v)
    }
    geometry.setAttribute('color', colors)
  }
  tint(turf, 0.27)
  const land = batch(
    meadow,
    turf,
    new T.MeshStandardMaterial({ roughness: 1, vertexColors: true }),
    5,
    false,
  )
  land([0, -0.13, -0.66], [0.98, 1.15, 0.85], '#b07449')
  land([0, -0.02, -0.37], [1, 1, 0.52], '#62993d')
  land([0, 0, 0], [1, 0.99, 0.37], '#a1dc47')
  land([0, -0.006, 0.17], [0.813, 0.835, 0.12], '#ba894d')
  land([0, -0.012, 0.224], [0.806, 0.812, 0.07], '#ffda91')
  const details = group(root)
  const daisies = batch(details, detailSphere, clay, 64, false)
  const stones = batch(details, new T.DodecahedronGeometry(0.99), clay, 46, false)
  const grass = batch(details, cone, clay, 2 * (17 * 3 + 13 * 2), false)
  // Build the border once in local coordinates, keeping props clear of the cards.
  for (let s = -1; s <= 1; s += 2) {
    for (let i = 1; i < 18; i++) {
      const y = i / 20 - 0.45,
        x = s * (0.445 - 0.075 * y + 0.015 * Math.sin(i * 4 + s))
      for (let j = -1; j <= 1; j++)
        grass(
          [x + j * 0.005, y, 0.28],
          [0.006, 0.018 + (0.02 * ((i * 13) % 7)) / 7, 0.042],
          i % 2 ? '#82be26' : '#c4ea5b',
          [0.38, 0, -j * 0.52],
        )
      if (i % 5 === 1) {
        for (let k = 0; k < 7; k++) {
          const a = (k * Math.PI * 2) / 7
          daisies(
            [x + 0.017 * Math.sin(a), y + 0.021 * Math.cos(a), 0.39],
            [0.009, 0.012, 0.049],
            i === 6 ? '#ff92af' : '#fffdf3',
          )
        }
        daisies([x, y, 0.45], [0.011, 0.014, 0.055], '#ffb31d')
      } else if (i % 5 === 3) {
        stones([x, y, 0.33], [0.019, 0.021, 0.088], '#938c80')
        stones([x + 0.017, y - 0.018, 0.35], [0.01, 0.014, 0.05], '#d5c7a7')
      }
    }
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 0.063 + Math.sin(i * 12.4 + s) * 0.012
      for (const j of [-1, 1])
        grass(
          [x + j * 0.006, s * (0.444 + 0.014 * Math.cos(i * 5 + s)), 0.26],
          [0.007, 0.026 + 0.012 * Math.sin(i * 7 + s), 0.04],
          i % 2 ? '#7bb727' : '#c4eb67',
          [0.43, 0, -j * 0.48],
        )
    }
  }
  const island = group(root)
  island.rotation.x = 0.34
  const pawn = group(island)
  const shadow = contacts(scope, 48)
  function isle(parent: T.Group) {
    const ground = batch(parent, rounded, clay, 4, false)
    ground([0, -0.53, 0], [2.84, 0.88, 2.15], '#9a6846')
    ground([0, -0.23, 0], [3.06, 0.5, 2.29], '#94d443')
    ground([0, -0.01, 0], [2.37, 0.09, 1.73], '#ffdc98')
    const rocks = batch(parent, new T.DodecahedronGeometry(), clay, 12, false)
    const leaves = batch(parent, cone, clay, 36, false)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        x = Math.sin(a) * 1.22,
        z = Math.cos(a) * 0.89
      rocks(
        [x * 0.89, -0.58, z * 0.89],
        [0.51, 0.52 + 0.22 * Math.sin(5 * i), 0.42],
        i % 3 ? '#bb7f4a' : '#915836',
        [0.2, i, 0.1],
      )
      for (let j = -1; j <= 1; j++)
        leaves(
          [x + 0.078 * j, 0.075, z],
          [0.075, 0.25 + 0.07 * Math.cos(i), 0.07],
          i % 2 ? '#72bb38' : '#a8de43',
          [0.22, 0, 0.52 * j],
        )
    }
  }
  isle(island)
  shadow(island, [0, 0.06, 0], 1.7, 0.76)
  const small = group(root)
  isle(small)
  small.rotation.x = 0.41
  const bridge = group(root)
  const planks = batch(bridge, rounded, clay, 7, false)
  for (let i = 0; i < 6; i++)
    planks(
      [i * 0.53, Math.cos(i * 1.1) * 0.05, 0],
      [0.49, 0.36, 0.99],
      ['#ff9c56', '#ffce5d', '#74e9c4', '#70c1fa', '#f9d386', '#ffdf98'][i]!,
      [0.53, 0.08, 0],
    )
  const abacus = group(root)
  const frame = batch(abacus, rounded, clay, 12, false)
  const beads = batch(abacus, detailSphere, clay, 28, false)
  frame([0, 0, 0], [2.35, 0.19, 0.65], '#d78c45')
  for (const side of [-1, 1]) frame([side * 0.99, 0.82, 0], [0.15, 1.73, 0.17], '#ad5c32')
  for (let j = 0; j < 5; j++) {
    const y = 0.34 + j * 0.31
    frame([0, y, 0], [2, 0.065, 0.07], j === 4 ? '#d0884d' : '#844129')
    if (j === 4) break
    for (let k = 0; k < 7; k++) {
      const x = -0.81 + 0.194 * k + (k > j + 1 ? 0.46 : 0)
      beads([x, y, 0], [0.091, 0.14, 0.15], ['#4e96ff', '#58ca67', '#ffd452', '#ff5948'][j]!)
    }
  }
  abacus.rotation.set(0.25, 0.31, -0.065)
  const blocks = group(root)
  const boxes = batch(blocks, rounded, clay, 8, false)
  for (let i = 0; i < 3; i++) {
    const x = [-0.52, 0.0, 0.52][i]!,
      y = i === 1 ? 1.4 : 0.49
    const color = ['#2599f3', '#fa5a44', '#ffb11e'][i]!
    boxes([x, y, 0], [1, 1, 0.87], color)
    boxes([x, y, 0.429], [0.78, 0.78, 0.055], '#ffe3a9')
    const label = document.createElement('canvas')
    label.width = label.height = 96
    const pen = label.getContext('2d')!
    pen.fillStyle = color
    pen.font = '900 84px sans-serif'
    pen.textAlign = 'center'
    pen.fillText(String(i + 1), 48, 79)
    const map = new T.CanvasTexture(label)
    map.colorSpace = T.SRGBColorSpace
    mesh(
      blocks,
      new T.PlaneGeometry(0.79, 0.79),
      new T.MeshBasicMaterial({ map, transparent: true }),
      [x, y, 0.47],
    )
  }
  blocks.rotation.set(0.28, -0.29, 0.055)
  function pencils() {
    const box = group(root)
    const barrels = batch(box, cylinder, clay, 3, false)
    const tips = batch(box, cone, clay, 6, false)
    for (let i = -1; i <= 1; i++) {
      const a = -i * 0.37,
        h = i === 0 ? 1.42 : 1.09,
        color = ['#6655cb', '#ff5058', '#ffc13d'][i + 1]!
      const point = (r: number): [number, number, number] => [
        i * 0.18 - Math.sin(a) * r,
        r * Math.cos(a),
        0,
      ]
      barrels(point(h / 2), [0.151, h, 0.151], color, [0, 0, a])
      tips(point(h + 0.203), [0.147, 0.43, 0.147], '#ffdaa1', [0, 0, a])
      tips(point(h + 0.348), [0.056, 0.17, 0.056], color, [0, 0, a])
    }
    return box
  }
  const tools = pencils(),
    tools2 = pencils()
  const props = [blocks, abacus, tools, tools2]
  for (const prop of props) {
    const footprint = group(prop, [0, 0.02, -0.55])
    footprint.rotation.x = Math.PI / 2
    shadow(footprint, [0, 0, 0], prop === blocks || prop === abacus ? 3.25 : 1.64, 0.8)
  }
  const clouds = Array.from({ length: 10 }, (_, i) => {
    const bank = group(root)
    const fluff = batch(bank, sphere, surface('Awan', '#fffaff'), 6, false)
    for (let j = 0; j < 6; j++) {
      const r = 0.36 + 0.38 * Math.sin(j * 0.74) ** 2
      fluff([(j - 2.5) * 0.43, 0.53 * r, 0.15 * Math.sin(j * 5)], [r * 1.25, r, r], '#ffffff')
    }
    bank.scale.setScalar(i > 5 ? 1.3 : 0.53 + 0.13 * (i % 3))
    return bank
  })
  const shape = new T.Shape()
  for (let j = 0; j < 10; j++) {
    const r = j % 2 ? 0.22 : 0.46,
      a = (j * Math.PI) / 5
    shape[j ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
  }
  const star = new T.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelSize: 0.032,
    bevelThickness: 0.04,
    bevelSegments: 2,
  })
  const gold = surface('Emas'),
    gleam = surface('Sihir', '#fff7b9')
  const sparkles = Array.from({ length: low ? 14 : 25 }, (_, i) =>
    mesh(root, star, i % 3 ? gleam : gold, [0, 0, -8]),
  )
  const burst = Array.from({ length: 12 }, (_, i) =>
    mesh(island, star, i % 2 ? gold : gleam, [0, 0, 0]),
  )
  const rim = new RoundedBoxGeometry(1, 1, 1, 2, 0.134)
  tint(rim, 0.56)
  const cards = Array.from({ length: 10 }, () => {
    const body = group(root)
    const edge = surface('Plastik lembut'),
      top = surface('Plastik lembut')
    top.vertexColors = edge.vertexColors = true
    const shade = group(body)
    shade.rotation.x = Math.PI / 2
    shadow(shade, [0, 0, 0], 1.65, 1.75)
    const base = mesh(body, rim, edge, [0, -0.07, 0])
    const face = mesh(body, rim, top, [0, 0, 0.15])
    return { body, shade, base, face, edge, top, depth: 0 }
  })
  const grid = canvas.closest<HTMLElement>('.ms-grid')!
  let dirty = true,
    width = 10
  function mark() {
    dirty = true
    invalidate()
  }
  const resize = new ResizeObserver(mark)
  resize.observe(canvas)
  const positions = new WeakMap<HTMLElement, number>()
  let table: Element | null = null
  function paint(button: HTMLElement, i: number) {
    const card = cards[i]!
    const chosen = button.dataset.state === 'chosen',
      paired = button.dataset.state === 'paired'
    const rimColor = paired ? '#148456' : chosen ? '#ffbd29' : i < 5 ? '#333e83' : '#145f84'
    const faceColor = paired ? '#36c574' : chosen ? '#6960d6' : i < 5 ? '#4957ad' : '#118ea9'
    card.edge.color.set(rimColor)
    card.top.color.set(faceColor)
    card.top.emissive.set(faceColor)
    card.top.emissiveIntensity = chosen ? 0.44 : 0.13
    card.depth = chosen ? 0.12 : paired ? -0.055 : 0
  }
  const observer = new MutationObserver((changes) => {
    if (grid.querySelector('.ms-table') !== table) {
      mark()
      return
    }
    for (const { target, type } of changes) {
      if (type !== 'attributes' || !(target instanceof HTMLElement)) continue
      const index = positions.get(target)
      if (index !== undefined) {
        paint(target, index)
        invalidate()
      }
    }
  })
  observer.observe(grid, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-state'],
  })
  function layout() {
    const bounds = canvas.getBoundingClientRect()
    if (!bounds.height) return
    dirty = false
    const unit = 10 / bounds.height
    width = bounds.width * unit
    camera.left = -width / 2
    camera.right = width / 2
    camera.updateProjectionMatrix()
    function rect(element: Element) {
      const b = element.getBoundingClientRect()
      return {
        x: (b.left - bounds.left + b.width / 2) * unit - width / 2,
        y: 5 - (b.top - bounds.top + b.height / 2) * unit,
        w: b.width * unit,
        h: b.height * unit,
      }
    }
    table = grid.querySelector('.ms-table')
    meadow.visible = details.visible = bridge.visible = small.visible = !!table
    for (const obj of props) obj.visible = !!table
    if (table) {
      const { x, y, w, h } = rect(table)
      const mobile = w > width * 0.7
      const boardWidth = mobile ? w * 1.24 : w * 1.39,
        boardHeight = h * 1.28
      meadow.position.set(x, y, -1)
      meadow.scale.set(boardWidth, boardHeight, 1)
      details.position.copy(meadow.position)
      details.scale.copy(meadow.scale)
      const scale = Math.min(0.72, boardWidth * 0.065)
      blocks.scale.setScalar(scale)
      abacus.scale.setScalar(scale)
      tools.scale.setScalar(scale * 0.92)
      tools2.scale.setScalar(scale * 0.84)
      const ridge = y + boardHeight * 0.44
      blocks.position.set(-boardWidth * 0.325, ridge, 0.1)
      abacus.position.set(boardWidth * 0.326, ridge, 0.12)
      tools.position.set(-boardWidth * 0.45, y - boardHeight * 0.245, 0.12)
      tools2.position.set(-boardWidth * 0.201, ridge, 0.08)
      if (mobile) {
        abacus.visible = tools.visible = tools2.visible = bridge.visible = small.visible = false
        blocks.position.x = -boardWidth * 0.37
        blocks.visible = bounds.height >= 635
      }
      bridge.position.set(-boardWidth * 0.5 - scale * 2.83, y + 0.42, -1.3)
      bridge.scale.setScalar(scale)
      small.position.set(-boardWidth * 0.5 - scale * 3.84, y + 0.37, -1.3)
      small.scale.setScalar(scale)
    }
    const focus = grid.querySelector('.ms-anchor')
    island.visible = !!focus
    if (focus) {
      const { x, y, w, h } = rect(focus)
      const scale = Math.min(w / 3.28, h / 4.04)
      island.scale.setScalar(scale)
      island.position.set(x, y - 0.78 * scale, 3)
    }
    const buttons = grid.querySelectorAll<HTMLElement>('.ms-card')
    for (const [i, card] of cards.entries()) {
      const button = buttons[i]
      card.body.visible = !!button
      if (!button) continue
      const { x, y, w, h } = rect(button)
      card.body.position.set(x, y, 8)
      card.shade.position.set(-0.055, -h * 0.24, -0.46)
      card.shade.scale.set(w, 1, h)
      card.base.scale.set(w, h, 0.28)
      card.face.scale.set(w - 0.085, h - 0.085, 0.24)
      positions.set(button, i)
      paint(button, i)
    }
  }
  let last: MathReaction = 'idle',
    since = 0
  function update(t: number, dt: number, reaction: MathReaction) {
    if (dirty) layout()
    if (last !== reaction) {
      last = reaction
      since = t
    }
    const age = t - since
    const cheer = reaction === 'correct' || reaction === 'matched'
    const celebrate = cheer && dt > 0 && age < 1.15
    lights({ look: 'Magical Morning', ambient: 1, sun: 0.95, azimuth: -0.68, shadow: 0 }, t)
    island.rotation.z = 0.012 * Math.sin(t * 1.3)
    pawn.position.y =
      0.065 +
      (celebrate && reaction === 'correct'
        ? 0.23 * Math.sin(Math.PI * Math.min(1, age / 0.56))
        : 0)
    for (const [i, card] of cards.entries()) {
      const blend = dt ? 1 - Math.exp(-19 * dt) : 1
      card.body.rotation.x += (-0.11 - card.depth - card.body.rotation.x) * blend
      card.body.rotation.y += ((i < 5 ? 0.04 : -0.04) - card.body.rotation.y) * blend
      card.face.position.y += (card.depth * 0.37 - card.face.position.y) * blend
    }
    for (const [i, c] of clouds.entries()) {
      const bottom = i >= 6
      c.position.set(
        ((i - (bottom ? 6 : 0)) / (bottom ? 3 : 5) - 0.5) * width + Math.sin(0.19 * t + i) * 0.74,
        (bottom ? -5.21 : 2.8) + 0.71 * Math.sin(3.8 * i + 0.11 * t),
        bottom ? -4 : -15,
      )
    }
    for (const [i, s] of sparkles.entries()) {
      s.position.set(
        (((i * 0.618) % 1) - 0.5) * width,
        4.75 - 9.4 * ((i * 0.377) % 1) + 0.15 * Math.cos(t + i),
        -7,
      )
      s.rotation.z = 0.3 * Math.sin(t + i)
      s.scale.setScalar((i % 3 ? 0.1 : 0.27) * (0.79 + 0.23 * Math.sin(t * 2 + i)))
    }
    for (const [i, s] of burst.entries()) {
      s.visible = celebrate
      if (!celebrate) continue
      const a = (i * Math.PI) / 6,
        r = 0.5 + age * 1.85
      s.position.set(Math.cos(a) * r, 1.3 + Math.sin(a) * r + 0.9 * age, 1.2)
      s.scale.setScalar((reaction === 'correct' ? 0.36 : 0.19) * Math.sin((age * Math.PI) / 1.15))
      s.rotation.z = i + age * 3
    }
  }
  return {
    scene,
    camera,
    pawn,
    update,
    dispose() {
      resize.disconnect()
      observer.disconnect()
      pawn.clear()
      scope.dispose()
    },
  }
}
