import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { AnimationMixer, type Group, type AnimationClip } from 'three'

export function AnimatedAsset({
  model,
  clip,
  playing,
  onFps,
}: {
  model: Group
  clip: AnimationClip
  playing: boolean
  onFps: (fps: number | null) => void
}) {
  const mixer = useRef<AnimationMixer | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  const clock = useRef({ start: 0, frames: 0 })
  useEffect(() => {
    const next = new AnimationMixer(model)
    const action = next.clipAction(clip)
    action.play()
    next.update(0)
    mixer.current = next
    invalidate()
    return () => {
      next.stopAllAction()
      next.uncacheRoot(model)
      mixer.current = null
    }
  }, [model, clip, invalidate])
  useEffect(() => {
    clock.current = { start: 0, frames: 0 }
    if (!playing) onFps(null)
    invalidate()
  }, [playing, invalidate, onFps])
  useFrame((state, delta) => {
    if (!playing || !mixer.current) return
    const anim = mixer.current
    anim.update(Math.min(delta, 0.05))
    const canvas = state.gl.domElement
    canvas.dataset.clip = clip.name
    canvas.dataset.clipTime = anim.time.toFixed(3)
    canvas.dataset.translation = model.children[0]?.position.y.toFixed(5) ?? ''
    const now = performance.now()
    const c = clock.current
    if (!c.start) c.start = now
    c.frames++
    if (now - c.start >= 1000) {
      onFps(Math.round((c.frames * 1000) / (now - c.start)))
      clock.current = { start: now, frames: 0 }
    }
  })
  return <primitive object={model} dispose={null} />
}
