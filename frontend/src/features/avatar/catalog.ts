import catalog from '../../../../config/avatar.json' with { type: 'json' }
import { orbit, parseConfig, randomLumi, selected, type Lumi } from '@/engine/character/config'

export { catalog }

export function acceptsAvatar(value: unknown): value is Lumi {
  try {
    const avatar = parseConfig(JSON.stringify(value))
    if (
      Object.entries(catalog.models).some(([key, allowed]) => {
        const part = avatar[key as keyof typeof catalog.models]
        return Array.isArray(part)
          ? part.length > 1 || part.some((index) => !allowed.includes(index))
          : !allowed.includes(part)
      })
    )
      return false
    const ids = selected(avatar)
    return !catalog.excluded.some((pair) => pair.every((id) => ids.includes(id)))
  } catch {
    return false
  }
}

export function surprise(seed: number): Lumi {
  const next = randomLumi(seed)
  for (const [key, values] of Object.entries(catalog.models)) {
    const part =
      values[(next[key as keyof typeof catalog.models] as number) % values.length] ?? values[0]!
    if (key === 'trim') next.trim = []
    else next[key as 'hair' | 'outfit' | 'shoes'] = part
  }
  const trim = catalog.models.trim[(seed >>> 0) % (catalog.models.trim.length + 1)]
  if (trim !== undefined) next.trim = [trim]
  if (!acceptsAvatar(next as unknown)) next.trim = []
  return next
}

export const starter: Lumi = { ...orbit, trim: [] }
