import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Boundary } from '@/components/Boundary'
import { useScene } from '@/engine/animation/experience'
import { supportsWebGL2 } from '@/engine/rendering/config'
import type { SceneProps } from './Scene'
import { places, type Phase, type Setting } from './story'

const Scene = lazy(() => import('./Scene'))
type Props = Omit<SceneProps, 'place' | 'running' | 'still'> & { phase: Phase; paused: boolean }
export function Theatre({ phase, paused, ...props }: Props) {
  const [host] = useState(() => document.createElement('div'))
  const [place, set] = useState<Setting>('island')
  const [visible, show] = useState(false)
  const [supported, enable] = useState(false)
  const scene = useScene()
  const { failed, done } = props
  const latest = useRef(done)
  useEffect(() => {
    latest.current = done
  }, [done])
  useEffect(() => {
    const el = places.map((p) => document.querySelector<HTMLElement>('[data-slot="' + p + '"]')!)
    host.className = 'la-host'
    host.setAttribute('aria-hidden', 'true')
    el[0]?.appendChild(host)
    let frame = 0
    function update() {
      frame = 0
      const overlap = el.map((e) => {
        if (!e) return 0
        const r = e.getBoundingClientRect()
        return Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top))
      })
      const height = Math.max(...overlap)
      show(height > 0)
      if (height <= 0) return
      const index = overlap.indexOf(height),
        target = el[index]!
      if (host.parentNode !== target) {
        target.appendChild(host)
        set(places[index]!)
        if (index > 0) latest.current()
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null
    for (const e of el) if (e) observer?.observe(e)
    return () => {
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      observer?.disconnect()
      cancelAnimationFrame(frame)
      host.remove()
    }
  }, [host])
  const check = useCallback(() => {
    if (supportsWebGL2(true)) enable(true)
    else failed()
  }, [failed])
  useEffect(() => {
    const id = phase === 'loading' ? requestAnimationFrame(check) : 0
    const timer = phase === 'loading' ? setTimeout(failed, 18000) : 0
    return () => {
      cancelAnimationFrame(id)
      clearTimeout(timer)
    }
  }, [check, failed, phase])
  if (phase === 'fallback' || !supported) return null
  return createPortal(
    <Boundary fallback={<span />} onError={failed}>
      <Suspense fallback={null}>
        <Scene
          {...props}
          running={visible && scene.visible && !scene.overlay && !paused}
          place={place}
          still={!scene.full}
        />
      </Suspense>
    </Boundary>,
    host,
  )
}
