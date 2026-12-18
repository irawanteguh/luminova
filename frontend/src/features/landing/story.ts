import { storageKey } from '@/app/brand'
import { orbit, bloom, type Lumi } from '@/engine/character/config'
export type Setting = (typeof places)[number]
export const languages = ['id', 'en'] as const
export type Language = (typeof languages)[number]
export const places = ['island', 'portrait', 'gate'] as const
export const sections = [
  'welcome',
  'worlds',
  'lumi',
  'journey',
  'stars',
  'parents',
  'adventure',
] as const
export const entrance = '/masuk'
export const introLength = 4.2
export const outfits: Lumi[] = [
  orbit,
  {
    ...orbit,
    hair: 2,
    skin: 2,
    hairColor: 2,
    outfit: 1,
    fabric: 1,
    shoes: 2,
    shoeColor: 1,
    eyeColor: 5,
    trim: [0],
  },
  bloom,
]
export function readChoice<T extends string>(
  key: string,
  values: readonly T[],
  initial: T,
  session = false,
) {
  try {
    const value = (session ? sessionStorage : localStorage).getItem(storageKey(key))
    return values.find((v) => v === value) ?? initial
  } catch {
    return initial
  }
}
export function saveChoice(key: string, value: string, session = false) {
  try {
    ;(session ? sessionStorage : localStorage).setItem(storageKey(key), value)
  } catch {
    return
  }
}
export function shouldOpen(reduced: boolean, seen: boolean, hash: string) {
  return !seen && !reduced && (!hash || hash === '#welcome')
}
export function opening(time: number) {
  const x = Math.min(1, Math.max(0, time / (introLength * 0.8)))
  return x * x * (3 - 2 * x)
}
export function chapter(id: string) {
  if (id === 'worlds') return 1
  if (id === 'lumi') return 2
  if (id === 'journey' || id === 'stars') return 3
  if (id === 'parents' || id === 'adventure') return 4
  return 0
}
export type Phase = 'loading' | 'live' | 'fallback'
export function resolveStage(current: Phase, event: 'draw' | 'lost' | 'error' | 'retry'): Phase {
  if (event === 'retry') return 'loading'
  if (event === 'draw' && current !== 'fallback') return 'live'
  return 'fallback'
}
export function angleStep(angle: number, step: number) {
  return (angle + step + 360) % 360
}
