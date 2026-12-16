import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
  type ReactNode,
} from 'react'
import { MotionConfig, motion, type Transition } from 'motion/react'
import { create } from 'zustand'
import { usePreferences } from '@/stores/preferences'
import { AudioService } from '../audio/AudioService'
import { useMotion } from './motion'
import { token } from '@/design/palette'
import { seconds, type Timing } from '@/design/system'
import type { Quality } from '../rendering/config'
import '@/design/materials.css'
import '@/design/interactions.css'

export const modes = ['Penuh', 'Dikurangi', 'Minimal'] as const
export const graphics = ['Otomatis', 'Tinggi', 'Sedang', 'Rendah'] as const
type Mode = (typeof modes)[number]
type Settings = {
  mode: Mode
  quality: (typeof graphics)[number]
  intensity: number
  sound: boolean
}
export const useExperience = create<Settings>(() => ({
  mode: 'Penuh',
  quality: 'Otomatis',
  intensity: 75,
  sound: false,
}))
export const configure = useExperience.setState
export const cues = [
  'press',
  'select',
  'navigate',
  'modal',
  'correct',
  'encourage',
  'reward',
  'achievement',
  'world',
] as const
export type Cue = (typeof cues)[number]
export const qualityKey = { Tinggi: 'high', Sedang: 'medium', Rendah: 'low' } as const
export function resolveQuality(setting: Settings['quality'], cores: number): Quality {
  return setting === 'Otomatis'
    ? cores <= 2
      ? 'Rendah'
      : cores >= 8
        ? 'Tinggi'
        : 'Sedang'
    : setting
}
export function motionTransition(
  key: Timing,
  mode: Mode,
  spring?: 'control' | 'panel' | 'reward',
): Transition {
  const duration = seconds(key)
  const curve = token('ease-action')
    .match(/-?[\d.]+/g)
    ?.map(Number)
  if (mode !== 'Penuh')
    return { duration: mode === 'Minimal' ? 0 : seconds('immediate'), ease: 'linear' }
  return spring
    ? { type: 'spring', duration, bounce: Number(token('bounce-' + spring)) }
    : {
        duration,
        ease: curve?.length === 4 ? (curve as [number, number, number, number]) : 'easeOut',
      }
}
export function countParticles(level: Quality, intensity: number, mode: Mode) {
  return mode === 'Penuh'
    ? Math.round((Number(token('particles-' + qualityKey[level])) * intensity) / 100)
    : 0
}
const ExperienceContext = createContext({
  mode: 'Minimal' as Mode,
  level: 'Sedang' as Quality,
  visible: true,
  full: false,
  system: false,
  intensity: 0,
  particles: 0,
  play: (cue: Cue): void => void cue,
  overlay: false,
  setOverlay: (open: boolean): void => void open,
})
export const useScene = () => useContext(ExperienceContext)
export function Experience({ children }: { children: ReactNode }) {
  const { mode: chosen, quality, intensity, sound } = useExperience()
  const { muted, volume, reduce } = usePreferences()
  const { system, visible } = useMotion(false, reduce)
  const mode = (system || reduce) && chosen === 'Penuh' ? 'Dikurangi' : chosen
  const level = resolveQuality(quality, navigator.hardwareConcurrency || 4)
  const [overlay, setOverlay] = useState(false)
  const [audio] = useState(() => new AudioService())
  const last = useRef(-Infinity)
  useEffect(() => () => audio.dispose(), [audio])
  useEffect(() => {
    audio.setVolume('master', volume)
    audio.mute(muted || !sound)
    if (!visible || !sound || muted) audio.stop()
  }, [audio, muted, sound, volume, visible])
  function play(cue: Cue) {
    if (!sound || muted || !visible || !navigator.userActivation?.isActive) return
    const now = performance.now()
    if (now - last.current < seconds('feedback') * 1000) return
    last.current = now
    void audio.testFromGesture(cue).catch(() => configure({ sound: false }))
  }
  const full = mode === 'Penuh'
  return (
    <ExperienceContext.Provider
      value={{
        mode,
        level,
        visible,
        full,
        system,
        intensity,
        particles: countParticles(level, intensity, mode),
        play,
        overlay,
        setOverlay,
      }}
    >
      <MotionConfig
        reducedMotion={full ? 'never' : 'always'}
        transition={motionTransition('selection', mode)}
      >
        <div
          className="lv lv-screen"
          data-mode={mode}
          data-quality={qualityKey[level]}
          data-reduced={!full}
          data-paused={!visible || overlay}
        >
          {children}
        </div>
      </MotionConfig>
    </ExperienceContext.Provider>
  )
}
export const pageEffects = {
  fade: {},
  scale: { scale: 0.97 },
  slide: { x: 24 },
  glass: { y: -9 },
  shared: {},
  portal: { scale: 0.87, rotate: -3 },
  cinematic: { y: 24, scale: 1.05 },
  world: { scale: 1.06, x: -24 },
}
export type PageEffect = keyof typeof pageEffects
export function TransitionPage({
  id,
  effect = 'fade',
  children,
  focus = true,
}: {
  id: string
  effect?: PageEffect
  children: ReactNode
  focus?: boolean
}) {
  const { mode, full } = useScene()
  const host = useRef<HTMLDivElement>(null)
  const previous = useRef(id)
  useLayoutEffect(() => {
    if (previous.current !== id && focus) {
      host.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    previous.current = id
  }, [id, focus])
  const timing =
    effect === 'portal' || effect === 'world'
      ? 'portal'
      : effect === 'cinematic'
        ? 'reward'
        : 'scene'
  return (
    <motion.div
      ref={host}
      tabIndex={-1}
      key={id}
      className="lv-page"
      layoutId={effect === 'shared' && full ? 'lv-page' : undefined}
      initial={full ? { opacity: 0.38, ...pageEffects[effect] } : false}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
      transition={motionTransition(timing, mode)}
    >
      {effect === 'glass' && full && (
        <motion.div
          className="lv-veil"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={motionTransition('veil', mode)}
        />
      )}
      {children}
    </motion.div>
  )
}
export function useOnStage<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [shown, setShown] = useState(false)
  const { visible, overlay } = useScene()
  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (!window.IntersectionObserver) {
      setShown(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setShown(!!entry?.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, running: shown && visible && !overlay }
}
