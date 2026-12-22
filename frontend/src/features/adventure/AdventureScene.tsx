import { useEffect, useState, useRef, useLayoutEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import walkData from './lumi-walk.clip?raw'
import { AnimationClip, Color, Raycaster, Vector2, Group, Quaternion, Vector3 } from 'three'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { supportsWebGL2, type Quality } from '@/engine/rendering/config'
import { Adaptive } from '@/engine/rendering/profiles'
import { useExperience, useOnStage, useScene } from '@/engine/animation/experience'
import { Director, lens } from '@/engine/camera/Director'
import { AssetShelf, loadPart } from '@/engine/character/assets'
import { assemble, type Actor } from '@/engine/character/actor'
import type { Lumi } from '@/engine/character/config'
import { Meter } from '@/engine/performance/Meter'
import { cast, folder, motions, stage } from '@/features/landing/stage'
import { SecondaryButton } from '@/components/ui'
import { lanternScene } from './lanternScene'
import type { GardenPlay, MathReaction } from './learning'
import { mathScene } from './mathScene'
import { worldScene } from './worldScene'
import { atlasLandmark } from './atlasLandmark'
import type { World } from './catalog'

import { roboScene } from './roboScene'
import type { Board } from './robo'
import { FlatBoard } from './FlatBoard'
const walk = AnimationClip.parse(JSON.parse(walkData))
walk.tracks.forEach((track) => track.scale(0.78 / walk.duration))
walk.resetDuration()
// Bend the arm in the avatar's frontal plane, relative to the rig's bind pose.
function scratchPose(hero: Actor) {
  const { skeleton } = hero
  const joints = ['Shoulder_R', 'Arm_R', 'Elbow_R', 'Hand_R', 'Head'].map((name) => {
    const bone = skeleton.getBoneByName(name)!
    const bind = skeleton.boneInverses[skeleton.bones.indexOf(bone)]!
    return {
      bone,
      rest: bone.quaternion.clone(),
      axis: new Vector3(0, 0, 1).transformDirection(bind),
    }
  })
  const reach = joints.slice(2, 4).map(({ bone }) => ({ bone, origin: bone.position.clone() }))
  const target = new Quaternion()
  return (weight: number, cycle: number) => {
    // Keep the shoulder anchored while reaching around the oversized head.
    for (const { bone, origin } of reach)
      bone.position.copy(origin).multiplyScalar(1 + weight * (0.29 + 0.04 * cycle))
    if (!weight) return
    const angles = [
      -0.78,
      -1.01 + cycle * 0.085,
      -0.18 - cycle * 0.05,
      -0.88 - cycle * 0.23,
      0.14,
    ]
    joints.forEach(({ bone, rest, axis }, i) => {
      target.setFromAxisAngle(axis, angles[i]!).premultiply(rest)
      bone.quaternion.slerp(target, weight)
    })
  }
}
type SceneProps = {
  jump: { current: number }
  board: Board | null
  world?: World
  atlas?: World
  game: GardenPlay | null
  math?: MathReaction
  avatar: Lumi
  garden: boolean
  paused: boolean
  reduced: boolean
  lang: string
}
type Garden = Awaited<ReturnType<typeof stage>>
type Pack = Awaited<ReturnType<typeof cast>>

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
  const activity = useRef<ReturnType<typeof lanternScene> | null>(null)
  const gameCamera = useRef(director.camera)
  const themed = useRef<ReturnType<typeof worldScene> | null>(null)
  const arena = props.board?.arena
  const math = useRef<ReturnType<typeof mathScene> | null>(null)
  const mathActive = !!props.math
  useLayoutEffect(() => {
    if (!mathActive) return
    const board = mathScene(gl.domElement, invalidate, props.level === 'Rendah')
    math.current = board
    lastAction.current = ''
    invalidate()
    return () => {
      math.current = null
      board.dispose()
    }
  }, [mathActive, gl, invalidate, props.level])
  const lastAction = useRef('')
  const scratch = useRef<ReturnType<typeof scratchPose> | null>(null)
  const restingArm = useRef<Group['quaternion'] | undefined>(undefined)
  const viewport = useRef({ width: 1, height: 1, left: 0, top: 0 })
  const robot = useRef<ReturnType<typeof roboScene> | null>(null)
  useLayoutEffect(() => {
    if (!arena) return
    const board = roboScene(arena)
    robot.current = board
    lastAction.current = ''
    const canvas = gl.domElement
    const stage = canvas.closest<HTMLElement>('.aw-stage')!
    const measure = () => {
      const outer = canvas.getBoundingClientRect(),
        rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      viewport.current = {
        width: rect.width,
        height: rect.height,
        left: rect.left - outer.left,
        top: rect.top - outer.top,
      }
      invalidate()
    }
    const resize = new ResizeObserver(measure)
    resize.observe(stage)
    resize.observe(canvas)
    measure()
    return () => {
      resize.disconnect()
      board.dispose()
      robot.current = null
    }
  }, [arena, invalidate, gl])
  const destination = props.atlas?.id
  const showcase = !!destination
  const landmark = useRef<ReturnType<typeof atlasLandmark> | null>(null)
  useLayoutEffect(() => {
    if (!destination) return
    const model = atlasLandmark(destination, props.level === 'Rendah')
    landmark.current = model
    invalidate()
    return () => {
      landmark.current = null
      model.dispose()
    }
  }, [destination, props.level, invalidate])
  const world = arena || showcase || mathActive ? undefined : props.world?.id
  useEffect(() => {
    const sky: Record<string, string> = {
      'number-island': '#b5eaff',
      'alphabet-forest': '#baf1d5',
      'math-mountain': '#ffe3bc',
      'coding-city': '#c6c5fc',
      'logic-land': '#ffd4dc',
    }
    scene.background = world ? new Color(sky[world] ?? '#dcdafa') : null
    invalidate()
  }, [world, scene, invalidate])
  const cue = JSON.stringify(props.game?.cue ?? [])
  useEffect(() => {
    if (!world || world === 'color-kingdom') return
    const decor = worldScene(world, JSON.parse(cue), props.level === 'Rendah')
    themed.current = decor
    scene.add(decor.root)
    invalidate()
    return () => {
      themed.current = null
      decor.dispose()
    }
  }, [world, scene, cue, invalidate, props.level])
  const playing = !!props.game && world === 'color-kingdom'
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
  const clock = useRef({ result: '', time: 0, garden: false })
  const { avatar, level } = props
  const inside = (props.garden || showcase) && !arena && !mathActive

  useEffect(() => {
    scene.add(anchor)
    return () => {
      anchor.removeFromParent()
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
        scratch.current = scratchPose(next)
        restingArm.current = next.skeleton.getBoneByName('Arm_R')?.quaternion.clone()
        lastAction.current = ''
        next.animation.register(walk)
        next.animation.play(local.current.board ? 'Idle' : 'Wave', !!local.current.board, 0.2)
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
    void stage(level, book, controller.signal, showcase)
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
        const released = showcase ? 'atlasReleases' : 'gardenReleases'
        canvas.dataset[released] = String(Number(canvas.dataset[released] ?? 0) + 1)
        delete canvas.dataset.destination
      }
      garden.current = null
      invalidate()
    }
  }, [inside, book, level, scene, anchor, gl, invalidate, showcase])

  useEffect(() => {
    invalidate()
  }, [props.garden, props.game, props.board, props.math, props.paused, invalidate])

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
      if (!activity.current || Math.hypot(event.clientX - start, event.clientY - vertical) > 12)
        return
      const bounds = canvas.getBoundingClientRect()
      ray.setFromCamera(
        new Vector2(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          (-(event.clientY - bounds.top) / bounds.height) * 2 + 1,
        ),
        gameCamera.current,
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
      }
    }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointerup', up)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointerup', up)
    }
  }, [gl])

  useFrame(({ size }, delta) => {
    if (gl.getContext().isContextLost()) return
    const current = local.current
    const hero = actor.current
    const inside = current.garden || current.atlas ? garden.current : null
    const active = current.running && !current.reduced && !current.paused
    const dt = active ? Math.min(delta, 0.06) : 0
    clock.current.time += dt
    const t = clock.current.time
    const aspect = size.width / Math.max(1, size.height)
    if (math.current && current.math) {
      const mountain = math.current
      const reaction = current.math
      mountain.update(t, dt, reaction)
      if (hero) {
        if (hero.root.parent !== mountain.pawn) mountain.pawn.add(hero.root)
        hero.root.rotation.y = 0
        hero.root.scale.setScalar(1)
        const cheering = reaction === 'correct' || reaction === 'matched'
        const action = cheering
          ? 'Cheer'
          : reaction === 'retry'
            ? 'Thinking'
            : reaction === 'select'
              ? 'Idle'
              : 'Wave'
        if (lastAction.current !== action) {
          lastAction.current = action
          if (active) hero.animation.play(action, action === 'Idle', 0.18)
          else hero.animation.pose(action)
        }
        hero.frame(
          t,
          dt,
          current.avatar,
          {
            expression: cheering ? 'Merayakan' : reaction === 'retry' ? 'Berpikir' : 'Senang',
            intensity: 0.85,
            viseme: 'Diam',
            gaze: 'Kamera',
            blink: active,
          },
          !active,
          0,
          0,
          0,
          false,
        )
      }
      gl.render(mountain.scene, mountain.camera)
      gl.domElement.dataset.adventureScene = 'math'
      const sample = meter.sample(gl, active, 0, 0, current.level)
      if (sample) {
        gl.domElement.dataset.metrics = JSON.stringify(sample)
        if (active) current.metric(sample.p95)
      }
      return
    }
    const board = robot.current
    if (board && current.board) {
      const pose = current.board.frame
      const motion = board.update(
        pose,
        viewport.current,
        size,
        t,
        dt,
        current.reduced || current.paused,
        current.board.guide,
      )
      if (current.board.feedback) {
        const bubble = gl.domElement
          .closest('.aw-canvas')
          ?.querySelector<HTMLElement>('.rr-speech')
        if (bubble) {
          bubble.hidden = !motion.faceReady
          if (motion.faceReady) {
            const area = viewport.current
            const margin = bubble.offsetWidth / 2 + 12
            const left = Math.max(
              area.left + margin,
              Math.min(motion.x, area.left + area.width - margin),
            )
            const aboveSpace = motion.y - area.top - 20
            const belowSpace = area.top + area.height - motion.feet - 12
            const below = aboveSpace < bubble.offsetHeight && belowSpace > aboveSpace
            bubble.dataset.below = String(below)
            bubble.style.left = left + 'px'
            bubble.style.top =
              (below
                ? motion.feet + 12
                : Math.max(motion.y, area.top + 20 + bubble.offsetHeight)) + 'px'
            bubble.style.setProperty(
              '--tail',
              Math.max(
                16,
                Math.min(bubble.offsetWidth - 16, motion.x - left + bubble.offsetWidth / 2),
              ) + 'px',
            )
          }
        }
      }
      if (hero) {
        if (hero.root.parent !== board.pawn) board.pawn.add(hero.root)
        hero.root.rotation.y = 0
        hero.root.scale.setScalar(0.75)
        const action = motion.falling
          ? 'Fall'
          : motion.fell
            ? 'Idle'
            : motion.moving
              ? 'Walk'
              : motion.puzzled
                ? 'Thinking'
                : pose.reason === 'win'
                  ? 'Cheer'
                  : 'Idle'
        if (
          lastAction.current !== action ||
          (action === 'Walk' && hero.animation.current !== 'Walk')
        ) {
          lastAction.current = action
          gl.domElement.dataset.roboAction = action
          const clip =
            action === 'Fall'
              ? 'Cheer'
              : action === 'Thinking' && pose.reason === 'short'
                ? 'Idle'
                : action
          if (active) hero.animation.play(clip, action === 'Walk' || action === 'Idle', 0.11)
          else hero.animation.pose(clip)
        }
        hero.frame(
          t,
          motion.falling ? dt * 2 : dt,
          current.avatar,
          {
            expression: motion.fell
              ? 'Murung'
              : motion.puzzled
                ? 'Bingung'
                : pose.reason === 'win'
                  ? 'Merayakan'
                  : 'Senang',
            intensity: motion.fell || motion.portrait ? 1 : 0.7,
            viseme: motion.portrait ? 'U' : 'Diam',
            gaze: 'Kamera',
            blink: active,
          },
          !active,
          0,
          0,
          0,
          false,
        )
        scratch.current?.(motion.portrait, motion.scratch)
        if (action === 'Cheer' && restingArm.current)
          hero.skeleton.getBoneByName('Arm_R')?.quaternion.slerp(restingArm.current, 0.96)
      }
      gl.render(board.scene, board.camera)
      gl.domElement.dataset.adventureScene = 'robo'
      return
    }
    frame.frame = [0, 1.78, 5.95, 0, 1.65, 0]
    const lift = active && current.atlas ? current.jump.current : 0
    anchor.position.y = lift * 0.88
    anchor.rotation.z = lift * -0.105
    const portrait = director.update(frame, aspect, t, dt, true, false)
    const room = inside?.update(
      current.garden ? 'gate' : 'island',
      t,
      dt,
      !active,
      aspect,
      1,
      0,
      0,
    )
    if (room) room.portal.visible = !current.game && !themed.current
    if (room && inside && landmark.current) {
      const model = landmark.current
      if (model.root.parent !== inside.island) model.place(inside.island, inside.palette)
      model.root.scale.setScalar(1 - lift * 0.12)
      model.animate(t)
      room.anchor.position.y = 0.11 + lift * 0.87
      room.anchor.rotation.z = -lift * 0.11
      gl.domElement.dataset.destination = current.atlas?.id ?? ''
      gl.domElement.dataset.lift = String(lift)
    }
    if (themed.current) {
      themed.current.root.visible = !!room
      if (room) themed.current.update(room.camera, current.game, t, active)
    }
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
      hero.root.scale.setScalar(1)
      hero.root.rotation.y = room ? room.turn : 0
      if (clock.current.garden !== !!room) {
        if (active) hero.animation.play(room ? 'Cheer' : 'Idle', false, 0.22)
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
    gl.render(scene, room?.camera ?? portrait)
    gl.domElement.dataset.adventureScene = room && current.garden ? 'garden' : 'map'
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
  const bad = !supported || broken || ['error', 'lost', 'off'].includes(state)
  return (
    <div className="aw-view">
      <div
        ref={ref}
        className="aw-canvas"
        data-overview={props.atlas && !props.garden ? true : undefined}
      >
        {supported && state !== 'off' && state !== 'error' && (
          <StageCanvas
            key={attempt}
            defaultLights={!props.atlas}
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
        {props.board?.feedback && !bad && ready && (
          <div
            className="rr-speech"
            data-recovery={['short', 'edge', 'hole'].includes(props.board.frame.reason)}
            hidden
            role={props.board.frame.reason === 'win' ? 'status' : undefined}
            aria-hidden={props.board.frame.reason !== 'win'}
          >
            <b aria-hidden="true">{props.board.frame.reason === 'win' ? '★' : '?'}</b>
            <span>{props.board.feedback}</span>
          </div>
        )}
        {props.board && (bad || !ready) ? (
          <>
            <FlatBoard board={props.board} lang={props.lang} />
            {props.board.frame.reason === 'win' && props.board.feedback && (
              <p role="status">{props.board.feedback}</p>
            )}
          </>
        ) : (
          (props.atlas || props.garden) &&
          (bad || !ready) && <img src={(props.atlas ?? props.world)?.poster} alt="" />
        )}
      </div>
      {props.garden && !props.math && !ready && !bad && (
        <p role="status">{en ? 'Loading Lumi and the map…' : 'Memuat Lumi dan peta…'}</p>
      )}
      {bad && !props.board && !props.math && (
        <div className="aw-row">
          <p role="status">
            {props.game?.kind
              ? en
                ? '3D unavailable. Use the activity below.'
                : '3D tidak tersedia. Gunakan aktivitas di bawah.'
              : props.game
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
