import { acceptsAvatar, catalog } from '../avatar/catalog'
import type { Lumi } from '@/engine/character/config'
export type Design = {
  id: string
  alias: string
  version: number
  selections: Lumi | null
  manifestVersion: string
  rigVersion: string
}
export const designsPath = '/dev/family/designs'
export function compatible(p: Design) {
  return p.manifestVersion === catalog.manifestVersion &&
    p.rigVersion === catalog.rigVersion &&
    acceptsAvatar(p.selections)
    ? p.selections
    : null
}
