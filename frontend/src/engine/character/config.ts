import presets from './presets.json'
import { seeded } from '../scene/registry'
import type { Quality } from '../rendering/config'

export const skeletonVersion = 'hero-v1'
export const bodies = presets.body
export const faces = ['Orbit', 'Pipi apel', 'Embun', 'Bulan', 'Daun', 'Senja']
export const eyes = ['Bulat', 'Lengkung', 'Lebar', 'Almon']
export const brows = ['Lembut', 'Melengkung', 'Miring', 'Tegas']
export const swatches = {
  skin: ['#ffdab5', '#ecac80', '#d98962', '#b9704e', '#885039', '#59302c'],
  eyeColor: ['#187978', '#486cc1', '#663121', '#9e6c36', '#638c48', '#8053b9'],
  hairColor: [
    '#592637',
    '#271a2b',
    '#835036',
    '#c26238',
    '#d4924e',
    '#ebc77c',
    '#603690',
    '#36566f',
  ],
  fabric: ['#7251db', '#11987d', '#fa8952', '#305cb6', '#d84d82', '#4599d4'],
  shoeColor: ['#ff6849', '#8d4f31', '#715edc', '#0f9b85', '#ec7298', '#365cab'],
  trimColor: ['#ffbf32', '#f88098', '#6de4bd', '#5cb7fe'],
}
export type Colour = keyof typeof swatches
export const clips = [
  'Idle',
  'Walk',
  'Run',
  'Jump',
  'Land',
  'Turn',
  'Wave',
  'Thinking',
  'Clap',
  'Cheer',
  'Outfit',
  'Crouch',
  'Sit',
] as const
export type Clip = (typeof clips)[number]
export const partKinds = ['base', 'hair', 'outfit', 'shoes', 'trim'] as const
export type Kind = (typeof partKinds)[number]
export const lod = { Rendah: 'low', Sedang: 'medium', Tinggi: 'high' } as const satisfies Record<
  Quality,
  string
