import { useEffect, useState, useRef, useLayoutEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  Color,
  Raycaster,
  Vector2,
  CylinderGeometry,
  Group,
  MeshBasicMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  MathUtils,
} from 'three'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { supportsWebGL2, type Quality } from '@/engine/rendering/config'
import { Adaptive } from '@/engine/rendering/profiles'
import { useExperience, useOnStage, useScene } from '@/engine/animation/experience'
import { Director, lens } from '@/engine/camera/Director'
import { mesh, group, batch } from '@/engine/environment/forms'
import { surface } from '@/engine/materials/library'
import { token } from '@/design/palette'
import { Resources } from '@/engine/scene/resources'
import { AssetShelf, loadPart } from '@/engine/character/assets'
import { assemble, type Actor } from '@/engine/character/actor'
import type { Lumi } from '@/engine/character/config'
import { Meter } from '@/engine/performance/Meter'
import { cast, folder, motions, stage } from '@/features/landing/stage'
import { SecondaryButton } from '@/components/ui'
import { lanternScene } from './lanternScene'
import type { GardenPlay } from './learning'
import { catalog } from './catalog'

const positions = [
  [-4.2, 0, 1.3],
  [0, 0.3, 1.4],
  [4.2, 0, 1.3],
  [-4, -0.1, -3.2],
  [0, 0.15, -3.5],
  [4, -0.1, -3.2],
] as const
type SceneProps = {
  game: GardenPlay | null
  avatar: Lumi
  focus: number
  garden: boolean
  zoom: number
  yaw: number
  intro: boolean
  paused: boolean
  reduced: boolean
  lang: string
  select: (n: number) => void
}
type Garden = Awaited<ReturnType<typeof stage>>
type Pack = Awaited<ReturnType<typeof cast>>

function buildMap(scope: Resources) {
  const soil = surface('Batu', '#bb96dd')
  const top = new CylinderGeometry(1.48, 1.53, 0.22, 22)
  const island = new CylinderGeometry(1.55, 0.38, 0.84, 12)
  const rings = new TorusGeometry(0.55, 0.065, 8, 36)
  const spheres = new SphereGeometry(1, 10, 7)
  const cloud = surface('Plastik lembut', '#ffffff')
  const clouds = Array.from({ length: 5 }, (_, i) => {
    const node = group(scope.root, [-7 + i * 3.3, -0.8, -5 + (i % 2) * 7])
    const puff = batch(node, spheres, cloud, 4)
    for (let b = 0; b < 4; b++)
      puff([b * 0.39, 0.1 * Math.sin(b), 0], [0.72, 0.27, 0.34], '#ffffff')
    return node
  })
  const lights = batch(scope.root, spheres, new MeshBasicMaterial({ color: '#fff1bb' }), 90)
  for (const [i, a] of positions.entries()) {
    const b = positions[(i + 1) % positions.length]!
    for (let step = 1; step < 15; step++) {
      const t = step / 15
      lights(
        [
          MathUtils.lerp(a[0], b[0], t),
          MathUtils.lerp(a[1], b[1], t) + 0.3 + Math.sin(Math.PI * t) * 0.22,
          MathUtils.lerp(a[2], b[2], t),
        ],
        [0.035, 0.035, 0.035],
        '#fff1bb',
      )
    }
  }
  const islands = positions.map((at, index) => {
    const node = group(scope.root, [...at])
    const tone = token('color-' + catalog.worlds[index]!.accent)
    mesh(node, island, soil, [0, -0.48, 0])
    mesh(node, top, surface('Daun', tone), [0, 0, 0])
    const glow = new MeshBasicMaterial({ color: tone })
    mesh(node, rings, surface('Emas'), [0, 0.67, 0])
    const halo = mesh(node, rings, glow, [0, 0.67, 0.09], [0.86, 0.86, 0.86], false)
    const trees = batch(node, spheres, surface('Daun', '#ffffff'), 4)
    for (let i = 0; i < 4; i++)
      trees([-1 + i * 0.67, 0.34, -0.62], [0.23, 0.46, 0.23], tone, [0, 0, (i - 1.5) * 0.24])
    return { node, halo, glow }
  })
  return { clouds, islands }
}

