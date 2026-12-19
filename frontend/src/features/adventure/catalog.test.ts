import { expect, test } from 'vitest'
import { catalog, readAtlas, readStages } from './catalog'

test('atlas preserves the shared catalog and only accepts access restrictions', () => {
  const worlds = [...catalog.worlds]
    .reverse()
    .map((world) =>
      world.id === 'color-kingdom'
        ? { ...world, status: 'locked', poster: '/ignored.webp' }
        : world,
    )
  const result = readAtlas({ version: catalog.version, worlds })
  expect(result[0]).toMatchObject({
    id: 'color-kingdom',
    status: 'locked',
    poster: '/adventure/world-0.webp',
  })
  expect(() => readAtlas({ version: 'other', worlds })).toThrow('manifest')
  worlds[0] = { ...worlds[0]!, status: 'available' }
  expect(() => readAtlas({ version: catalog.version, worlds })).toThrow('manifest')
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
