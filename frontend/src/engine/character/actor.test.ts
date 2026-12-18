// @vitest-environment node
import { it, expect, vi } from 'vitest'
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Matrix4, SkinnedMesh, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { assemble, type Actor } from './actor'
import { AssetShelf } from './assets'
import {
  bloom,
  compatible,
  checkCatalog,
  orbit,
  parseConfig,
  clips,
  type Lumi,
  type Catalog,
  type Detail,
} from './config'
import { expressions } from './face'
const get = async (file: string) =>
  readFile(new URL('../../../../asset-pipeline/exports/lumi/' + file, import.meta.url))
const catalog = checkCatalog(JSON.parse((await get('manifest.json')).toString()) as Catalog)
async function load(d: Detail) {
  const data = new Uint8Array(await get(d.file))
  expect(data.byteLength).toBe(d.bytes)
  return new GLTFLoader().parseAsync(data.buffer, '')
}
function build(
  shelf: AssetShelf,
  c: Lumi = orbit,
  level: 'Tinggi' | 'Sedang' | 'Rendah' = 'Tinggi',
) {
  return assemble(shelf, catalog, c, level, new AbortController().signal)
}
function frame(a: Actor, c: Lumi, t = 1, expression = 'Senang', viseme = 'Diam') {
  a.frame(
    t,
    1 / 30,
    c,
    { expression, intensity: 1, viseme, gaze: 'Kanan', blink: true },
    false,
    0.12,
    0,
    -5,
    false,
  )
  a.root.updateMatrixWorld(true)
}
function meshes(a: Actor) {
  const all: Mesh[] = []
  a.root.traverse((o) => {
    if (o instanceof Mesh) all.push(o)
  })
  return all
}
it('menolak paket yang hilang dan ikatan tulang tidak cocok', () => {
  expect(() => checkCatalog({ ...catalog, assets: catalog.assets.slice(0, -1) })).toThrow()
  const missing = structuredClone(catalog)
  delete missing.variants['clip-wave']
  expect(() => checkCatalog(missing)).toThrow('Pratinjau')
  const invalid = structuredClone(catalog)
  invalid.assets.find((a) => a.id === 'shoes-1')!.lod.medium.bind = 'invalid'
  expect(() => checkCatalog(invalid)).toThrow()
})
it('dua karakter berbagi berkas, material dan tulang tetap independen', async () => {
  const fetch = vi.fn(load),
    shelf = new AssetShelf(fetch)
  const [a, b] = await Promise.all([build(shelf), build(shelf, bloom)])
  expect(fetch.mock.calls.filter(([d]) => d.file === 'motion.glb')).toHaveLength(1)
  expect(a.skeleton).not.toBe(b.skeleton)
  const surface = meshes(a).find((m) => (m.material as MeshStandardMaterial).name === 'Skin')!
  const other = meshes(b).find((m) => (m.material as MeshStandardMaterial).name === 'Skin')!
  expect(surface.geometry).toBe(other.geometry)
  expect(surface.material).not.toBe(other.material)
  const disposed = vi.fn()
  surface.geometry.addEventListener('dispose', disposed)
  const mat = vi.spyOn(surface.material as MeshStandardMaterial, 'dispose')
  const skeleton = vi.spyOn(a.skeleton, 'dispose')
  for (const actor of [a, b]) {
    for (const m of meshes(actor))
      if (m instanceof SkinnedMesh) expect(m.skeleton).toBe(actor.skeleton)
    expect(actor.metrics.bones).toBe(22)
  }
  expect(b.root.getObjectByName('Socket_trim-0')?.parent?.name).toBe(catalog.sockets.Face)
  a.dispose()
  a.dispose()
  expect(mat).toHaveBeenCalledTimes(1)
  expect(skeleton).toHaveBeenCalledTimes(1)
  expect(disposed).not.toHaveBeenCalled()
  frame(b, bloom)
  expect(b.face.weights.Smile).toBeGreaterThan(0)
  b.dispose()
  expect(disposed).toHaveBeenCalledTimes(1)
  expect(shelf.size).toBe(0)
})
it('ekspresi, kedip, viseme dan pulih sesudah interupsi', async () => {
  const a = await build(new AssetShelf(load))
  for (const label of Object.keys(expressions)) {
    frame(a, orbit, 0.2, label)
    expect(Object.values(a.face.weights).every((n) => n >= 0 && n <= 1)).toBe(true)
  }
  frame(a, orbit, 2.034)
  expect(a.face.weights.Blink_R).toBeCloseTo(1)
  for (let i = 0; i < 15; i++) frame(a, orbit, 3 + i / 30, 'Senang', 'O')
  expect(a.face.weights.Round).toBeGreaterThan(0.7)
  expect(a.face.weights.LookRight).toBeGreaterThan(0.8)
  for (const name of clips) {
    a.animation.play(name, true, 0.19)
    a.animation.update(0.08, 0.19)
  }
  a.animation.play('Jump', false, 0.12)
  const states = new Set<string>()
  for (let i = 0; i < 75; i++) {
    a.animation.update(1 / 30, 0.15)
    states.add(a.animation.current)
  }
  expect([...states]).toEqual(['Jump', 'Land', 'Idle'])
  a.dispose()
})
it.each(['Rendah', 'Sedang', 'Tinggi'] as const)(
  'rekonstruksi kostum dan aksesori pada %s',
  async (level) => {
    const shelf = new AssetShelf(load)
    for (let i = 0; i < 6; i++) {
      const c = parseConfig(
        JSON.stringify({
          ...orbit,
          body: i % 4,
          trim: [i],
          shoes: i % 3,
          hair: i,
          outfit: i % 4,
        }),
      )
      const a = await build(shelf, c, level)
      frame(a, c)
      expect(a.root.getObjectByName('Socket_hair-' + i)?.parent?.name).toBe('Head')
      expect(a.root.getObjectByName('Socket_trim-' + i)).toBeDefined()
      expect(a.metrics.targets).toBeGreaterThanOrEqual(28)
      expect(a.metrics.bytes).toBeGreaterThan(0)
      a.dispose()
      expect(shelf.size).toBe(0)
    }
  },
)
it('membatalkan pemuatan tanpa memutus pemakai bersama', async () => {
  const shelf = new AssetShelf(load),
    abort = new AbortController()
  const cancelled = assemble(shelf, catalog, orbit, 'Rendah', abort.signal)
  const other = build(shelf, orbit, 'Rendah')
  abort.abort()
  await expect(cancelled).rejects.toThrow()
  const keep = await other
  expect(shelf.size).toBe(6)
  keep.dispose()
  expect(shelf.size).toBe(0)
})
it('tongkat tetap tergenggam dan ujungnya bebas dari kepala pada semua klip', async () => {
  const shelf = new AssetShelf(load)
  const grip = new Vector3(0.457, 0.571, 0.102)
  const centre = new Vector3(0, 1.635, 0)
  for (let body = 0; body < 4; body++) {
    const c = { ...bloom, body, outfit: 3, trim: [0, 2, 4] }
    const a = await build(shelf, c, 'Rendah')
    const socket = a.root.getObjectByName('Socket_trim-4')!
    const wand = socket.children[0]!
    const head = a.skeleton.getBoneByName('Head')!
    const rest = a.skeleton.boneInverses[a.skeleton.bones.indexOf(head)]!
    a.root.rotation.y = body * 0.75
    for (const name of clips) {
      a.animation.play(name, true, 0)
      const dt = catalog.motion.clips[name]! / 24
      for (let i = 0; i < 24; i++) {
        a.frame(
          i * dt,
          dt,
          c,
          { expression: 'Penasaran', intensity: 1, viseme: 'Diam', gaze: 'Kamera', blink: false },
          false,
          0,
          0,
          -5,
          false,
        )
        a.root.updateMatrixWorld(true)
        const palm = grip.clone().applyMatrix4(socket.matrixWorld)
        const tip = new Vector3(0.657, 0.93, 0.118).applyMatrix4(wand.matrixWorld)
        const label = name + ' / ' + body + ' / ' + i
        expect(grip.clone().applyMatrix4(wand.matrixWorld).distanceTo(palm), label).toBeLessThan(
          1e-5,
        )
        expect(tip.y - palm.y, label).toBeGreaterThan(0.1)
        const toHead = new Matrix4().multiplyMatrices(head.matrixWorld, rest).invert()
        expect(tip.applyMatrix4(toHead).distanceTo(centre), label).toBeGreaterThan(0.56)
      }
    }
    a.dispose()
  }
})
it('sampel kontak sol semua klip dan empat proporsi', async () => {
  const shelf = new AssetShelf(load)
  const point = new Vector3()
  const sinks: Record<string, number> = {},
    heights: Record<string, number> = {}
  for (let i = 0; i < 4; i++) {
    const c = { ...orbit, body: i, shoes: i % 3, hair: i, outfit: i }
    const a = await build(shelf, c)
    const soles = meshes(a).filter((m) => m.name.endsWith('_Sole'))
    expect(soles.length).toBeGreaterThan(0)
    for (const name of clips) {
      a.animation.play(name, true, 0)
      for (let step = 0; step < 12; step++) {
        a.animation.update(catalog.motion.clips[name]! / 12, 0)
        a.root.updateMatrixWorld(true)
        let low = Infinity
        for (const sole of soles)
          for (let j = 0; j < sole.geometry.getAttribute('position').count; j++) {
            sole.getVertexPosition(j, point).applyMatrix4(sole.matrixWorld)
            low = Math.min(low, point.y)
          }
        sinks[name] = Math.min(sinks[name] ?? Infinity, low)
        heights[name] = Math.max(heights[name] ?? -Infinity, low)
      }
    }
    a.dispose()
  }
  if (process.env.LUMI_CONTACT) console.log(JSON.stringify({ sinks, heights }))
  for (const name of clips) {
    expect(sinks[name], name).toBeGreaterThan(-0.004)
    expect(heights[name], name).toBeLessThan(
      name === 'Jump' ? 0.5 : name === 'Cheer' ? 0.18 : 0.035,
    )
  }
  expect(heights.Jump).toBeGreaterThan(0.26)
}, 15000)
it('seluruh pasangan rambut, kostum, sepatu dan satu aksesori', async () => {
  const shelf = new AssetShelf(load)
  const hold = [...catalog.assets.map((a) => a.lod.low), catalog.motion].map((d) =>
    shelf.acquire(d),
  )
  await Promise.all(hold.map((e) => e.value))
  let tested = 0
  for (let hair = 0; hair < 6; hair++)
    for (let outfit = 0; outfit < 4; outfit++)
      for (let shoes = 0; shoes < 3; shoes++)
        for (let trim = 0; trim < 6; trim++) {
          const c = { ...orbit, body: (hair + trim) % 4, hair, outfit, shoes, trim: [trim] }
          if (!compatible(c)) continue
          const a = await build(shelf, c, 'Rendah')
          a.animation.pose(clips[tested % clips.length]!)
          frame(a, c, 0.01, 'Penasaran')
          for (const bone of a.skeleton.bones)
            if (!bone.matrixWorld.elements.every(Number.isFinite)) throw Error(bone.name)
          a.dispose()
          tested++
        }
  expect(tested).toBe(414)
  hold.forEach((e) => e.drop())
  expect(shelf.size).toBe(0)
}, 20000)