function View(
  props: SceneProps & {
    level: Quality
    running: boolean
    assetError: () => void
    ready: () => void
    metric: (p95: number) => void
  },
) {
  const { scene, gl, invalidate } = useThree()
  const local = useRef(props)
  useLayoutEffect(() => {
    local.current = props
  })
  const [director] = useState(() => new Director())
  const [frame] = useState(() => lens('Panorama'))
  const [meter] = useState(() => new Meter())
  const [shelf] = useState(
    () => new AssetShelf((detail, signal) => loadPart(detail, signal, folder)),
  )
  const [anchor] = useState(() => new Group())
  const [target] = useState(() => new Vector3())
  const mapCameraRef = useRef(director.camera)
  const map = useRef<ReturnType<typeof buildMap> | null>(null)
  const activity = useRef<ReturnType<typeof lanternScene> | null>(null)
  const gameCamera = useRef(director.camera)
  const playing = !!props.game
  useEffect(() => {
    if (!playing) return
    const board = lanternScene(props.level === 'Rendah')
    activity.current = board
    scene.add(board.root)
    invalidate()
    return () => {
      activity.current = null
      board.dispose()
    }
  }, [playing, scene, invalidate, props.level])
  const actor = useRef<Actor | null>(null)
  const garden = useRef<Garden | null>(null)
  const [book, setBook] = useState<Pack>()
  const clock = useRef({ result: '', time: 0, focus: -2, garden: false })
  const { avatar, level, garden: inside } = props

  useEffect(() => {
    const scope = new Resources()
    scene.background = new Color('#dcdafa')
    map.current = buildMap(scope)
    scene.add(scope.root, anchor)
    return () => {
      anchor.removeFromParent()
      scope.dispose()
      map.current = null
      scene.background = null
    }
  }, [scene, anchor])

  useEffect(() => {
    const controller = new AbortController()
    void cast(controller.signal)
      .then((catalog) => {
        if (!controller.signal.aborted) setBook(catalog)
      })
      .catch(() => {
        if (!controller.signal.aborted) local.current.assetError()
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!book) return
    const controller = new AbortController()
    let committed = false
    void assemble(shelf, book, avatar, level, controller.signal, motions)
      .then((next) => {
        if (controller.signal.aborted) return
        committed = true
        actor.current?.dispose()
        actor.current = next
        next.animation.play('Wave', false, 0.2)
        anchor.add(next.root)
        gl.domElement.dataset.avatar = [avatar.hair, avatar.outfit, avatar.skin].join('-')
        local.current.ready()
        invalidate()
      })
      .catch(() => {
        if (!controller.signal.aborted) local.current.assetError()
      })
    return () => {
      if (!committed) controller.abort()
    }
  }, [anchor, avatar, book, shelf, level, gl, invalidate])

  useEffect(
    () => () => {
      actor.current?.dispose()
      actor.current = null
      gl.domElement.dataset.released = String(shelf.size)
    },
    [gl, shelf],
  )

  useEffect(() => {
    if (!inside || !book) return
    const controller = new AbortController()
    void stage(level, book, controller.signal)
      .then((next) => {
        if (controller.signal.aborted) {
          next.scope.dispose()
          return
        }
        garden.current = next
        scene.add(next.scope.root)
        next.activate(clock.current.time)
        invalidate()
      })
      .catch(() => {
        if (!controller.signal.aborted) local.current.assetError()
      })
    return () => {
      controller.abort()
      if (actor.current?.root.parent !== anchor && actor.current) anchor.add(actor.current.root)
      if (garden.current) {
        garden.current.scope.dispose()
        const canvas = gl.domElement
        canvas.dataset.gardenReleases = String(Number(canvas.dataset.gardenReleases ?? 0) + 1)
      }
      garden.current = null
      invalidate()
    }
  }, [inside, book, level, scene, anchor, gl, invalidate])

  useEffect(() => {
    invalidate()
  }, [props.focus, props.zoom, props.yaw, props.game, props.paused, invalidate])

  useEffect(() => {
    const canvas = gl.domElement
    const ray = new Raycaster()
    let start = 0
    let vertical = 0
    function down(event: PointerEvent) {
      start = event.clientX
      vertical = event.clientY
    }
    function up(event: PointerEvent) {
      if (
        (local.current.garden && !local.current.game) ||
        Math.hypot(event.clientX - start, event.clientY - vertical) > 12 ||
        !map.current
      )
        return
      const bounds = canvas.getBoundingClientRect()
      ray.setFromCamera(
        new Vector2(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          (-(event.clientY - bounds.top) / bounds.height) * 2 + 1,
        ),
        local.current.game ? gameCamera.current : mapCameraRef.current,
      )
      const board = activity.current,
        game = local.current.game
      if (board && game) {
        if (ray.intersectObject(board.lamp, true).length) game.submit()
        else
          board.bulbs.forEach(({ bulb }, i) => {
            const option = game.options[i]
            if (option && bulb.visible && ray.intersectObject(bulb, true).length)
              game.choose(option.id)
          })
        return
      }
      const items = map.current.islands.map((item) => item.node)
      let hit = ray.intersectObjects(items, true)[0]?.object
      while (hit && hit.parent !== items[0]?.parent) hit = hit.parent ?? undefined
      const found = items.findIndex((item) => item === hit)
      if (found >= 0) local.current.select(found)
    }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointerup', up)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointerup', up)
    }
  }, [gl])

  useFrame(({ size }, delta) => {
    if (gl.getContext().isContextLost() || !map.current) return
    const current = local.current
    const hero = actor.current
    const inside = current.garden ? garden.current : null
    const active = current.running && !current.reduced && !current.paused
    const dt = active ? Math.min(delta, 0.06) : 0
    clock.current.time += dt
    const t = clock.current.time
    const focus = positions[current.focus]
    const targetAt = focus ?? positions[0]!
    const aspect = size.width / Math.max(1, size.height)
    const span = aspect < 1 ? 19.8 : 15.6
    const near = !!focus && !current.intro
    frame.frame = near
      ? [targetAt[0] * 0.54, 6.8, span * 0.87, targetAt[0] * 0.64, 0, targetAt[2] * 0.48]
      : [0, current.intro ? 10 : 8.2, span, 0, -0.02, -0.9]
    frame.zoom = current.zoom
    frame.yaw = current.yaw
    const mapCamera = director.update(frame, aspect, t, dt, !active, false)
    mapCameraRef.current = mapCamera
    const room = inside?.update('gate', t, dt, !active, aspect, 1, 0, 0)
    map.current.islands.forEach(({ node, halo, glow }, index) => {
      node.visible = !room
      node.position.y = positions[index]![1] + (active ? Math.sin(t * 0.8 + index) * 0.095 : 0)
      halo.scale.setScalar(
        index === current.focus ? 1 + (active ? Math.sin(t * 3) * 0.075 : 0) : 0.78,
      )
      glow.opacity = index === current.focus || index === 0 ? 1 : 0.48
      glow.transparent = true
    })
    map.current.clouds.forEach((cloud, index) => {
      cloud.visible = !room
      cloud.position.x = -7 + index * 3.3 + (active ? Math.sin(t * 0.24 + index) * 0.8 : 0)
    })
    const mapRoot = map.current.islands[0]?.node.parent
    if (mapRoot) mapRoot.visible = !room
    if (room) room.portal.visible = !current.game
    if (activity.current) {
      activity.current.root.visible = !!room && !!current.game
      if (room && current.game) {
        gameCamera.current = room.camera
        activity.current.update(room.camera, current.game, t, active)
      }
    }
    if (hero) {
      const result = current.game?.result ?? ''
      if (result !== clock.current.result) {
        if (active && result)
          hero.animation.play(result === 'retry' ? 'Thinking' : 'Cheer', false, 0.22)
        clock.current.result = result
      }
      const parent = room?.anchor ?? anchor
      if (hero.root.parent !== parent) parent.add(hero.root)
      hero.root.scale.setScalar(room ? 1 : 0.53)
      target.set(targetAt[0] + 0.56, targetAt[1] + 0.19, targetAt[2] + 0.42)
      if (dt) anchor.position.lerp(target, Math.min(1, dt * 6))
      else anchor.position.copy(target)
      hero.root.rotation.y = room ? room.turn : (targetAt[0] - anchor.position.x) * 0.45 + 0.28
      if (clock.current.focus !== current.focus || clock.current.garden !== !!room) {
        if (active) hero.animation.play(room ? 'Cheer' : 'Thinking', false, 0.22)
        clock.current.focus = current.focus
        clock.current.garden = !!room
      }
      hero.frame(
        t,
        dt,
        current.avatar,
        {
          expression:
            current.game && !['correct', 'completed'].includes(result)
              ? 'Senang'
              : room
                ? 'Merayakan'
                : 'Senang',
          intensity: 0.72,
          viseme: 'Diam',
          gaze: 'Kamera',
          blink: active,
        },
        !active,
        0.24,
        0,
        0,
        false,
      )
    }
    gl.render(scene, room?.camera ?? mapCamera)
    gl.domElement.dataset.adventureScene = room ? 'garden' : 'map'
    gl.domElement.dataset.resourceCount =
      gl.info.memory.geometries + ':' + gl.info.memory.textures
    const sample = meter.sample(gl, active, 0, 0, current.level)
    if (sample) {
      gl.domElement.dataset.metrics = JSON.stringify(sample)
      if (active) current.metric(sample.p95)
    }
  }, 1)
  return null
}

