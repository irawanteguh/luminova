import definition from '../../../../config/adventure.json' with { type: 'json' }

export const catalog = definition
export type World = (typeof catalog.worlds)[number]
export type Stage = (typeof catalog.stages)[number]
export type Language = keyof World['landmark']
export type Atlas = { version: string; worlds: World[] }
export type StageList = { version: string; stages: Stage[] }

export function readAtlas(value: Atlas): World[] {
  if (
    value.version !== catalog.version ||
    !Array.isArray(value.worlds) ||
    value.worlds.length !== catalog.worlds.length
  )
    throw Error('manifest')
  const seen = new Set<string>()
  return value.worlds
    .map((item) => {
      const expected = catalog.worlds.find((world) => world.id === item.id)
      if (
        !expected ||
        seen.has(item.id) ||
        (item.status !== expected.status && !['locked', 'unavailable'].includes(item.status))
      )
        throw Error('manifest')
      seen.add(item.id)
      return { ...expected, status: item.status }
    })
    .sort(
      (a, b) =>
        catalog.worlds.findIndex((w) => w.id === a.id) -
        catalog.worlds.findIndex((w) => w.id === b.id),
    )
}

export function readStages(value: StageList, world: string): Stage[] {
  if (value.version !== catalog.version || !Array.isArray(value.stages)) throw Error('manifest')
  const seen = new Set<string>()
  return value.stages.map((item) => {
    const expected = catalog.stages.find((stage) => stage.id === item.id && stage.world === world)
    if (
      !expected ||
      seen.has(item.id) ||
      (item.status !== expected.status && item.status !== 'unavailable') ||
      (item.version !== expected.version && item.status !== 'unavailable')
    )
      throw Error('manifest')
    seen.add(item.id)
    return { ...expected, status: item.status }
  })
}
