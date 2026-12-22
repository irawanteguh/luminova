import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Director } from '@/engine/camera/Director'
import { Resources } from '@/engine/scene/resources'
import { mesh, batch, group, contacts } from '@/engine/environment/forms'
import { rig } from '@/engine/lighting/rig'
import { surface } from '@/engine/materials/library'
import type { Arena, Frame, Guide } from './robo'

const x = (n: number) => (n % 10) - 4.5,
  z = (n: number) => Math.floor(n / 10) - 4.5
// A soft capsule per move. Local X follows the command, so the light turns with the route.
function routeGuide(parent: T.Group, limit: number) {
  const phase = { value: 0 }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { phase },
    vertexShader: `
   varying vec2 vUv;
   void main(){
     vUv=uv;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
   varying vec2 vUv;
   uniform float phase;
   void main(){
     vec2 p=(vUv-.5)*vec2(1.7,.7);
     float radius=length(vec2(max(abs(p.x)-.5,0.),p.y));
     float coverage=1.-smoothstep(.16,.35,radius);
     float wave=abs(fract(p.x+abs(p.y)*.85-phase+.5)-.5);
     float arrow=(1.-smoothstep(.035,.085,wave))*(1.-smoothstep(.12,.18,abs(p.y)));
     vec3 tint=mix(vec3(.25,.095,.85),vec3(.12,.73,.97),1.-smoothstep(.05,.27,radius));
     gl_FragColor=vec4(mix(tint,vec3(1.),arrow),coverage*(.74+.26*arrow));
   }`,
  })
  const strips = new T.InstancedMesh(
    new T.PlaneGeometry(1.7, 0.7).rotateX(-Math.PI / 2),
    material,
    limit + 1,
  )
  strips.frustumCulled = false
  strips.count = 0
  strips.renderOrder = 1
  parent.add(strips)
  const segment = new T.Object3D()
  let previous: Guide | undefined
  let previousGrid = ''
  let previousPreview: Guide['pressed']
  return (route: Guide | undefined, time: number, grid: string, preview?: Guide['pressed']) => {
    phase.value = time * 1.15
    if (route === previous && previousGrid === grid && preview === previousPreview) return
    previousPreview = preview
    previousGrid = grid
    previous = route
    strips.count = 0
    if (route) {
      for (const [i, cell] of route.cells.entries()) {
        const next = route.cells[i + 1]
        if (next === undefined && !route.turn) break
        const dx = next === undefined ? [1, 0, -1, 0][route.dir]! * 0.52 : x(next) - x(cell)
        const dz = next === undefined ? [0, 1, 0, -1][route.dir]! * 0.52 : z(next) - z(cell)
        // Keep the trail above the switch cap, below its number.
        const onSwitch =
          (grid[cell] === 'S' && !preview?.has(cell)) ||
          (next !== undefined && grid[next] === 'S' && !preview?.has(next))
        segment.position.set(x(cell) + dx / 2, onSwitch ? 0.14 : 0.041, z(cell) + dz / 2)
        segment.rotation.y = -Math.atan2(dz, dx)
        segment.scale.x = next === undefined ? 0.52 : 1
        segment.updateMatrix()
        strips.setMatrixAt(strips.count++, segment.matrix)
      }
    }
    strips.instanceMatrix.needsUpdate = true
  }
}
export function roboScene(arena: Arena) {
  const scope = new Resources(),
    root = scope.root,
    camera = new Director().ortho
  const scene = new T.Scene()
  const sky = document.createElement('canvas')
  sky.width = 1024
  sky.height = 768
  const ctx = sky.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, 0, 768)
  gradient.addColorStop(0, '#5145ab')
  gradient.addColorStop(0.4, '#928aeb')
  gradient.addColorStop(0.72, '#a7ccff')
  gradient.addColorStop(1, '#feedf9')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 1024, 768)
  const background = scope.keep(new T.CanvasTexture(sky))
  background.colorSpace = T.SRGBColorSpace
  scene.background = background
  scene.add(root)
  const showGuide = routeGuide(root, arena.maxMoves)
  const grid = arena.grid.join('')
  const straight = !arena.allowed.some((op) => /(^|:)[LR]$/.test(op))
  const startRow = Math.floor(grid.indexOf('R') / 10)
  const maze = arena.grid.some((row) => /^X+$/.test(row))
  // Only omit cells outside the playable runway or solid maze boundaries.
  const visible = [...grid].flatMap((c, i) =>
    (straight && Math.floor(i / 10) !== startRow) || (maze && c === 'X') ? [] : [i],
  )
  const bounds = new T.Box3()
  camera.position.set(-0.66, straight ? 0.86 : 1.35, 1)
  camera.lookAt(0, 0, 0)
  const inverse = camera.quaternion.clone().invert()
  for (const i of visible) {
    for (const dx of [-0.52, 0.52])
      for (const dz of [-0.52, 0.52])
        for (const y of [-1.38, 1.8])
          bounds.expandByPoint(new T.Vector3(x(i) + dx, y, z(i) + dz).applyQuaternion(inverse))
  }
  const center = bounds.getCenter(new T.Vector3())
  const extent = bounds.getSize(new T.Vector3())
  camera.position.set(center.x, center.y, 28).applyQuaternion(camera.quaternion)
  const boardPosition = camera.position.clone()
  const boardRotation = camera.quaternion.clone()
  const faceAngle = Math.atan2(-0.66, 1)
  const frontRotation = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), faceAngle)
  const pivot = new T.Vector3()
  const lights = rig(scope, 8)
  const cube = new T.BoxGeometry()
  const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.15)
  const tile = batch(root, rounded, surface('Plastik lembut', '#ffffff'), visible.length * 6)
  const gems = batch(
    root,
    new T.OctahedronGeometry(1),
    surface('Permata', '#ffffff'),
    visible.length * 3,
  )
  const shadow = contacts(scope, 32)
  function island(a: number, b: number, i: number) {
    tile([a, -0.32, b], [0.96, 0.36, 0.96], '#7971cf')
    tile([a, -0.18, b], [0.98, 0.075, 0.98], '#ffcf80')
    const drop = 0.55 + 0.33 * Math.sin(i * 12.3) ** 2
    gems([a, -0.56, b], [0.62, drop * 0.6, 0.62], i % 2 ? '#9783ef' : '#7b6cd3', [
      0,
      Math.PI / 4,
      0,
    ])
    gems([a + 0.25, -0.63, b + 0.19], [0.16, drop * 0.55, 0.17], i % 3 ? '#74dded' : '#ffb4ee')
  }

  // Place the distant sky decorations in camera space, behind the live play area.
  const skyWorld = group(root)
  skyWorld.position.copy(camera.position)
  skyWorld.quaternion.copy(camera.quaternion)
  const sphere = new T.SphereGeometry(1, 24, 16)
  const planet = group(skyWorld)
  mesh(planet, sphere, surface('Plastik lembut', '#ffb89d'), [0, 0, 0])
  mesh(
    planet,
    new T.TorusGeometry(1.47, 0.095, 10, 64),
    surface('Emas', '#ffeab1'),
    [0, 0, 0],
  ).rotation.set(1.22, -0.35, 0.2)
  // A single draw for the distant stars, fixed to the sky during camera close-ups.
  const skyTime = { value: 0 }
  const screen = { value: new T.Vector2() }
  const twinkles = new T.InstancedMesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { skyTime, screen },
      vertexShader: `
      uniform float skyTime;
      uniform vec2 screen;
      varying vec2 point;
      varying float shine;
      void main(){
        float i=float(gl_InstanceID)+1.;
        vec2 center=fract(vec2(i*.26119,i*i*.054373));
        shine=.5+.5*sin(i*13.73+skyTime*(1.2+mod(i,7.)*.27));
        float radius=mod(i,6.)==0.? 7.+5.*shine : 1.6+1.5*shine;
        point=position.xy;
        gl_Position=vec4(center*2.-1.+point*radius*2./screen,.999,1.);
      }`,
      fragmentShader: `
      varying vec2 point;
      varying float shine;
      void main(){
        vec2 q=abs(point);
        float core=1.-smoothstep(.12,.76,max(q.x,q.y)+min(q.x,q.y)*3.);
        float halo=pow(max(0.,1.-length(q)),3.);
        gl_FragColor=vec4(1.,.97,.80,(.3+.7*shine)*(core+.68*halo));
      }`,
    }),
    164,
  )
  twinkles.frustumCulled = false
  twinkles.renderOrder = -2
  skyWorld.add(twinkles)
  const puff = new T.SphereGeometry(1, 16, 10)
  const mist = surface('Awan', '#f0e7ff')
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const bank = group(skyWorld)
    const add = batch(bank, puff, mist, 5, false)
    for (let j = -2; j <= 2; j++) {
      const r = 1 - Math.abs(j) * 0.22
      add(
        [j * 0.97, -0.09 * j * j, 0],
        [1.6 * r, 0.92 * r, 1.4 * r],
        i < 3 ? '#f4dcff' : '#d3d3ff',
      )
    }
    return bank
  })
  const marker = group(root),
    pawn = group(marker)
  shadow(marker, [0, 0.025, 0], 1.2, 1)
  const pointer = mesh(
    marker,
    new T.ConeGeometry(0.14, 0.25, 4),
    surface('Sihir', '#fe427f'),
    [0, 0.1, 0.52],
  )
  pointer.rotation.x = Math.PI / 2
  const crates: T.Group[] = [],
    gates = new Map<number, T.Group>(),
    pits = new Map<number, T.Group>(),
    pads = new Map<number, T.Group>()
  const star = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.23 : 0.49,
      a = (i * Math.PI) / 5
    star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
  }
  const goalTilt = new T.Quaternion(),
    axis = new T.Vector3(0, 0, 1)
  const gold = surface('Emas')
  const goal = mesh(
    root,
    new T.ExtrudeGeometry(star, {
      depth: 0.12,
      bevelThickness: 0.04,
      bevelSize: 0.025,
      bevelSegments: 2,
    }),
    gold,
    [0, 0.4, 0],
  )

  const burst = group(root)
  const colors = [surface('Emas'), surface('Sihir', '#ff93c6'), surface('Sihir', '#83ffe0')]
  const stars = Array.from({ length: 16 }, (_, i) =>
    mesh(burst, goal.geometry, colors[i % 3]!, [0, 0, 0]),
  )
  const focus = new T.Vector3()
  const ease = T.MathUtils.smoothstep
  function label(text: string, i: number, height: number) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 96
    const ctx = canvas.getContext('2d')!
    ctx.font = 'bold 68px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#201541'
    ctx.fillText(text, 48, 72)
    const map = new T.CanvasTexture(canvas)
    const gate = gates.get(i) ?? pads.get(i)
    const number = mesh(
      gate ?? root,
      new T.PlaneGeometry(0.85, 0.85),
      new T.MeshBasicMaterial({ map, transparent: true }),
      gate ? [0, height, 0] : [x(i), height, z(i)],
    )
    number.rotation.x = -Math.PI / 2
    number.renderOrder = 2
  }

  const hues: Record<string, string> = { B: '#48aaff', G: '#5cef94', O: '#ffa439' }
  for (const i of visible) {
    const c = grid[i]!,
      a = x(i),
      b = z(i)
    if (c !== 'H') {
      island(a, b, i)
      tile(
        [a, -0.075, b],
        [0.97, 0.16, 0.97],
        hues[c] ?? ((i + Math.floor(i / 10)) % 2 ? '#c6c3ff' : '#fff0d4'),
      )
      if (c === '.') tile([a, 0.012, b], [0.13, 0.012, 0.13], '#aca4dc', [0, Math.PI / 4, 0])
    } else {
      tile([a, -0.48, b], [0.96, 0.12, 0.96], '#342b50')
      for (const side of [-1, 1])
        tile([a, -0.08, b + side * 0.46], [0.98, 0.15, 0.075], '#f35744')
    }
    if (hues[c]) label(c, i, 0.02)
    if (c === 'X') {
      tile([a, 0.17, b], [0.98, 0.36, 0.98], '#51348a')
      tile([a, 0.37, b], [0.84, 0.065, 0.84], '#9167ce')
    }
    if (c === '*') {
      goal.position.set(a, 0.4, b)
      goal.quaternion.copy(camera.quaternion)
      shadow(root, [a, 0.018, b], 0.98, 0.8)
    }
    if (c === 'H') {
      const bridge = group(root, [a, 0, b])
      pits.set(i, bridge)
      for (let j = -1; j < 2; j++)
        mesh(bridge, cube, surface('Kayu'), [0, 0.04, j * 0.31], [0.93, 0.08, 0.27])
    }
    if (c === 'C') {
      const box = group(root, [a, 0, b])
      crates.push(box)
      shadow(box, [0, 0.015, 0], 1.14, 1.14)
      mesh(box, cube, surface('Kayu'), [0, 0.32, 0], [0.72, 0.64, 0.72])
      for (const sign of [-1, 1])
        mesh(box, cube, surface('Kayu', '#ffcc74'), [0, 0.65, 0], [0.89, 0.04, 0.11]).rotation.y =
          sign * 0.78
    }
    if (c === 'D' || c === 'S') {
      const link = arena.links.find((v) => v.button === i || v.gate === i)!
      if (c === 'S') {
        const pad = group(root, [a, 0, b])
        pad.name = 'switch-' + i
        pads.set(i, pad)
        mesh(
          pad,
          new T.CylinderGeometry(0.42, 0.44, 0.12, 20),
          surface('Sihir', '#ff719e'),
          [0, 0.07, 0],
        )
      } else {
        const gate = group(root, [a, 0, b])
        gate.name = 'gate-' + i
        gates.set(i, gate)
        for (const j of [-1, 0, 1])
          mesh(gate, cube, surface('Permata'), [j * 0.31, 0.28, 0], [0.16, 0.56, 0.79])
      }
      label(String(link.id), i, c === 'S' ? 0.15 : 0.59)
    }
  }
  let previous: Frame | undefined
  const positions = crates.map(
    (c) => Math.round(c.position.z + 4.5) * 10 + Math.round(c.position.x + 4.5),
  )
  const from = new T.Vector3()
  const head = new T.Vector3()
  let elapsed = 1,
    turnFrom = 0
  function update(
    frame: Frame,
    area: { width: number; height: number; left: number; top: number },
    size: { width: number; height: number },
    t: number,
    dt: number,
    still: boolean,
    guide?: Guide,
  ) {
    const preview = frame.index < 0 ? guide?.pressed : undefined
    const switchEase = still || !previous || !dt ? 1 : 1 - Math.exp(-16 * dt)
    showGuide(guide, t, frame.grid, preview)
    const k = dt && previous && frame.index >= 0 ? Math.min(1, dt * 16) : 1
    if (frame !== previous) {
      from.copy(marker.position)
      turnFrom = marker.rotation.y
      elapsed = previous && frame.index >= 0 && frame.moves >= previous.moves ? 0 : 1
      if (frame.index < 0 || !previous || frame.moves < previous.moves) {
        let j = 0
        for (const [i, c] of [...frame.grid].entries()) if (c === 'C') positions[j++] = i
      } else if (previous?.grid[frame.pos] === 'C') {
        const i = positions.indexOf(frame.pos)
        if (i >= 0) positions[i] = frame.pos * 2 - previous.pos
      }
      previous = frame
    }
    for (const [j, box] of crates.entries()) {
      const i = positions[j]!
      box.position.x += (x(i) - box.position.x) * k
      box.position.z += (z(i) - box.position.z) * k
      box.position.y += ((frame.grid[i] === '=' ? -0.8 : 0) - box.position.y) * k
    }
    for (const { button, gate } of arena.links) {
      const node = gates.get(gate)!
      const open = frame.grid[gate] === 'd' || preview?.has(button)
      node.scale.y += ((open ? 0 : 1) - node.scale.y) * switchEase
      node.visible = !open || node.scale.y > 0.04
    }
    for (const [i, node] of pads) {
      const pressed = frame.grid[i] === 's' || preview?.has(i)
      node.scale.y += ((pressed ? 0.25 : 1) - node.scale.y) * switchEase
      const cap = node.children[0] as T.Mesh<T.CylinderGeometry, T.MeshStandardMaterial>
      cap.material.color.set(pressed ? '#63eeb6' : '#ff719e')
    }
    for (const [i, node] of pits) node.visible = frame.grid[i] === '='
    elapsed = still ? 4 : Math.min(4, elapsed + dt)
    const victory = frame.reason === 'win'
    const fell = frame.reason === 'edge' || frame.reason === 'hole'
    const falling = fell && elapsed < 1.04
    const fallZoom = still ? 1 : ease(elapsed, 0, 0.55) * (1 - ease(elapsed, 3.15, 4))
    const short = frame.reason === 'short'
    const portrait = short
      ? still
        ? 1
        : ease(elapsed, 0.37, 1.18) * (1 - ease(elapsed, 3.1, 4))
      : 0
    const zoom = short
      ? portrait
      : fell
        ? fallZoom
        : !victory
          ? 0
          : still
            ? 1
            : ease(elapsed, 0.24, 1.12)
    const yaw = ((1 - frame.dir) * Math.PI) / 2
    const stride = falling ? ease(elapsed, 0, 0.5) * 1.03 : 0
    // Follow the step over the edge, then glide back to the landing tile.
    const follow = fell ? ease(elapsed, 0, 0.5) * (1 - ease(elapsed, 0.77, 1.52)) : 0
    const dip = follow * ease(elapsed, 0.25, 0.88)
    pivot.set(
      x(frame.pos) + Math.sin(yaw) * follow,
      (short ? 1.35 : fell ? 1.29 : 1.22) - 1.7 * dip,
      z(frame.pos) + Math.cos(yaw) * follow,
    )
    focus.copy(pivot).applyQuaternion(inverse).sub(center)
    // Orbit around Lumi without moving the projected centre of the close-up.
    camera.quaternion.copy(boardRotation).slerp(frontRotation, zoom)
    camera.position.copy(boardPosition)
    if (zoom)
      camera.position
        .sub(pivot)
        .applyQuaternion(inverse)
        .applyQuaternion(camera.quaternion)
        .add(pivot)
    skyWorld.position.copy(camera.position)
    skyWorld.quaternion.copy(camera.quaternion)
    const boardUnit = Math.max(extent.y / area.height, extent.x / area.width) * 1.09
    // Frame Lumi independently of the board size, leaving space for the speech bubble.
    const portraitUnit = Math.max((short ? 2 : 2.65) / area.height, 1.92 / area.width)
    const unit = T.MathUtils.lerp(boardUnit, portraitUnit, zoom)
    camera.left = -(area.left + area.width / 2) * unit + focus.x * zoom
    camera.right = camera.left + size.width * unit
    camera.top = (area.top + area.height / 2) * unit + focus.y * zoom
    camera.bottom = camera.top - size.height * unit
    skyTime.value = t
    screen.value.set(size.width, size.height)
    const span = Math.min(size.width, size.height)
    clouds.forEach((bank, i) => {
      const near = i < 3
      const phase = i * 2.41
      const drift = Math.sin(t * (near ? 0.16 : 0.095) + phase)
      const u = (i % 3) * 0.45 + (near ? 0.03 : 0.14) + drift * 0.115
      const v = (near ? 0.95 : 0.09) + Math.sin(phase + t * 0.29) * 0.032
      bank.position.set(
        camera.left + u * size.width * unit,
        camera.top - v * size.height * unit,
        -38,
      )
      bank.scale.setScalar(span * unit * (near ? 0.071 : 0.052))
    })
    planet.rotation.z = 0.125 * Math.sin(t * 0.47)
    planet.rotation.x = 0.09 * Math.sin(t * 0.35)
    planet.position.set(
      camera.left + area.width * unit * (0.18 + 0.023 * Math.sin(t * 0.31)),
      camera.top - (area.top + area.height * (0.21 + 0.026 * Math.sin(t * 0.59))) * unit,
      -40,
    )
    planet.scale.setScalar(Math.min(area.height, area.width) * unit * 0.082)
    camera.updateProjectionMatrix()
    lights({ look: 'Magical Morning', ambient: 1, sun: 0.94, azimuth: -1.05, shadow: 0 }, t)

    const progress = Math.min(1, elapsed / 0.39)
    const destinationX = x(frame.pos),
      destinationZ = z(frame.pos)
    const moving = progress < 1 && (from.x !== destinationX || from.z !== destinationZ)
    marker.position.set(
      T.MathUtils.lerp(from.x, destinationX, progress),
      T.MathUtils.lerp(from.y, (pads.get(frame.pos)?.scale.y ?? 0) * 0.13, moving ? progress : 1),
      T.MathUtils.lerp(from.z, destinationZ, progress),
    )
    const turn = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
    marker.rotation.y = turnFrom + turn(turnFrom, yaw) * T.MathUtils.smoothstep(progress, 0, 0.8)
    const puzzled = !!frame.reason && !victory && !moving && !falling
    const facing = fell
      ? ease(elapsed, 0.14, 0.55)
      : puzzled || victory
        ? ease(
            elapsed,
            victory || from.x !== destinationX || from.z !== destinationZ ? 0.39 : 0,
            0.83,
          )
        : 0
    // Keep the board anchor on the last valid tile. Only Lumi travels past the edge.
    const drop = falling ? T.MathUtils.clamp((elapsed - 0.23) / 0.81, 0, 1) : 0
    const rescue = fell && !falling ? 1 - ease(elapsed, 1.04, 1.62) : 0
    pawn.position.set(
      0,
      0.12 * Math.sin(drop * Math.PI) - 3.9 * drop * drop + 0.74 * rescue,
      stride,
    )
    pawn.scale.setScalar(falling ? 1 - ease(elapsed, 0.8, 1.04) : 1 - rescue)
    pawn.rotation.set(
      drop ** 3 * 0.8 - (victory || fell ? 0.25 * facing * (1 - zoom) : 0),
      turn(marker.rotation.y, faceAngle) * facing,
      0.35 * Math.sin(drop * Math.PI),
      'YXZ',
    )
    pointer.visible = !frame.reason
    burst.visible = victory || rescue > 0
    if (burst.visible) {
      burst.quaternion.copy(camera.quaternion)
      burst.position.copy(marker.position)
      burst.position.y += victory ? 0.93 : 0.25
      stars.forEach((star, i) => {
        const angle = i * 2.4
        const u = still
          ? 0.48
          : victory
            ? T.MathUtils.clamp((elapsed - 0.66 - (i % 4) * 0.13) / 1.65, 0, 1)
            : 1 - rescue
        const radius = victory ? (0.59 + u * 0.58) * (1 + (i % 3) * 0.17) : 0.78
        star.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius + (victory ? 0.55 * u - 1.3 * u * u : u),
          0.4 + Math.sin(angle * 3) * 0.32,
        )
        star.rotation.z = angle + u * 4
        star.scale.setScalar((victory ? 0.16 + (i % 4) * 0.03 : 0.2) * Math.sin(Math.PI * u))
      })
    }
    head.copy(marker.position)
    head.y = victory || fell ? 2.08 : 1.8 + 0.09 * portrait
    camera.updateMatrixWorld()
    const top = head.project(camera).y
    head.copy(marker.position).project(camera)
    gold.emissiveIntensity = 0.28 + 0.54 * (0.5 + 0.5 * Math.sin(t * 3))
    goal.quaternion
      .copy(camera.quaternion)
      .multiply(goalTilt.setFromAxisAngle(axis, 0.09 * Math.sin(t * 1.7)))
    goal.visible = frame.grid[frame.pos] !== '*'
    goal.position.y = 0.67 + Math.sin(t * 3) * 0.08
    return {
      moving:
        moving ||
        (!frame.reason && elapsed < 0.5 && (from.x !== destinationX || from.z !== destinationZ)),
      puzzled,
      falling,
      fell,
      portrait,
      scratch: still
        ? 0
        : Math.sin(12 * (elapsed - 1.18)) *
          ease(elapsed, 1.12, 1.32) *
          (1 - ease(elapsed, 2.64, 2.97)),
      faceReady: victory
        ? zoom >= 0.99
        : short
          ? elapsed >= 1.16
          : fell
            ? elapsed >= 1.62
            : facing > 0.82,
      x: ((head.x + 1) * size.width) / 2,
      y: ((1 - top) * size.height) / 2,
      feet: ((1 - head.y) * size.height) / 2,
    }
  }
  return {
    scene,
    camera,
    pawn,
    update,
    dispose() {
      pawn.clear()
      scope.dispose()
    },
  }
}
