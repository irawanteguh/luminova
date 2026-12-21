import { useLayoutEffect, useState, useRef, useEffect, useCallback } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { finish } from '@/engine/rendering/finish'
import { dpr, Adaptive, profiles } from '@/engine/rendering/profiles'
import type { Quality } from '@/engine/rendering/config'
import { Meter } from '@/engine/performance/Meter'
import { AssetShelf, loadPart } from '@/engine/character/assets'
import { assemble, type Actor } from '@/engine/character/actor'
import type { Lumi } from '@/engine/character/config'
import type { Spatial } from '@/engine/audio/Spatial'
import { cast, stage, folder, motions } from './stage'
import { opening, introLength, type Setting } from './story'

export type Cue = { id: number; clip: (typeof motions)[number] }
export type SceneProps = {
  portraitFrame?: (canvas: HTMLCanvasElement) => void
  level: Quality
  place: Setting
  look: Lumi
  angle: number
  cue: Cue
  intro: boolean
  still: boolean
  running: boolean
  audio: Spatial | undefined
  drawn: () => void
  failed: () => void
  done: () => void
  slow: (quality: Quality) => void
  automatic: boolean
}
type Island = Awaited<ReturnType<typeof stage>>
function View(props: SceneProps) {
  const { gl, scene, invalidate } = useThree()
  const { level, look } = props
  const [shelf] = useState(() => new AssetShelf((d, s) => loadPart(d, s, folder)))
  const [meter] = useState(() => new Meter())
  const [adaptive] = useState(() => new Adaptive())
  const latest = useRef(props)
  const [state] = useState(() => ({
    t: 0,
    age: 0,
    id: -1,
    yaw: 0,
    first: true,
    shaders: 'cold' as 'cold' | 'warming' | 'ready',
    greeted: false,
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    busy: false,
    slow: 0,
  }))
  const actor = useRef<Actor | undefined>(undefined),
    world = useRef<Island | undefined>(undefined)
  const pipeline = useRef<ReturnType<typeof finish> | undefined>(undefined)
  const [catalog, setCatalog] = useState<Awaited<ReturnType<typeof cast>>>()
  useLayoutEffect(() => {
    latest.current = props
    invalidate()
  })
  useEffect(() => {
    const request = new AbortController()
    void cast(request.signal)
      .then((c) => {
        if (!request.signal.aborted) setCatalog(c)
      })
      .catch(() => {
        if (!request.signal.aborted) latest.current.failed()
      })
    return () => request.abort()
  }, [])
  useLayoutEffect(() => {
    const canvas = gl.domElement,
      prev = gl.debug.onShaderError
    let mounted = true
    gl.debug.onShaderError = () =>
      queueMicrotask(() => {
        if (mounted) latest.current.failed()
      })
    pipeline.current = finish(gl, false)
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || latest.current.still || !latest.current.running) return
      const r = canvas.getBoundingClientRect()
      state.tx = MathUtils.clamp(((event.clientX - r.left) / r.width) * 2 - 1, -1, 1)
      state.ty = MathUtils.clamp(((event.clientY - r.top) / r.height) * 2 - 1, -1, 1)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      mounted = false
      window.removeEventListener('pointermove', move)
      gl.debug.onShaderError = prev
      actor.current?.dispose()
      actor.current = undefined
      pipeline.current?.dispose()
      canvas.dataset.released = String(shelf.size)
    }
  }, [gl, shelf, state])
  useLayoutEffect(() => {
    if (!catalog) return
    const controller = new AbortController()
    meter.reset()
    state.first = true
    state.shaders = 'cold'
    void stage(level, catalog, controller.signal)
      .then((env) => {
        if (controller.signal.aborted) {
          env.scope.dispose()
          return
        }
        world.current = env
        scene.add(env.scope.root)
        invalidate()
      })
      .catch(() => {
        if (!controller.signal.aborted) latest.current.failed()
      })
    return () => {
      controller.abort()
      delete gl.domElement.dataset.place
      actor.current?.root.removeFromParent()
      if (world.current)
        gl.domElement.dataset.disposed = JSON.stringify(world.current.scope.dispose())
      world.current = undefined
    }
  }, [scene, level, catalog, invalidate, meter, gl, state])
  useLayoutEffect(() => {
    if (!catalog) return
    const controller = new AbortController()
    let committed = false
    state.busy = true
    void assemble(shelf, catalog, look, level, controller.signal, motions)
      .then((next) => {
        if (controller.signal.aborted) return
        committed = true
        const old = actor.current
        actor.current = next
        old?.dispose()
        state.id = -1
        state.busy = false
        gl.domElement.dataset.costume = [look.hair, look.outfit, look.skin].join('-')
        invalidate()
      })
      .catch(() => {
        if (!controller.signal.aborted) latest.current.failed()
      })
    return () => {
      if (!committed) controller.abort()
    }
  }, [look, catalog, shelf, invalidate, level, gl, state])
  useFrame(({ size }, delta) => {
    const hero = actor.current,
      env = world.current,
      out = pipeline.current,
      p = latest.current
    if (!hero || !env || !out || state.shaders === 'warming' || gl.getContext().isContextLost())
      return
    try {
      const before = performance.now()
      const still = p.still,
        dt = still || state.first || !p.running ? 0 : Math.min(0.064, delta)
      state.t += dt
      state.age += dt
      const t = still ? 0 : state.t,
        intro = p.intro && !still && p.place === 'island'
      if (intro && state.age >= introLength) p.done()
      const ease = 1 - Math.exp(-dt * 5)
      state.x = still ? 0 : MathUtils.lerp(state.x, state.tx, ease)
      state.y = still ? 0 : MathUtils.lerp(state.y, state.ty, ease)
      const { anchor, camera, turn } = env.update(
        p.place,
        t,
        dt,
        still,
        size.width / Math.max(1, size.height),
        intro ? opening(state.age) : 1,
        state.x,
        state.y,
      )
      if (hero.root.parent !== anchor) anchor.add(hero.root)
      if (!state.busy && state.id !== p.cue.id) {
        state.id = p.cue.id
        if (still) hero.animation.pose(p.cue.clip)
        else hero.animation.play(p.cue.clip, false, 0.22)
        if (p.cue.clip === 'Cheer') env.activate(t)
      }
      if (intro && !state.greeted && state.age > 1.24) {
        state.greeted = true
        hero.animation.play('Wave', false, 0.26)
      }
      const target = p.place === 'portrait' ? (p.angle * Math.PI) / 180 : 0
      state.yaw = still
        ? target
        : state.yaw +
          Math.atan2(Math.sin(target - state.yaw), Math.cos(target - state.yaw)) *
            Math.min(1, ease * 2)
      hero.root.rotation.y = turn + state.yaw
      const clip = hero.animation.current
      hero.frame(
        t,
        dt,
        p.look,
        {
          expression:
            clip === 'Thinking' ? 'Penasaran' : clip === 'Cheer' ? 'Merayakan' : 'Senang',
          intensity: 0.88,
          viseme: 'Diam',
          gaze: 'Kamera',
          blink: !still,
        },
        still,
        0.22,
        -state.x * 0.36,
        -5,
        false,
      )
      const head = hero.skeleton.getBoneByName('Head')!
      head.rotateY(state.x * 0.105)
      head.rotateX(state.y * 0.068)
      p.audio?.listen(camera)
      if (state.shaders === 'cold') {
        state.shaders = 'warming'
        gl.shadowMap.enabled = env.shadow > 0
        void gl
          .compileAsync(scene, camera)
          .then(() => {
            if (world.current !== env) return
            state.shaders = 'ready'
            invalidate()
          })
          .catch(() => {
            if (world.current === env) latest.current.failed()
          })
        return
      }
      const cpu = performance.now() - before
      out.render(scene, camera, 'Asli', env.shadow)
      const canvas = gl.domElement
      if (!state.busy && p.portraitFrame) p.portraitFrame(canvas)
      if (state.first) {
        state.first = false
        p.drawn()
      }
      if (canvas.dataset.clip !== clip) canvas.dataset.clip = clip
      if (canvas.dataset.place !== p.place) canvas.dataset.place = p.place
      const data = meter.sample(gl, p.running && !still, cpu, 0, level)
      if (data) {
        canvas.dataset.metrics = JSON.stringify(data)
        if (p.automatic && data.frames > 0) {
          const next = adaptive.sample(performance.now(), data.p95, level)
          if (next !== level) p.slow(next)
          state.slow = level === 'Rendah' && data.fps < 12 ? state.slow + 1 : 0
          if (state.slow >= 4) p.failed()
        }
      }
    } catch {
      p.failed()
    }
  }, 1)
  return null
}
export default function Scene(props: SceneProps) {
  const [status, set] = useState<RendererState>('loading')
  const fail = props.failed
  const report = useCallback(
    (s: RendererState) => {
      set(s)
      if (s === 'lost' || s === 'error') fail()
    },
    [fail],
  )
  const { level } = props
  return (
    <StageCanvas
      level={level}
      state={status}
      playing={props.running && !props.still}
      report={report}
      stage={{
        antialias: profiles[level].msaa,
        transparent: true,
        pixelRatio: dpr(level, window.devicePixelRatio, 1),
      }}
    >
      <View {...props} />
    </StageCanvas>
  )
}