>
export type Detail = {
  file: string
  bytes: number
  triangles: number
  vertices: number
  materials: string[]
  morphs: string[]
  bind: string | null
  clips: Record<string, number>
  sha256: string
  bounds: [number[], number[]] | null
}
export type Part = {
  id: string
  kind: Kind
  index: number
  name: string
  socket: string | null
  preview: string
  version: number
  skeleton: string
  colors: string
  license: string
  excludes: string[]
  lod: Record<(typeof lod)[Quality], Detail>
}
export type Catalog = {
  assets: Part[]
  variants: Record<string, string>
  skeleton: string
  sockets: Record<string, string>
  bones: Record<string, string | null>
  motion: Detail
  validation: { errors: string[]; warnings: string[] }
}
export type Lumi = Record<Colour, number> & {
  schema: 1
  base: 'base-0'
  body: number
  face: number
  eye: number
  brow: number
  hair: number
  outfit: number
  shoes: number
  trim: number[]
  cheeks: number
  chin: number
  spacing: number
  nose: number
  lips: number
  freckles: boolean
}
export const orbit: Lumi = {
  schema: 1,
  base: 'base-0',
  body: 0,
  face: 0,
  skin: 1,
  eye: 0,
  brow: 0,
  eyeColor: 0,
  hair: 0,
  hairColor: 0,
  outfit: 0,
  shoes: 0,
  fabric: 0,
  shoeColor: 0,
  trim: [3],
  trimColor: 0,
  cheeks: 0,
  chin: 0,
  spacing: 0,
  nose: 0,
  lips: 0,
  freckles: true,
}
export const bloom: Lumi = {
  ...orbit,
  body: 2,
  face: 4,
  skin: 4,
  eye: 1,
  brow: 1,
  eyeColor: 3,
  hair: 4,
  hairColor: 1,
  outfit: 2,
  fabric: 4,
  shoes: 2,
  shoeColor: 2,
  trim: [0, 2],
  cheeks: 0.25,
}
export const morphFields = ['cheeks', 'chin', 'spacing', 'nose', 'lips'] as const
const extents = {
  body: bodies.length,
  face: faces.length,
  skin: 6,
  eye: eyes.length,
  brow: brows.length,
  eyeColor: 6,
  hair: 6,
  hairColor: 8,
  outfit: 4,
  shoes: 3,
  fabric: 6,
  shoeColor: 6,
  trimColor: 4,
}
export function compatible(c: Lumi) {
  return !(c.outfit === 3 && c.trim.includes(1))
}
export function parseConfig(raw: string): Lumi {
  if (raw.length > 4096) throw Error('Batas konfigurasi 4 KB.')
  const v = JSON.parse(raw)
  const fail = () => {
    throw Error('Konfigurasi Lumi tidak valid. Periksa versi dan pilihan aset.')
  }
  if (
    !v ||
    typeof v !== 'object' ||
    v.schema !== 1 ||
    v.base !== orbit.base ||
    typeof v.freckles !== 'boolean' ||
    Object.keys(v).sort().join('|') !== Object.keys(orbit).sort().join('|')
  )
    fail()
  for (const [k, n] of Object.entries(extents))
    if (!Number.isInteger(v[k]) || v[k] < 0 || v[k] >= n) fail()
  for (const k of morphFields) if (!Number.isFinite(v[k]) || v[k] < 0 || v[k] > 1) fail()
  if (
    !Array.isArray(v.trim) ||
    v.trim.length > 3 ||
    new Set(v.trim).size !== v.trim.length ||
    v.trim.some(
      (id: unknown) => typeof id !== 'number' || !Number.isInteger(id) || id < 0 || id > 5,
    ) ||
    !compatible(v)
  )
    fail()
  return v as Lumi
}
export function randomLumi(seed: number): Lumi {
  const rand = seeded(seed),
    pick = (n: number) => Math.floor(rand() * n)
  const next = { ...orbit, freckles: rand() > 0.45, trim: [pick(6)] }
  for (const key of Object.keys(extents) as (keyof typeof extents)[])
    next[key] = pick(extents[key])
  if (!compatible(next)) next.trim = [3]
  return next
}
export const selected = (config: Lumi) => [
  config.base,
  'hair-' + config.hair,
  'outfit-' + config.outfit,
  'shoes-' + config.shoes,
  ...config.trim.map((i) => 'trim-' + i),
]
export function checkCatalog(c: Catalog) {
  const ids = new Set(c.assets.map((a) => a.id))
  const counts = {
    base: 1,
    hair: extents.hair,
    outfit: extents.outfit,
    shoes: extents.shoes,
    trim: 6,
  }
  for (const kind of partKinds)
    for (let n = 0; n < counts[kind]; n++) {
      if (!ids.has(kind + '-' + n)) throw Error('Paket tidak lengkap')
    }
  if (
    Object.keys(c.bones).length !== 22 ||
    Object.values(c.sockets).some((b) => !Object.hasOwn(c.bones, b))
  )
    throw Error('Kontrak tulang tidak cocok')
  if (
    c.validation.errors.length ||
    c.skeleton !== skeletonVersion ||
    ids.size !== c.assets.length ||
    clips.some((k) => !c.motion.clips[k]) ||
    c.motion.file !== 'motion.glb'
  )
    throw Error('Manifest tidak cocok')
  const variants = [
    ...clips.map((name) => 'clip-' + name.toLowerCase()),
    ...Object.entries(presets).flatMap(([k, options]) => options.map((_, i) => k + '-' + i)),
  ]
  if (variants.some((id) => c.variants?.[id] !== id + '.png'))
    throw Error('Pratinjau tidak cocok')
  const fingerprint = c.assets.find((a) => a.id === orbit.base)?.lod.high.bind
  if (!fingerprint) throw Error('Rig tidak ditemukan')
  for (const a of c.assets) {
    if (
      !partKinds.includes(a.kind) ||
      a.id !== a.kind + '-' + a.index ||
      !Number.isInteger(a.index) ||
      a.index < 0 ||
      a.index >= counts[a.kind] ||
      a.skeleton !== c.skeleton ||
      a.version !== 1 ||
      a.preview !== a.id + '.png' ||
      !a.license ||
      (a.socket && !c.sockets[a.socket]) ||
      a.excludes.some((id) => !ids.has(id))
    )
      throw Error('Metadata tidak valid')
    for (const level of Object.values(lod)) {
      const d = a.lod[level]
      if (
        d.file !== a.id + '-' + level + '.glb' ||
        !d.triangles ||
        (!a.socket && d.bind !== fingerprint)
      )
        throw Error('LOD tidak cocok')
    }
  }
  return c
}
