import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { supportsWebGL2 } from '@/engine/rendering/config'
import { useOnStage } from '@/engine/animation/experience'
import { Resources } from '@/engine/scene/resources'
import { rig } from '@/engine/lighting/rig'
import { group, batch, contacts, mesh } from '@/engine/environment/forms'
import { surface } from '@/engine/materials/library'
import { assemble, type Actor } from '@/engine/character/actor'
import { AssetShelf, loadPart } from '@/engine/character/assets'
import { bodies, type Lumi } from '@/engine/character/config'
import { mathStar } from './mathStar'
import { starter } from '../avatar/catalog'
import { cast, folder, motions } from '../landing/stage'
import { designsPath, compatible, type Design } from '../family/demoProfiles'
import { adventureRequest } from './useAdventure'

type Props = {
  footerHeight: number
  winner: 0 | 1 | 'tie' | null
  facing: boolean
  avatar: Lumi
  opponent: string
  quiet: boolean
  scores: number[]
}

function finalExpression(winner: Props['winner'], player: number, elapsed: number) {
  if (winner === null) return 'Senang'
  if (winner === 'tie') return 'Senyum lebar'
  if (winner === player) return 'Merayakan'
  return elapsed > 3 ? 'Semangat' : 'Murung'
}

function arena() {
  const scope = new Resources(),
    root = scope.root,
    scene = new T.Scene()
  const camera = new T.OrthographicCamera(-8, 8, 5, -5, 0.1, 80)
  camera.position.z = 32
  scene.add(root)
  const light = rig(scope, 10)
  root.children.find((l) => l instanceof T.PointLight)?.position.set(-6, 3, 1)
  const sky = document.createElement('canvas')
  sky.width = 4
  sky.height = 256
  const ctx = sky.getContext('2d')!,
    grad = ctx.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#55b8ef')
  grad.addColorStop(0.55, '#bdecff')
  grad.addColorStop(1, '#edf6ff')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 4, 256)
  const bg = scope.keep(new T.CanvasTexture(sky))
  bg.colorSpace = T.SRGBColorSpace
  scene.background = bg
  const clay = surface('Plastik lembut', '#ffffff')
  const box = new RoundedBoxGeometry(1, 1, 1, 2, 0.13)
  const ball = new T.SphereGeometry(1, 12, 9)
  const rod = new T.CylinderGeometry(1, 1, 1, 24)
  const shadow = contacts(scope, 32)
  const tower = group(root)
  tower.rotation.x = 0.23
  const stone = batch(tower, box, clay, 45, false),
    drums = batch(tower, rod, clay, 10, false)
  drums([0, -0.09, 0], [1.09, 0.32, 1.09], '#91cf48')
  drums([0, -0.34, 0], [0.98, 0.33, 0.98], '#bc8047')
  drums([0, 0.76, 0], [0.68, 1.45, 0.68], '#e6bb86')
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 9; k++) {
      const a = ((k + j * 0.5) * Math.PI * 2) / 9
      stone(
        [0.63 * Math.sin(a), 0.22 + j * 0.325, 0.63 * Math.cos(a)],
        [0.47, 0.31, 0.19],
        (k + j) % 3 ? '#ffe1b2' : '#f4c78a',
        [0, a, 0],
      )
    }
  drums([0, 1.42, 0], [0.81, 0.19, 0.81], '#ffde9f')
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    stone([0.68 * Math.sin(a), 1.62, 0.68 * Math.cos(a)], [0.32, 0.34, 0.26], '#ffdcac', [
      0,
      a,
      0,
    ])
  }
  drums([0, 1.91, 0], [0.036, 0.98, 0.036], '#aa6727')
  drums([0, 2.4, 0], [0.078, 0.12, 0.078], '#ffbd39')
  stone([0.26, 2.18, 0], [0.5, 0.31, 0.06], '#ff514a', [0, 0, -0.1])
  const banners = group(root)
  const cord = batch(banners, box, clay, 24, false)
  const flags = batch(banners, new T.ConeGeometry(1, 1, 3), clay, 24, false)
  for (const s of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const x = (i + 0.5) / 12,
        y = 1.8 * (x - 0.45) ** 2
      const slope = (s * 3.6 * (x - 0.45)) / (12 * 0.04)
      cord(
        [s * (0.07 + 0.04 * i), y, 0],
        [0.041 * Math.hypot(1, slope), 0.024, 0.04],
        '#946439',
        [0, 0, Math.atan(slope)],
      )
      flags(
        [s * (0.07 + 0.04 * i), y - 0.16, 0],
        [0.019, 0.32, 0.06],
        ['#ff5b45', '#ffd23b', '#247ee0'][i % 3]!,
        [0, 0, Math.PI],
      )
    }
  const clouds = Array.from({ length: 9 }, (_, i) => {
    const puff = group(root)
    const fluff = batch(puff, ball, surface('Awan', '#f5fbff'), 5, false)
    for (let j = 0; j < 5; j++) {
      const r = 0.33 + 0.29 * Math.sin(j * 1.25 + i) ** 2
      fluff([0.48 * (j - 2), r * 0.5, 0], [r * 1.3, r, r], '#ffffff')
    }
    puff.scale.setScalar(i < 5 ? 0.65 : 1.4)
    return puff
  })
  const star = mathStar()
  const gold = surface('Emas')
  const islands = [-1, 1].map((s, i) => {
    const color = i ? '#ff5941' : '#247edf'
    const seat = group(root)
    const base = group(seat)
    const land = batch(base, box, clay, 7, false)
    land([0, -0.075, -0.8], [0.982, 1, 0.68], '#915337')
    land([0, -0.05, -0.51], [0.994, 0.995, 0.54], '#b37d4c')
    land([0, -0.022, -0.23], [1, 1, 0.38], '#649e33')
    land([0, 0, 0], [1, 0.99, 0.31], '#a4df46')
    land([0, 0, 0.15], [0.906, 0.895, 0.16], '#9c754a')
    land([0, 0.01, 0.206], [0.896, 0.88, 0.13], '#f6d8a7')
    const border = batch(base, box, clay, 50, false)
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 13; j++)
        border(
          [(j - 6) * 0.064, 0.425 * sign, 0.29],
          [0.062, 0.047, 0.09],
          j % 2 ? '#ffedc7' : '#ffda9e',
        )
      for (let j = 0; j < 11; j++)
        border(
          [0.43 * sign, (j - 5) * 0.073, 0.29],
          [0.042, 0.07, 0.09],
          j % 2 ? '#ffebbc' : '#ffdc9b',
        )
    }
    const tufts = batch(base, new T.ConeGeometry(1, 1, 5), clay, 120, false)
    for (let j = 0; j < 40; j++) {
      const x = (j % 2 ? 1 : -1) * (0.467 + 0.01 * Math.sin(j * 3)),
        y = ((j % 20) - 9.5) * 0.043
      for (const k of [-1, 0, 1])
        tufts(
          [x + 0.009 * k, y, 0.32],
          [0.008, 0.03 + 0.015 * Math.sin(j), 0.07],
          k ? '#c9f164' : '#77c82e',
          [0.3, 0, -k * 0.61],
        )
    }
    const stand = group(seat)
    stand.rotation.x = 0.25
    const steps = batch(stand, box, clay, 8, false)
    steps([0, -0.23, 0], [2.1, 0.42, 1.34], '#b28461')
    steps([0, -0.07, 0], [2.24, 0.18, 1.46], '#ffe3ac')
    steps([0, -0.25, 0.68], [1.73, 0.21, 0.1], color)
    shadow(stand, [0, 0.03, 0], 1.45, 0.74)
    const pawn = group(stand, [0, 0.04, 0])
    const prop = group(seat)
    prop.rotation.set(0.24, -s * 0.28, s * 0.09)
    const wood = batch(prop, box, clay, 8, false)
    const beads = batch(prop, ball, clay, 18, false)
    wood([0, 0.05, 0], [1.7, 0.2, 0.47], '#ce874b')
    for (const j of [-1, 1]) wood([j * 0.72, 0.59, 0], [0.13, 1.1, 0.16], '#af6234')
    for (let r = 0; r < 3; r++) {
      wood([0, 0.35 + r * 0.28, 0], [1.45, 0.062, 0.068], '#b66b2c')
      for (let k = 0; k < 6; k++)
        beads(
          [-0.55 + k * 0.172 + (k > r + 1 ? 0.21 : 0), 0.35 + r * 0.28, 0],
          [0.085, 0.12, 0.12],
          ['#299ae8', '#ffbd38', '#ff6650'][r]!,
        )
    }
    const balloon = group(seat)
    const hull = batch(balloon, ball, clay, 10, false)
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5
      hull(
        [Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28],
        [0.17, 0.54, 0.17],
        j % 2 ? '#ffdd82' : color,
      )
    }
    const basket = batch(balloon, box, clay, 3, false)
    basket([0, -0.72, 0], [0.29, 0.19, 0.25], '#c78348')
    for (const j of [-1, 1])
      basket([0.13 * j, -0.53, 0], [0.023, 0.35, 0.023], '#9f6134', [0, 0, 0.23 * -j])
    const pencil = group(seat)
    const pencilBody = batch(pencil, rod, clay, 2, false)
    pencilBody([0, 0.58, 0], [0.18, 1.16, 0.18], color)
    mesh(pencil, new T.ConeGeometry(0.18, 0.43, 10), surface('Kayu', '#ffda9d'), [0, 1.37, 0])
    mesh(
      pencil,
      new T.ConeGeometry(0.075, 0.17, 10),
      surface('Plastik lembut', color),
      [0, 1.51, 0],
    )
    pencil.rotation.z = -s * 0.19
    const footShadow = group(seat)
    footShadow.rotation.x = Math.PI / 2
    shadow(footShadow, [0, 0, 0], 1.16, 0.18)
    const stars = group(seat)
    stars.visible = false
    for (let j = 0; j < 6; j++) mesh(stars, star, gold, [0, 0, 0])
    return { s, seat, base, pawn, stand, prop, balloon, pencil, stars, footShadow }
  })
  function arrange(w: number, h: number, facing: boolean, final: boolean) {
    const width = (w / h) * 10,
      narrow = w / h <= 1.04,
      compact = narrow && h <= 736
    camera.left = -width / 2
    camera.right = width / 2
    camera.updateProjectionMatrix()
    banners.visible = !final && !narrow && !facing
    tower.visible = !final && (facing ? Math.min(w, h) > 352 : !narrow)
    const towerSize = facing ? Math.min(width, 10) * 0.06 : Math.min(width * 0.064, 0.78)
    tower.position.set(0, facing ? -towerSize * 0.88 : 1.74, 0)
    tower.scale.setScalar(towerSize)
    banners.position.set(0, 3.64, -2)
    banners.scale.x = width
    islands.forEach(
      ({ s, seat, base, stand, pawn, prop, balloon, pencil, stars, footShadow }, i) => {
        footShadow.visible = final
        stars.visible = false
        base.visible = stand.visible = !final
        if (final) {
          // The camera stays level with both faces. Rotate each seat, never the facial rig.
          if (pawn.parent !== seat) seat.add(pawn)
          prop.visible = balloon.visible = pencil.visible = false
          seat.rotation.z = !facing ? 0 : w > h ? (s * Math.PI) / 2 : i ? 0 : Math.PI
          seat.position.set(
            facing && w <= h ? 0 : (s * width) / 4,
            facing && w <= h ? -s * 2.5 : 0,
            0,
          )
          return
        }
        if (pawn.parent !== stand) {
          stand.add(pawn)
          pawn.position.set(0, 0.04, 0)
          pawn.scale.setScalar(1)
        }
        if (facing) {
          // One local coordinate system per seat, mirrored by rotation around the camera axis.
          const across = Math.min(10, width)
          const depth = Math.max(10, width) / 2
          const scale = Math.min(depth * 0.059, across * 0.063)
          seat.position.set(w > h ? (s * width) / 4 : 0, w > h ? 0 : -s * 2.5, 0)
          seat.rotation.z = w > h ? (s * Math.PI) / 2 : i ? 0 : Math.PI
          base.position.set(0, -0.085 * depth, -1.3)
          base.scale.set(across * 0.98, depth * 0.78, 1)
          stand.position.set(-0.387 * across, 0.264 * depth, 1)
          stand.scale.setScalar(scale)
          prop.visible = true
          prop.position.set(0.387 * across, 0.277 * depth, 0.12)
          prop.scale.setScalar(scale * 1.18)
          balloon.visible = pencil.visible = false
          return
        }
        seat.position.set(0, 0, 0)
        seat.rotation.z = 0
        const x = narrow ? 0 : s * width * 0.254,
          y = narrow ? (compact ? 1.66 : 1.82) - 4.36 * i : -0.93
        const scale = narrow
          ? Math.min(width * 0.062, compact ? 0.225 : 0.32)
          : Math.min(width * 0.045, 0.74)
        base.position.set(x, y, -1.3)
        base.scale.set(
          width * (narrow ? 0.98 : 0.456),
          narrow ? (compact ? 3.36 : 3.62) : 5.86,
          1,
        )
        stand.scale.setScalar(scale)
        stand.position.set(
          narrow ? -width * 0.36 : s * width * 0.395,
          y + (narrow ? (compact ? 1.5 : 1.62) : 2.69),
          1,
        )
        balloon.visible = prop.visible = pencil.visible = !narrow
        prop.position.set(s * width * 0.14, 1.76, 0.12)
        prop.scale.setScalar(scale * 0.92)
        pencil.position.set(s * width * 0.473, 1.66, 0.32)
        pencil.scale.setScalar(scale * 1.12)
        balloon.scale.setScalar(0.84)
        balloon.position.x = s * width * 0.3
      },
    )
    return width
  }
  function move(t: number, width: number) {
    light({ look: 'Magical Morning', ambient: 1, sun: 0.97, azimuth: -0.7, shadow: 0 }, t)
    clouds.forEach((cloud, i) =>
      cloud.position.set(
        (((i * 0.342) % 1) - 0.5) * width + Math.sin(0.17 * t + i) * 0.85,
        i < 5 ? 2.2 + Math.sin(i * 3.71) * 1.6 : -5.13 + 0.5 * Math.cos(i),
        -8,
      ),
    )
    islands.forEach(({ balloon }, i) => {
      balloon.position.y = 3.43 + Math.sin(t * 0.66 + i * 2) * 0.18
      balloon.rotation.z = 0.1 * Math.sin(t + i)
    })
  }
  return {
    scene,
    camera,
    islands,
    arrange,
    move,
    dispose() {
      for (const obj of islands) obj.pawn.clear()
      scope.dispose()
    },
  }
}

