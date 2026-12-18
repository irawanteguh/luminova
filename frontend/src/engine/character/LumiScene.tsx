import { useFrame, useThree } from '@react-three/fiber'
import { useState, useLayoutEffect, useRef } from 'react'
import { Vector3 } from 'three'
import { room } from './room'
import { Director } from '../camera/Director'
import { finish } from '../rendering/finish'
import { profiles } from '../rendering/profiles'
import type { Quality } from '../rendering/config'
import { Meter, type Metrics } from '../performance/Meter'
import type { LightSettings } from '../lighting/rig'
import { gestures, type Action } from '../interaction/picking'
import { defaults } from '../scene/options'
import { AssetShelf } from './assets'
import { type Actor, assemble } from './actor'
import { type Lumi, type Catalog, type Clip, selected, bloom, orbit } from './config'
import { type FaceInput, syllables } from './face'
import { beatAt, duration, frameFor, type View, walkDistance } from './timeline'
import type { Spatial } from '../audio/Spatial'

export const initialControls = {
  clip: 'Idle' as Clip,
  loop: false,
  fade: 0.19,
  speed: 1,
  angle: 0,
  zoom: 1,
  view: 'Seluruh tubuh' as View,
  look: 'Character Studio' as LightSettings['look'],
  expression: 'Netral',
  intensity: 0.85,
  viseme: 'Diam',
  gaze: 'Kamera' as FaceInput['gaze'],
  blink: true,
  rig: false,
  world: false,
  duo: false,
  playId: 0,
  blinkId: 0,
  speakId: 0,
}
export type Controls = typeof initialControls
export type Stats = Actor['metrics'] & { cache: number; elapsed: number }
export type Handle = { act?: (action: Action) => void }
type Props = {
  level: Quality
  catalog: Catalog
  config: Lumi
  controls: Controls
  still: boolean
  active: boolean
  film: boolean
  blocked: boolean
  density: number
  spatial: Spatial
  handle: Handle
  change: (patch: Partial<Controls>) => void
  ready: (stats: Stats) => void
  pending: () => void
  failed: (message: string) => void
  progress: (t: number) => void
  state: (clip: Clip) => void
  monitor: (metrics: Metrics) => void
  feedback: (action: Action) => void
}
type Room = Awaited<ReturnType<typeof room>>
const companion = (c: Lumi) => (c.hair === bloom.hair ? orbit : bloom)
const angleRadians = (angle: number) => (angle * Math.PI) / 180
export function LumiScene(props: Props) {
  const { scene, gl, invalidate } = useThree()
  const { catalog, level, controls, config, handle } = props
  const { world, duo } = controls
  const selection = selected(config).join(',')
  const current = useRef(props)
  const [shelf] = useState(() => new AssetShelf()),
    [director] = useState(() => new Director()),
    [meter] = useState(() => new Meter())
  const stage = useRef<Room | undefined>(undefined)
  const actors = useRef<Actor[]>([])
  const render = useRef<ReturnType<typeof finish> | undefined>(undefined)
  const [opts] = useState(() => defaults('environment'))
  const [point] = useState(() => new Vector3())
  const [clock] = useState(() => ({
    t: 0,
    film: 0,
    progress: 0,
    beat: -1,
    clip: '',
    command: -1,
    blink: 0,
    blinkAt: -5,
    say: 0,
    said: -5,
    yaw: 0,
    broken: false,
    walk: 0,
    still: false,
  }))
  useLayoutEffect(() => {
    current.current = props
  })
  useLayoutEffect(() => {
    invalidate()
  }, [config, controls, props.still, props.active, props.film, invalidate])
  useLayoutEffect(() => {
    const abort = new AbortController(),
      canvas = gl.domElement
    const pipeline = finish(gl, false)
    render.current = pipeline
    director.reset()
    meter.reset()
    clock.broken = false
    const old = gl.debug.onShaderError
    gl.debug.onShaderError = () => {
      clock.broken = true
      queueMicrotask(() => {
        if (!abort.signal.aborted)
          current.current.failed('Shader tidak tersedia. Coba kualitas rendah.')
      })
    }
    void room(world, level, abort.signal)
      .then((env) => {
        if (abort.signal.aborted) {
          env.dispose()
          return
        }
        stage.current = env
        scene.add(env.scope.root)
        actors.current.forEach((a) => env.ground.add(a.root))
        handle.act = (action) => {
          const p = current.current
          if (p.blocked || p.film) return
          const zone = env.content.zones.find((z) => z.action === action && z.object.visible)
          if (action === 'star' && !zone) return
          if (zone) zone.object.getWorldPosition(point)
          else point.set(0, 1, 0)
          env.content.act?.(action, clock.t)
          p.spatial.cue(action, [point.x, point.y, point.z])
          const name =
            action === 'star'
              ? 'Cheer'
              : action === 'portal'
                ? 'Jump'
                : action === 'crystal'
                  ? 'Thinking'
                  : 'Wave'
          for (const actor of actors.current)
            if (p.still) actor.animation.pose(name)
            else actor.animation.play(name, false, p.controls.fade)
          p.feedback(action)
          invalidate()
        }
        env.scope.finally(
          gestures(canvas, {
            enabled: () => !current.current.blocked && !current.current.film,
            camera: () => director.camera,
            zones: env.content.zones,
            select: (a) => handle.act?.(a),
            hover: (z) => {
              env.content.hover?.(z)
              invalidate()
            },
            lens: () => frameFor(current.current.controls.view, current.current.controls.zoom),
            change: (l) => current.current.change({ zoom: l.zoom }),
            rotate: (turn) =>
              current.current.change({
                angle: (current.current.controls.angle + (turn * 180) / Math.PI + 360) % 360,
              }),
          }),
        )
        invalidate()
      })
      .catch(() => {
        if (!abort.signal.aborted) current.current.failed('Panggung tidak dapat dimuat.')
      })
    return () => {
      abort.abort()
      gl.debug.onShaderError = old
      delete handle.act
      actors.current.forEach((a) => a.root.removeFromParent())
      stage.current?.dispose()
      stage.current = undefined
      scene.fog = null
      pipeline.dispose()
      render.current = undefined
    }
  }, [gl, scene, world, level, director, meter, clock, point, handle, invalidate])
  useLayoutEffect(
    () => () => {
      for (const actor of actors.current) actor.dispose()
      actors.current = []
      gl.domElement.dataset.released = String(shelf.size)
    },
    [gl, shelf],
  )
  useLayoutEffect(() => {
    const abort = new AbortController(),
      started = performance.now()
    let committed = false
    current.current.pending()
    const configs = duo
      ? [current.current.config, companion(current.current.config)]
      : [current.current.config]
    void Promise.all(configs.map((c) => assemble(shelf, catalog, c, level, abort.signal)))
      .then((result) => {
        if (abort.signal.aborted) return
        const before = actors.current
        actors.current = result
        committed = true
        result.forEach((a) => stage.current?.ground.add(a.root))
        before.forEach((a) => a.dispose())
        clock.command = current.current.film ? current.current.controls.playId : -1
        clock.beat = -1
        const values = {
          ...result[0]!.metrics,
          cache: shelf.size,
          elapsed: performance.now() - started,
        }
        gl.domElement.dataset.lumi = selection
        gl.domElement.dataset.assembly = JSON.stringify(values)
        current.current.ready(values)
        invalidate()
      })
      .catch(() => {
        if (!abort.signal.aborted) {
          abort.abort()
          current.current.failed('Aset Lumi gagal dimuat. Periksa manifest dan GLB lokal.')
        }
      })
    return () => {
      if (!committed) abort.abort()
    }
  }, [catalog, clock, duo, gl, level, selection, shelf, invalidate])
  useFrame(({ size }, delta) => {
    const p = current.current,
      s = p.controls,
      env = stage.current,
      pipeline = render.current,
      hero = actors.current[0]
    if (!hero || !env || !pipeline || gl.getContext().isContextLost() || clock.broken) return
    try {
      const start = performance.now()
      const dt = p.active && !p.still ? Math.min(0.065, delta) : 0
      const step = dt * (p.film ? 1 : s.speed)
      clock.t += step
      if (p.film) {
        if (clock.command !== s.playId) {
          clock.film = 0
          clock.beat = -1
          clock.progress = 0
        }
        clock.film += dt
      } else {
        clock.film = 0
        clock.beat = -1
        clock.progress = 0
      }
      const beat = beatAt(clock.film),
        command = p.film ? beat[2] : s.clip
      if (
        clock.still !== p.still ||
        (p.film && clock.beat !== beat[0]) ||
        (!p.film && clock.command !== s.playId)
      ) {
        clock.still = p.still
        clock.command = s.playId
        clock.beat = beat[0]
        actors.current.forEach((a) =>
          p.still
            ? a.animation.pose(command)
            : a.animation.play(command, p.film ? command === 'Walk' : s.loop, s.fade),
        )
      }
      if (clock.blink !== s.blinkId) {
        clock.blink = s.blinkId
        clock.blinkAt = clock.t
      }
      if (clock.say !== s.speakId) {
        clock.say = s.speakId
        clock.said = clock.t
      }
      const speech = syllables[Math.floor((clock.t - clock.said) / (0.21 * s.speed))]
      const view = world ? 'Pulau' : duo ? 'Berdua' : p.film ? beat[3] : s.view
      const shot = frameFor(view, p.film ? 1 : s.zoom)
      if (
        p.film &&
        size.width / size.height < 0.75 &&
        ['Potret', 'Wajah', 'Rambut'].includes(view)
      )
        shot.zoom = 0.72
      if (p.film) {
        shot.yaw = 0.32 * Math.sin(0.64 * clock.film)
        shot.dolly = 0.16 * (1 - walkDistance(clock.film / 2))
      }
      if (view === 'Seluruh tubuh') {
        const jump = hero.animation.current === 'Jump'
        if (jump || config.hair === 5 || config.hair === 2) {
          shot.crane = jump ? 0.14 : 0.075
          shot.dolly += jump ? 0.13 : 0.045
        }
      }
      const camera = director.update(
        shot,
        size.width / Math.max(1, size.height),
        clock.t,
        dt,
        p.still || (!p.active && !p.film),
        false,
        undefined,
        p.film && !p.active,
      )
      const profile = profiles[level],
        t = p.still ? 0 : clock.t
      const look = env.lights(
        {
          look: s.look,
          sun: world ? 1 : 0.87,
          ambient: 1.05,
          azimuth: -0.64,
          shadow: profile.shadow,
        },
        t,
      )
      env.sky(scene, look, t, !world, camera.position.length())
      env.bank?.update(t, 1)
      opts.density = p.density
      env.content.update({ t, dt, still: p.still, film: false, camera, options: opts })
      const desired = angleRadians(s.angle)
      clock.yaw =
        p.still || !p.active
          ? desired
          : clock.yaw +
            Math.atan2(Math.sin(desired - clock.yaw), Math.cos(desired - clock.yaw)) *
              (1 - Math.exp(-dt * 10))
      const physicsAt = performance.now()
      const locomotion = hero.animation.current === 'Walk' || hero.animation.current === 'Run'
      if (world && locomotion)
        clock.walk = Math.min(
          0.79,
          clock.walk + step * (hero.animation.current === 'Run' ? 0.99 : 0.53),
        )
      if (!world || command === 'Idle') clock.walk = 0
      if (env.height) {
        const x = 0.81 + 0.47 * clock.walk,
          z = 1.17 + clock.walk
        env.ground.position.set(x, env.height(x, z), z)
      }
      const physics = world ? performance.now() - physicsAt : 0
      const expression = p.film
        ? beat[4]
        : s.expression === 'Netral'
          ? ((
              {
                Wave: 'Senang',
                Cheer: 'Merayakan',
                Thinking: 'Berpikir',
                Jump: 'Antusias',
                Clap: 'Semangat',
              } as Record<string, string>
            )[hero.animation.current] ?? 'Netral')
          : s.expression
      const input = { ...s, expression, viseme: speech ?? s.viseme }
      actors.current.forEach((actor, i) => {
        const travel =
          walkDistance((clock.film - 10.3) / 2.25) *
          (1 - walkDistance((clock.film - 12.9) / 0.67))
        const turn =
          walkDistance((clock.film - 10.1) / 0.4) *
          (1 - walkDistance((clock.film - 12.14) / 0.48))
        const angle = p.film ? 0.23 * Math.sin(clock.film * 1.3) + turn * 1.05 : clock.yaw
        actor.root.rotation.y = angle
        actor.root.scale.setScalar(world ? 0.64 : duo ? 0.84 : 1)
        actor.root.position.set(duo ? (i === 0 ? -0.64 : 0.64) : travel * 0.46, 0, travel * 0.19)
        actor.frame(
          t,
          step,
          i ? companion(p.config) : p.config,
          input,
          p.still,
          s.fade,
          angle,
          clock.blinkAt,
          s.rig,
        )
      })
      env.shadows?.forEach((shadow, i) => {
        const actor = actors.current[i]
        shadow.visible = !!actor
        if (actor) {
          shadow.position.copy(actor.root.position)
          shadow.scale.setScalar(duo ? 0.74 : 1)
        }
      })
      p.spatial.listen(camera)
      const animation = performance.now() - start
      pipeline.render(scene, camera, 'Asli', profile.shadow)
      const canvas = gl.domElement
      canvas.dataset.clip = hero.animation.current
      canvas.dataset.ground = String(env.ground.position.y)
      canvas.dataset.stars = env.content.status?.() ?? '0'
      canvas.dataset.present = world ? 'island' : actors.current.length === 2 ? 'duo' : 'studio'
      if (clock.clip !== hero.animation.current) {
        clock.clip = hero.animation.current
        p.state(hero.animation.current)
      }
      if (p.film && (clock.film - clock.progress > 0.12 || clock.film >= duration)) {
        clock.progress = clock.film
        p.progress(Math.min(duration, clock.film))
      }
      const metrics = meter.sample(gl, p.active, animation - physics, physics, level)
      if (metrics) {
        canvas.dataset.metrics = JSON.stringify(metrics)
        canvas.dataset.morphs = JSON.stringify(hero.face.weights)
        const signature = JSON.stringify([
          metrics.level,
          metrics.calls,
          metrics.width,
          metrics.height,
          canvas.dataset.morphs,
        ])
        if (p.active || canvas.dataset.paused !== signature) {
          canvas.dataset.paused = p.active ? '' : signature
          p.monitor(metrics)
        }
      }
    } catch {
      clock.broken = true
      p.failed('Pratinjau terhenti. Coba muat ulang karakter.')
    }
  }, 1)
  return null
}
