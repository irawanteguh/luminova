import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Director } from '@/engine/camera/Director'
import { group, mesh, type Triple } from '@/engine/environment/forms'
import { Resources } from '@/engine/scene/resources'
import { rig } from '@/engine/lighting/rig'
import { picnicModels } from './picnicModels'

const plateColors: Record<string, string> = {
  carrot: '#ff9935',
  fish: '#65b9f3',
  biscuit: '#62bef6',
  banana: '#ffce3c',
  cheese: '#f582a9',
  nut: '#81cb63',
  seed: '#ee9577',
  stone: '#ad97ed',
  leaf: '#6ccda8',
  pear: '#b2d94b',
  radish: '#fb95bd',
  apple: '#ed826d',
}
export type PicnicAction = {
  fed: Record<string, string>
  chosen: string
  target: string
  ghost: { food: string; x: number; y: number; over: string } | null
}

function texture(
  scope: Resources,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const sheet = document.createElement('canvas')
  sheet.width = w
  sheet.height = h
  draw(sheet.getContext('2d')!)
  const map = scope.keep(new T.CanvasTexture(sheet))
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function picnicScene(canvas: HTMLCanvasElement, invalidate: () => void, low: boolean) {
  const scope = new Resources(),
    root = scope.root,
    camera = new Director().ortho,
    scene = new T.Scene()
  scene.add(root)
  const { dots, paint, curve, dish, food, animal, combine } = picnicModels(scope, low)
  camera.position.z = 32
  camera.top = 5
  camera.bottom = -5
  rig(scope, 10)(
    { look: 'Magical Morning', sun: 0.95, azimuth: -0.59, ambient: 1.17, shadow: 0 },
    0,
  )
  root.children.forEach((node) => {
    if (node instanceof T.PointLight) node.visible = false
  })
  scene.background = texture(scope, 4, 256, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 256)
    sky.addColorStop(0, '#66c8f4')
    sky.addColorStop(0.5, '#d8f7ff')
    sky.addColorStop(1, '#fffad4')
    c.fillStyle = sky
    c.fillRect(0, 0, 4, 256)
  })
  const plane = scope.keep(new T.PlaneGeometry())
  const shadowMap = texture(scope, 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#562710')
    g.addColorStop(0.55, '#63350ca6')
    g.addColorStop(1, '#68371600')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const shadowMat = scope.keep(
    new T.MeshBasicMaterial({
      map: shadowMap,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    }),
  )
  // Plate, food, table and bowl contacts share a single transparent draw.
  const contacts: T.Group[] = []
  function shade(parent: T.Object3D, at: Triple, x: number, y: number) {
    const spot = group(parent, at)
    spot.scale.set(x, y, 1)
    contacts.push(spot)
    return spot
  }

  // The far meadow stays behind the table. Separate framing trees track the
  // edges of the viewport; their proportions stay constant on tall devices.
  const far = group(root, [0, 0, -14]),
    hills = dots(far, 28)
  const grass = group(root, [0, 0, -9])
  const turf = mesh(
    grass,
    plane,
    new T.MeshBasicMaterial({
      map: texture(scope, 8, 256, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 256)
        g.addColorStop(0, '#b2da63')
        g.addColorStop(0.32, '#cbe773')
        g.addColorStop(1, '#7bb835')
        c.fillStyle = g
        c.fillRect(0, 0, 8, 256)
      }),
    }),
    [0, -2.57, 0],
    [30, 5.4, 1],
    false,
  )
  for (let i = 0; i < 14; i++) {
    const x = (i - 6.5) * 1.97
    hills(
      [x, -0.42, -0.15],
      [2.51, 1.25 + Math.sin(i * 1.81) * 0.43, 0.48],
      i % 2 ? '#92d799' : '#80cdaa',
    )
    hills(
      [x + 0.63, -0.38, 0.62],
      [1.41, 0.87 + Math.cos(i * 2.73) * 0.27, 0.461],
      i % 2 ? '#8bc763' : '#a3d474',
    )
  }
  const clouds = [-1, 1].map((s) => {
    const cloud = group(root, [s * 3.47, 3.05 + s * 0.45, -17]),
      puff = dots(cloud, 6)
    for (let i = -2; i <= 2; i++)
      puff(
        [i * 0.565, 0.054 * Math.cos(i * 2), 0],
        [0.797, 0.74 - Math.abs(i) * 0.217, 0.49],
        '#fffefa',
      )
    return cloud
  })
  const trees = [-1, 1].map((s) => {
    const side = group(root),
      tree = group(side, [0, -1.57, -6.5]),
      foliage = dots(tree, 40, true),
      leaves = dots(tree, 80)
    const branch = '#a96538'
    curve(
      tree,
      [
        [0, 0, 0],
        [-s * 0.114, 1.253, 0],
        [s * 0.172, 3.319, 0],
        [-s * 0.26, 5.96, 0],
      ],
      0.415,
      branch,
    )
    curve(
      tree,
      [
        [0, 2.536, 0],
        [-s * 0.54, 3.412, 0],
        [-s * 1.143, 3.97, 0],
        [-s * 1.605, 5.64, 0],
      ],
      0.215,
      branch,
    )
    curve(
      tree,
      [
        [0, 3.536, 0],
        [s * 0.62, 4.1, 0],
        [s * 1.36, 4.63, 0],
      ],
      0.225,
      branch,
    )
    for (const k of [-1, 1]) {
      foliage([k * 0.374, 0.17, 0], [0.616, 0.241, 0.36], branch, [0, 0, -0.42 * k])
      curve(
        tree,
        [
          [k * 0.15, 0.461, 0.414],
          [-s * 0.09, 1.31, 0.408],
          [k * 0.093, 2.248, 0.392],
        ],
        0.03,
        '#bf8149',
      )
    }
    combine(tree)
    shade(tree, [0, -0.055, -0.44], 3.77, 0.63)
    const greens = ['#59ae41', '#70c844', '#8edb4b', '#4c9f4e', '#75bf44']
    for (let i = 0; i < 15; i++) {
      const angle = i * 2.398 + s
      foliage(
        [Math.cos(angle) * 1.65 - 0.45 * s, 5.73 + Math.sin(angle) * 0.905, i * 0.071],
        [1.24, 1.276, 0.967],
        greens[i % greens.length]!,
      )
      leaves(
        [
          Math.cos(angle) * (1.57 + 0.42 * Math.sin(i)) - 0.43 * s,
          5.42 + Math.sin(angle) * (1.34 + 0.38 * Math.cos(i * 3)),
          1.843,
        ],
        [0.092, 0.192, 0.068],
        i % 3 === 0 ? '#94cf52' : '#b9e95d',
        [0, 0, angle],
      )
    }
    for (let i = 0; i < 7; i++) {
      const k = i % 2 === 0 ? 1 : -1
      foliage(
        [k * i * 0.315, 0.106 + 0.132 * Math.cos(i * 4), 0.57],
        [0.612, 0.42 + 0.34 * Math.abs(Math.sin(i)), 0.518],
        greens[(i + 1) % 5]!,
      )
    }
    const sapling = group(side, [-s * 2.58, 0.085, -10.6]),
      small = dots(sapling, 8)
    small([0, 1.25, 0], [0.18, 1.4, 0.21], '#be8e60')
    for (let i = 0; i < 5; i++)
      small(
        [Math.sin(i * 1.28) * 0.65, 2.64 + Math.cos(i * 1.28) * 0.53, i * 0.11],
        [0.877, 0.844, 0.67],
        i % 2 ? '#94d468' : '#73bf61',
      )
    const flowers = dots(side, 112)
    for (let i = 0; i < (low ? 9 : 14); i++) {
      const x = -s * (0.45 + Math.sin(i * 1.612) * 1.045 + (i % 3) * 0.65),
        y = -0.57 - i * 0.298 + 0.187 * Math.cos(i)
      const r = 0.06 + i * 0.012
      if (i % 3 !== 0) {
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3
          flowers(
            [x + Math.sin(a) * r, y + Math.cos(a) * r, -3.7],
            [r * 0.483, r * 0.773, r * 0.37],
            i % 4 === 1 ? '#ff7f9e' : '#fffcf0',
            [0, 0, -a],
          )
        }
        flowers([x, y, -3.59], [r * 0.649, r * 0.63, r * 0.58], '#ffb722')
      }
      for (const k of [-1, 1])
        flowers(
          [x + 0.359 + k * r * 0.56, y - 0.152, -3.9],
          [r * 0.483, r * 1.33, r * 0.419],
          k < 0 ? '#76bb33' : '#98d43e',
          [0, 0, -k * 0.54],
        )
    }
    const butterfly = group(side, [-s * 1.532, 0.94 + s * 0.257, -2.16])
    const wings = [-1, 1].map((k) => {
      const wing = group(butterfly)
      const spots = dots(wing, 4)
      spots([k * 0.128, 0.108, 0], [0.122, 0.187, 0.049], s < 0 ? '#ff8460' : '#ffbd38', [
        0,
        0,
        -k * 0.565,
      ])
      spots([k * 0.122, -0.091, 0], [0.094, 0.111, 0.042], s < 0 ? '#fb5b70' : '#f38024')
      spots([k * 0.178, 0.165, 0.045], [0.038, 0.057, 0.019], '#fff1aa')
      return wing
    })
    dots(butterfly, 1)([0, 0, 0], [0.032, 0.16, 0.032], '#693932')
    return { side, sapling, butterfly, wings, s }
  })
  const blanket = texture(scope, 128, 128, (c) => {
    c.fillStyle = '#fff6ce'
    c.fillRect(0, 0, 128, 128)
    c.fillStyle = '#f1804f78'
    c.fillRect(0, 0, 64, 128)
    c.fillRect(0, 0, 128, 64)
  })
  blanket.wrapS = blanket.wrapT = T.RepeatWrapping
  const cloth = mesh(
    root,
    plane,
    new T.MeshBasicMaterial({ map: blanket }),
    [0, -3.524, -3],
    [1, 3.02, 1],
    false,
  )
  const wood = texture(scope, 1024, 128, (c) => {
    const honey = c.createLinearGradient(0, 0, 0, 128)
    honey.addColorStop(0, '#ffdc94')
    honey.addColorStop(0.3, '#edaa5e')
    honey.addColorStop(1, '#fbc581')
    c.fillStyle = honey
    c.fillRect(0, 0, 1024, 128)
    for (let i = 0; i < 73; i++) {
      const y = i * 1.826,
        x = 528 + Math.sin(i * 3.4) * 530
      c.strokeStyle = i % 2 ? '#b866222e' : '#ffefd347'
      c.lineWidth = 0.5 + (i % 4) * 0.37
      c.beginPath()
      c.moveTo(x - 237, y)
      c.bezierCurveTo(x - 90, y + 4, x - 85, y - 7, x + 95, y)
      c.stroke()
    }
  })
  const timber = new T.MeshBasicMaterial({ map: wood }),
    box = new RoundedBoxGeometry(1, 1, 1, low ? 1 : 2, 0.09)
  function table(tray: boolean) {
    const node = group(root)
    const plank = (y: number, z: number, w: number, h: number, color?: string) =>
      mesh(node, box, color ? paint(color) : timber, [0, y, z], [w, h, 0.11], false)
    shade(node, [0, -0.32, -0.21], 1.21, 1.25)
    plank(-0.118, 0, 1, 1, '#9c542f')
    plank(-0.045, 0.12, 1, 1, '#d88c49')
    if (tray) {
      plank(0, 0.24, 0.997, 1)
      plank(-0.012, 0.37, 0.964, 0.844, '#b37337')
      plank(-0.03, 0.49, 0.956, 0.817, '#ffdf9d')
    } else {
      for (const k of [-1, 1]) {
        const leg = mesh(
          node,
          box,
          paint('#ab6132'),
          [k * 0.405, -0.789, -0.17],
          [0.073, 1, 0.27],
          false,
        )
        leg.rotation.z = k * 0.017
      }
      for (let i = -1; i <= 1; i++) plank(i * 0.33, 0.24, 0.997 - i * 0.013, 0.321)
    }
    combine(node)
    return node
  }
  const bench = table(false),
    tray = table(true)
  const game = canvas.closest<HTMLElement>('.ap-game')!
  const find = (selector: string) => game.querySelector<HTMLElement>(selector)!
  const guests = Array.from(game.querySelectorAll<HTMLButtonElement>('.ap-bowl'), (button) => {
    const id = button.dataset.animal!
    const pet = animal(root, id)
    const bowl = group(root)
    shade(bowl, [0, -0.343, -1.07], 2.78, 0.662)
    dish(bowl, true, '#d98745')
    return {
      id,
      pet,
      button,
      bowl,
      anchor: button.parentElement!.querySelector<HTMLElement>('.ap-pet')!,
    }
  })
  const plates = Array.from(game.querySelectorAll<HTMLElement>('.ap-saucer'), (anchor) => {
    const id = anchor.dataset.food!
    const plate = group(root)
    shade(plate, [0, -0.135, -0.94], 2.56, 1.33)
    dish(plate, false, plateColors[id]!)
    const contact = shade(plate, [0, 0.124, 1.04], 1.66, 0.6)
    return { id, anchor, plate, contact, item: food(root, id) }
  })
  const shadows = new T.InstancedMesh(plane, shadowMat, contacts.length)
  shadows.frustumCulled = false
  root.add(shadows)
  let dirty = true
  let bounds = canvas.getBoundingClientRect()
  // One orthographic unit equals a tenth of the canvas height. The DOM buttons
  // are the source of truth for both projected mesh positions and input bounds.
  function resize() {
    bounds = canvas.getBoundingClientRect()
    if (!bounds.height || !bounds.width) return
    const aspect = bounds.width / bounds.height
    const width = 10 * aspect
    const measure = (el: HTMLElement) => {
      const r = el.getBoundingClientRect()
      const w = (r.width * 10) / bounds.height,
        h = (r.height * 10) / bounds.height
      return {
        x: ((r.left - bounds.left) * 10) / bounds.height + w / 2 - width / 2,
        y: 5 - ((r.top - bounds.top) * 10) / bounds.height - h / 2,
        w,
        h,
      }
    }
    camera.left = -width / 2
    camera.right = width / 2
    camera.updateProjectionMatrix()
    far.scale.x = Math.max(1, width / 25)
    turf.scale.x = Math.max(30, width)
    for (const { side, s, sapling } of trees) {
      side.position.x = s * width * 0.427
      side.scale.setScalar(Math.min(1.095, Math.max(0.6, aspect * 0.69)))
      sapling.visible = aspect > 1.02
    }
    cloth.scale.x = width * 0.796
    blanket.repeat.set(width * 0.835, 5)
    const top = measure(find('.ap-table-top')),
      bottom = measure(find('.ap-tray'))
    bench.position.set(top.x, top.y, 0.76)
    bench.scale.set(top.w, top.h, 1)
    tray.position.set(bottom.x, bottom.y, 6.81)
    tray.scale.set(bottom.w, bottom.h, 1)
    for (const { button, anchor, bowl, pet } of guests) {
      const b = measure(button),
        p = measure(anchor)
      pet.body.scale.setScalar(Math.min(p.w / pet.width, p.h / pet.height))
      pet.body.position.set(p.x, p.y - p.h / 2, 0.63)
      bowl.scale.setScalar(Math.min(b.w * 0.436, b.h * 0.61))
      bowl.position.set(b.x, b.y - 0.062, 3.58)
    }
    for (const { anchor, plate } of plates) {
      const p = measure(anchor)
      plate.position.set(p.x, p.y - p.h * 0.133, 8.7)
      plate.scale.setScalar(Math.min(p.w * 0.49, p.h * 0.662))
    }
    dirty = true
    invalidate()
  }
  const observer = new ResizeObserver(resize)
  for (const el of [
    canvas,
    find('.ap-tray'),
    find('.ap-table-top'),
    ...guests.map((g) => g.anchor),
    ...plates.map((p) => p.anchor),
  ])
    observer.observe(el)
  scope.finally(() => observer.disconnect())
  function refresh() {
    bounds = canvas.getBoundingClientRect()
  }
  window.addEventListener('scroll', refresh, true)
  scope.finally(() => window.removeEventListener('scroll', refresh, true))
  resize()
  function update(t: number, state: PicnicAction) {
    const { fed, chosen, target, ghost } = state
    for (const [i, cloud] of clouds.entries())
      cloud.position.x = (i ? 1 : -1) * camera.right * 0.466 + Math.sin(t * 0.163 + i) * 0.489
    for (const { butterfly, wings, s } of trees) {
      butterfly.position.y = 0.918 + s * 0.351 + 0.19 * Math.sin(t * 1.79 + s)
      butterfly.rotation.z = 0.32 * s + 0.167 * Math.cos(t * 1.283)
      for (const [i, wing] of wings.entries())
        wing.rotation.y = (i ? 1 : -1) * (0.65 + 0.621 * Math.sin(t * 9 + s))
    }
    for (const [i, { id, pet, bowl }] of guests.entries()) {
      const over = ghost?.over === id || target === id
      const look = ghost
        ? T.MathUtils.clamp(
            ((ghost.x - bounds.left) / bounds.width - 0.5) * 2 * camera.right -
              pet.body.position.x,
            -1,
            1,
          )
        : 0
      pet.pose(t + i * 0.745, !!fed[id], look)
      bowl.rotation.z = over ? 0.039 * Math.sin(t * 6) : 0
    }
    for (const { id, plate, item, contact } of plates) {
      const guest = guests.find((g) => fed[g.id] === id)
      const drag = ghost?.food === id
      const size = plate.scale.x
      if (contact.visible !== (!guest && !drag)) dirty = true
      contact.visible = !guest && !drag
      if (drag) {
        item.position.set(
          ((ghost.x - bounds.left) * 10) / bounds.height - camera.right,
          5 - ((ghost.y - bounds.top) * 10) / bounds.height,
          15,
        )
        item.scale.setScalar(Math.max(0.476, size * 0.961))
      } else if (guest) {
        const b = guest.bowl
        item.position.set(b.position.x, b.position.y + 0.391 * b.scale.x, 4.03)
        item.scale.setScalar(0.819 * b.scale.x)
      } else {
        item.position.set(
          plate.position.x,
          plate.position.y + size * (chosen === id ? 0.614 : 0.335),
          10.61,
        )
        item.scale.setScalar(size * 0.937)
      }
    }
    if (dirty) {
      shadows.count = 0
      for (const spot of contacts) {
        if (!spot.visible) continue
        spot.updateWorldMatrix(true, false)
        shadows.setMatrixAt(shadows.count++, spot.matrixWorld)
      }
      shadows.instanceMatrix.needsUpdate = true
      dirty = false
    }
  }
  return { scene, camera, update, dispose: () => scope.dispose() }
}
