import { expect, test } from 'vitest'
import { catalog, islandList, readAtlas, readStages } from './catalog'

test('atlas preserves the shared catalog and only accepts access restrictions', () => {
  const worlds = [...catalog.worlds]
    .reverse()
    .map((world) =>
      world.id === 'math-mountain'
        ? { ...world, status: 'locked', poster: '/ignored.webp' }
        : world,
    )
  const result = readAtlas({ ...catalog, worlds })
  expect(result.find((w) => w.id === 'math-mountain')).toMatchObject({
    id: 'math-mountain',
    status: 'locked',
    poster: '/adventure/world-3.webp',
  })
  expect(() => readAtlas({ ...catalog, version: 'other', worlds })).toThrow('manifest')
  worlds[0] = { ...worlds[0]!, status: 'unknown' }
  expect(() => readAtlas({ ...catalog, worlds })).toThrow('manifest')
})

test('stage version changes through withdrawal and cannot be previewed elsewhere', () => {
  const stage = catalog.stages[0]!
  const retired = { ...stage, version: 'old', status: 'unavailable' }
  expect(
    readStages({ version: catalog.version, stages: [retired] }, stage.world)[0]?.status,
  ).toBe('unavailable')
  expect(() =>
    readStages(
      { version: catalog.version, stages: [{ ...retired, status: 'preview' }] },
      stage.world,
    ),
  ).toThrow('manifest')
  expect(() =>
    readStages({ version: catalog.version, stages: [stage] }, 'number-island'),
  ).toThrow('manifest')
})

test('Preschool is a category and Animals is its only active game', () => {
  const worlds = readAtlas(catalog)
  expect(islandList(worlds, false).map((w) => w.id)).toEqual([
    'preschool',
    'math-mountain',
    'coding-city',
    'logic-land',
  ])
  const children = islandList(worlds, true)
  expect(children.map((w) => [w.id, w.status])).toEqual([
    ['color-kingdom', 'locked'],
    ['number-island', 'locked'],
    ['alphabet-forest', 'locked'],
    ['animals', 'available'],
  ])
  expect(
    catalog.stages.filter((stage) => stage.world === 'animals').map((stage) => stage.id),
  ).toEqual(['animal-picnic'])
  for (const item of children.filter((world) => world.id !== 'animals')) {
    expect(catalog.stages.some((stage) => stage.world === item.id)).toBe(false)
    expect(() =>
      readAtlas({
        ...catalog,
        worlds: worlds.map((w) => (w.id === item.id ? { ...w, status: 'available' } : w)),
      }),
    ).toThrow('manifest')
  }
  expect(() => readAtlas({ ...catalog, groups: [] })).toThrow('manifest')
})
