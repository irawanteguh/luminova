import { useLayoutEffect, useState, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { SceneManager, cutLength, type Lab } from '../scene/registry'
import { mount } from '../scene/mount'
import type { Options } from '../scene/options'
import { gestures, type Action } from '../interaction/picking'
import { Director } from '../camera/Director'
import { KitCache } from '../assets/kit'
import type { Spatial } from '../audio/Spatial'
import { Meter, type Metrics } from '../performance/Meter'
import { finish } from './finish'
import { profiles } from './profiles'
import type { Quality } from './config'

type Instance = Awaited<ReturnType<typeof mount>>
export type Info = Instance['info'] & { missing: boolean }
export type Events = {
  ready: (value: Info) => void
  error: (type: 'scene' | 'shader' | 'physics') => void
  metrics: (v: Metrics) => void
  progress: (time: number) => void
  action: (action: Action) => void
  change: (partial: Partial<Options>) => void
  status: (value: string) => void
}
export type Controls = { act?: (action: Action) => void }
type Props = {
  lab: Lab
  options: Options
  still: boolean
  running: boolean
  film: boolean
  enabled: boolean
  audio: Spatial
  api: Controls
  events: Events
  level: Quality
  post: boolean
  version: string
}
export function Driver(props: Props) {
  const { gl, scene, invalidate } = useThree()
  const { version, post, level, lab, api } = props
  const latest = useRef(props)
  const [manager] = useState(() => new SceneManager<Instance>())
  const [cache] = useState(() => new KitCache())
  const [director] = useState(() => new Director())
  const [meter] = useState(() => new Meter())
  const [point] = useState(() => new Vector3())
  const clock = useRef({ t: 0, progress: -1, status: '', broken: false, first: true })
  const pipeline = useRef<ReturnType<typeof finish> | null>(null)
  useLayoutEffect(() => {
    latest.current = props
  })
  useLayoutEffect(() => {
    invalidate()
  }, [props.options, props.still, props.film, props.running, invalidate])
  useLayoutEffect(() => {
    const canvas = gl.domElement
    const prev = gl.debug.onShaderError
    let mounted = true
    gl.debug.onShaderError = () => {
      if (clock.current.broken) return
      clock.current.broken = true
      queueMicrotask(() => {
        if (mounted) latest.current.events.error('shader')
      })
    }
    const output = finish(gl, post)
    pipeline.current = output
    meter.reset()
    director.reset()
    clock.current = { t: 0, progress: -1, status: '', broken: false, first: true }
    canvas.dataset.ready = 'loading'
    void manager
      .activate((signal) => mount(lab, latest.current.options, level, cache, signal))
      .then((instance) => {
        if (!instance || !mounted) return
        const { scope, content, info, missing } = instance
        scene.add(scope.root)
        api.act = (action) => {
          const p = latest.current
          if (!p.enabled && action !== 'reset') return
          const zone = content.zones.find((z) => z.action === action && z.object.visible)
          if (action === 'star' && !zone) return
          if (zone) zone.object.getWorldPosition(point)
          else point.set(0, 1, 0)
          content.act?.(action, clock.current.t)
          if (action !== 'reset') p.audio.cue(action, [point.x, point.y, point.z])
          p.events.action(action)
          invalidate()
        }
        scope.finally(
          gestures(canvas, {
            enabled: () => latest.current.enabled,
            camera: () => director.camera,
            zones: content.zones,
            select: (a) => api.act?.(a),
            hover: (z) => {
              content.hover?.(z)
              invalidate()
            },
            lens: () => latest.current.options.lens,
            change: (lens) => latest.current.events.change({ lens }),
            rotate: content.rotate
              ? (turn) =>
                  latest.current.events.change({ turn: latest.current.options.turn + turn })
              : undefined,
            pick: content.pick,
          }),
        )
        canvas.dataset.asset = JSON.stringify(info)
        latest.current.events.ready({ ...info, missing })
        invalidate()
      })
      .catch(() => {
        if (mounted) latest.current.events.error(lab === 'physics' ? 'physics' : 'scene')
      })
    return () => {
      mounted = false
      delete api.act
      gl.debug.onShaderError = prev
      const previous = manager.active
      manager.deactivate()
      if (previous) canvas.dataset.disposed = JSON.stringify(previous.scope.dispose())
      scene.fog = null
      output.dispose()
      pipeline.current = null
    }
  }, [
    api,
    cache,
    director,
    gl,
    invalidate,
    lab,
    level,
    manager,
    meter,
    point,
    post,
    scene,
    version,
  ])
  useFrame(({ size }, delta) => {
    const instance = manager.active,
      c = clock.current,
      p = latest.current
    if (!instance || !pipeline.current || gl.getContext().isContextLost() || c.broken) return
    try {
      const start = performance.now(),
        o = p.options
      const dt = p.running && !p.still && !c.first ? Math.min(0.07, delta) * o.speed : 0
      c.t += dt
      const { content, sky, lights, bank } = instance
      const shadow = o.shadow < 0 ? profiles[level].shadow : o.shadow
      const look = lights({ ...o, shadow }, p.still ? 0 : c.t)
      bank.update(p.still ? 0 : c.t, o.power)
      const camera = director.update(
        o.lens,
        size.width / Math.max(1, size.height),
        c.t,
        dt,
        p.still || (!p.running && !p.film),
        p.film,
        content.focus?.getWorldPosition(point),
        p.film && !p.running,
      )
      sky(scene, look, p.still ? 0 : c.t, o.clear, camera.position.length())
      const simStart = performance.now()
      content.update({ t: c.t, dt, still: p.still, film: p.film, camera, options: o })
      const physics = lab === 'physics' ? performance.now() - simStart : 0
      p.audio.listen(camera)
      const animation = performance.now() - start - physics
      pipeline.current.render(scene, camera, o.tone, shadow)
      if (c.broken) return
      const canvas = gl.domElement
      if (c.first) {
        canvas.dataset.ready = lab
        c.first = false
      }
      const status = content.status?.() ?? ''
      if (c.status !== status) {
        c.status = status
        p.events.status(status)
      }
      if (p.film && (c.t - c.progress >= 0.125 || c.t >= cutLength)) {
        c.progress = c.t
        p.events.progress(Math.min(c.t, cutLength))
      }
      const result = meter.sample(gl, p.running, animation, physics, level)
      if (result) {
        canvas.dataset.metrics = JSON.stringify(result)
        if (
          p.running ||
          canvas.dataset.paused !== JSON.stringify(result.level + result.calls + result.width)
        ) {
          p.events.metrics(result)
          canvas.dataset.paused = p.running
            ? ''
            : JSON.stringify(result.level + result.calls + result.width)
        }
      }
    } catch {
      c.broken = true
      p.events.error('scene')
    }
  }, 1)
  return null
}
