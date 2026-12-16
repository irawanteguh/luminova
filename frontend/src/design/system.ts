import { token, palette } from './palette'
export const worlds = [
  ['Color Kingdom', 'coral', 'castle'],
  ['Number Island', 'sky', 'island'],
  ['Alphabet Forest', 'mint', 'forest'],
  ['Math Mountain', 'sun', 'mountain'],
  ['Coding City', 'magic', 'city'],
  ['Logic Land', 'peach', 'puzzle'],
] as const satisfies ReadonlyArray<readonly [string, keyof typeof palette, string]>
export const typeScale = [
  'display',
  'hero',
  'page',
  'section',
  'card',
  'large',
  'body',
  'caption',
  'label',
  'button',
  'instruction',
  'score',
  'number',
  'letter',
] as const
export const materials = [
  'solid',
  'soft',
  'glass',
  'frost',
  'elevated',
  'floating',
  'reward',
  'dark',
  'world',
] as const
export type World = (typeof worlds)[number]
export type Material = (typeof materials)[number]
export const timings = [
  'immediate',
  'press',
  'feedback',
  'selection',
  'tooltip',
  'veil',
  'enter',
  'panel',
  'card',
  'scene',
  'portal',
  'unlock',
  'correct',
  'retry',
  'reward',
  'victory',
  'stagger',
  'ambient',
] as const
export type Timing = (typeof timings)[number]
export function seconds(key: Timing) {
  return (parseFloat(token(key)) || 0) / 1000
}
export function swatch(name: string) {
  return 'var(--' + name + ')'
}
export function worldStyle(world: World) {
  return { '--world': swatch('color-' + world[1]) } as React.CSSProperties
}