function View({ avatar, opponent, quiet, scores, facing, winner, footerHeight }: Props) {
  const { gl, size, invalidate } = useThree()
  const stageRef = useRef<ReturnType<typeof arena> | null>(null)
  const still = useEffectEvent(() => quiet)
  useLayoutEffect(() => {
    const stage = arena()
    stageRef.current = stage
    return () => {
      stageRef.current = null
      stage.dispose()
    }
  }, [])
  const width = useRef(0),
    clock = useRef(0)
  const heroes = useRef<(Actor | undefined)[]>([])
  const looks = useRef<Lumi[]>([])
  useLayoutEffect(() => {
    invalidate()
  }, [footerHeight, invalidate])
  const previous = useRef([0, 0])
  const finaleTime = useRef(0)
  const final = winner !== null
  const reactions = useRef<string[]>([])
  useLayoutEffect(() => {
    finaleTime.current = 0
    reactions.current = []
    invalidate()
  }, [winner, invalidate])
  useLayoutEffect(() => {
    width.current = stageRef.current!.arrange(size.width, Math.max(1, size.height), facing, final)
    invalidate()
  }, [size.width, size.height, invalidate, facing, final])
  useEffect(() => {
    const stage = stageRef.current!
    const ctrl = new AbortController(),
      signal = ctrl.signal
    const shelf = new AssetShelf((detail, s) => loadPart(detail, s, folder))
    const other =
      opponent === 'sora'
        ? Promise.resolve({ ...starter, hair: 2, skin: 3, fabric: 1 })
        : opponent === 'luna'
          ? Promise.resolve(starter)
          : adventureRequest<Design>(designsPath + '/' + opponent, signal).then(
              (p) => compatible(p) ?? starter,
            )
    void Promise.all([cast(signal), other])
      .then(async ([book, rival]) => {
        if (signal.aborted) return
        looks.current = [avatar, rival]
        await Promise.all(
          looks.current.map(async (look, i) => {
            const hero = await assemble(shelf, book, look, 'Rendah', signal, motions)
            if (signal.aborted) {
              hero.dispose()
              return
            }
            heroes.current[i] = hero
            stage.islands[i]!.pawn.add(hero.root)
            if (still()) hero.animation.pose('Idle')
            else hero.animation.play('Wave', false, 0.15)
            invalidate()
          }),
        )
      })
      .catch(() => {
        /* The accessible boards remain available without the avatar pack. */
      })
    return () => {
      ctrl.abort()
      for (const hero of heroes.current) hero?.dispose()
      heroes.current = []
    }
  }, [avatar, opponent, invalidate])
  useFrame((_, dt) => {
    const stage = stageRef.current
    if (!stage) return
    const delta = quiet ? 0 : Math.min(0.06, dt)
    clock.current += delta
    stage.move(clock.current, width.current)
    if (final && heroes.current[0] && heroes.current[1]) finaleTime.current += delta
    const time = finaleTime.current
    const depth = facing ? Math.max(10, width.current) / 2 : 10
    const across = facing ? Math.min(10, width.current) : width.current / 2
    heroes.current.forEach((hero, i) => {
      if (!hero) return
      const hit = scores[i]! > previous.current[i]!
      previous.current[i] = scores[i]!
      const look = looks.current[i]!
      const expression = finalExpression(winner, i, time)
      if (final) {
        const zoom = quiet ? 1 : T.MathUtils.smootherstep(time, 0, 0.65)
        // Measure the controls in seat coordinates, including after device rotation.
        const footer = (footerHeight * 10) / Math.max(1, size.height)
        const space = Math.max(0, depth - footer)
        const scale = Math.min(across * 0.69, space * 0.365) * (0.8 + 0.2 * zoom)
        const { pawn, stars, footShadow } = stage.islands[i]!
        const feet = footer / 2 - 1.2 * scale
        pawn.scale.setScalar(scale / bodies[look.body]!.height)
        pawn.position.set(0, feet, 1)
        footShadow.position.set(0, feet, 0)
        footShadow.scale.setScalar(scale)
        const eyeLine = feet + 1.58 * scale
        stars.visible = winner === i || winner === 'tie'
        if (stars.visible) {
          const reach = Math.min(across * 0.42, scale * 1.06)
          stars.children.forEach((star, j) => {
            const row = j % 3
            const pulse = Math.sin(time * 2.3 + j * 1.7)
            star.position.set(
              (j < 3 ? -1 : 1) * reach * (row === 1 ? 1 : 0.81),
              eyeLine + (0.52 - row * 0.43 + 0.045 * pulse) * scale,
              -1,
            )
            star.rotation.set(0.12, 0.47 * pulse, j * 0.5 + 0.16 * pulse)
            star.scale.setScalar(reach * (row === 1 ? 0.12 : 0.22) * (1 + 0.13 * pulse) * zoom)
          })
        }
        hero.root.rotation.y = 0
        if (reactions.current[i] !== expression) {
          const motion = winner === i ? 'Cheer' : expression === 'Murung' ? 'Idle' : 'Wave'
          if (quiet) hero.animation.pose(motion)
          else hero.animation.play(motion, false, 0.18)
        }
      } else {
        hero.root.rotation.y = i ? -0.13 : 0.13
        if (!reactions.current[i] && !hit && hero.animation.current !== 'Wave') {
          if (quiet) hero.animation.pose('Idle')
          else hero.animation.play('Idle', true, 0.15)
        } else if (hit) {
          if (quiet) hero.animation.pose('Cheer')
          else hero.animation.play('Cheer', false, 0.16)
        }
      }
      reactions.current[i] = expression
      hero.frame(
        clock.current,
        delta,
        look,
        {
          expression,
          intensity: final ? 1 : 0.86,
          viseme: 'Diam',
          gaze: expression === 'Murung' && time < 1.4 ? 'Bawah' : 'Kamera',
          blink: !quiet,
        },
        quiet,
        0,
        0,
        0,
        false,
      )
      if (expression === 'Murung') {
        const bow = quiet
          ? 0.11
          : 0.15 *
            T.MathUtils.smoothstep(time, 0.2, 0.95) *
            (1 - T.MathUtils.smoothstep(time, 1.7, 2.9))
        hero.skeleton.getBoneByName('Head')?.rotateX(bow)
      }
    })
    const canvas = gl.domElement.dataset
    if (final && reactions.current[0] && reactions.current[1]) {
      const expressions = reactions.current.join(',')
      if (canvas.expressions !== expressions) canvas.expressions = expressions
    } else if (canvas.expressions) delete canvas.expressions
    gl.render(stage.scene, stage.camera)
    if (!canvas.battle) canvas.battle = 'ready'
  }, 1)
  return null
}
export function BattleArena(props: Props) {
  const { ref, running } = useOnStage<HTMLDivElement>()
  const [state, report] = useState<RendererState>('loading')
  const [supported] = useState(supportsWebGL2)
  return (
    <div className="mb-scenery" aria-hidden="true" ref={ref}>
      {supported && state !== 'error' && state !== 'off' && (
        <StageCanvas
          level="Sedang"
          state={state}
          report={report}
          defaultLights={false}
          playing={running && !props.quiet}
        >
          <View {...props} quiet={props.quiet || !running} />
        </StageCanvas>
      )}
    </div>
  )
}
