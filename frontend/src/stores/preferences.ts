import { create } from 'zustand'
import type { Quality } from '@/engine/rendering/config'
type Preferences = { level: Quality; reduce: boolean; muted: boolean; volume: number }
export const usePreferences = create<Preferences>(() => ({
  level: 'Sedang',
  reduce: false,
  muted: false,
  volume: 0.6,
}))
