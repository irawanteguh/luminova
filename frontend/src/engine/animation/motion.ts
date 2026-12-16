import { useSyncExternalStore } from 'react'

export interface AnimationState {
  paused: boolean
  reduced: boolean
  visible: boolean
}
export function isPlaying({ paused, reduced, visible }: AnimationState) {
  return visible && !paused && !reduced
}
const motionQuery = '(prefers-reduced-motion: reduce)'
function watchMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}
function watchVisibility(callback: () => void) {
  document.addEventListener('visibilitychange', callback)
  return () => document.removeEventListener('visibilitychange', callback)
}
export function useMotion(paused: boolean, reduce: boolean) {
  const system = useSyncExternalStore(watchMotion, () => window.matchMedia(motionQuery).matches)
  const visible = useSyncExternalStore(watchVisibility, () => !document.hidden)
  const reduced = system || reduce
  return { system, reduced, visible, playing: isPlaying({ paused, reduced, visible }) }
}