export default function AdventureScene(props: SceneProps) {
  const { ref, running } = useOnStage<HTMLDivElement>()
  const { full, level: quality } = useScene()
  const choice = useExperience((s) => s.quality)
  const [level, setLevel] = useState<Quality>(() =>
    matchMedia('(pointer: coarse)').matches
      ? 'Rendah'
      : quality === 'Tinggi' && choice === 'Otomatis'
        ? 'Sedang'
        : quality,
  )
  const [adaptive] = useState(() => new Adaptive())
  const [supported, setSupported] = useState(supportsWebGL2)
  const [state, report] = useState<RendererState>('loading')
  const [ready, setReady] = useState(false)
  const [broken, fail] = useState(false)
  const [attempt, retry] = useState(0)
  const en = props.lang === 'en'
  const down = useRef<number | null>(null)
  const bad = !supported || broken || ['error', 'lost', 'off'].includes(state)
  return (
    <div className="aw-view">
      <div
        ref={ref}
        className="aw-canvas"
        onPointerDown={(event) => {
          down.current = event.clientX
        }}
        onPointerCancel={() => {
          down.current = null
        }}
        onPointerUp={(event) => {
          const start = down.current
          down.current = null
          if (start !== null && !props.garden && Math.abs(event.clientX - start) > 36) {
            props.select(
              (props.focus + 6 + (event.clientX < start ? 1 : -1) + (props.focus < 0 ? 1 : 0)) %
                6,
            )
          }
        }}
      >
        {supported && state !== 'off' && state !== 'error' && (
          <StageCanvas
            key={attempt}
            level={level}
            state={state}
            report={report}
            playing={running && full && !props.paused && !props.reduced && !bad}
          >
            <View
              {...props}
              level={level}
              running={running && full && !bad}
              assetError={() => fail(true)}
              ready={() => setReady(true)}
              metric={(p95) => {
                if (choice === 'Otomatis')
                  setLevel((old) => adaptive.sample(performance.now(), p95, old))
              }}
            />
          </StageCanvas>
        )}
        {(bad || !ready) && (
          <img
            src={props.garden ? '/adventure/world-0.webp' : '/adventure/arrival.webp'}
            alt=""
          />
        )}
      </div>
      {!ready && !bad && (
        <p role="status">{en ? 'Loading Lumi and the map…' : 'Memuat Lumi dan peta…'}</p>
      )}
      {bad && (
        <div className="aw-row">
          <p role="status">
            {props.game
              ? en
                ? '3D unavailable. Use the lights below.'
                : '3D tidak tersedia. Gunakan pilihan cahaya di bawah.'
              : en
                ? '3D preview unavailable. Continue with the world cards.'
                : 'Pratinjau 3D tidak tersedia. Lanjutkan melalui kartu dunia.'}
          </p>
          <SecondaryButton
            onClick={() => {
              setSupported(supportsWebGL2())
              setReady(false)
              fail(false)
              report('loading')
              retry((n) => n + 1)
            }}
          >
            {en ? 'Retry 3D' : 'Coba lagi 3D'}
          </SecondaryButton>
        </div>
      )}
    </div>
  )
}
