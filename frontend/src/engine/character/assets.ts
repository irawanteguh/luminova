import { SkinnedMesh, type Skeleton } from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { release } from '../rendering/asset'
import { checkCatalog, type Catalog, type Detail } from './config'

export async function catalog(signal: AbortSignal) {
  const response = await fetch('/__lumi/manifest.json', { signal })
  if (!response.ok) throw Error('Manifest')
  return checkCatalog((await response.json()) as Catalog)
}
export function free(gltf: GLTF) {
  const skeletons = new Set<Skeleton>()
  gltf.scene.traverse((node) => {
    if (node instanceof SkinnedMesh) skeletons.add(node.skeleton)
  })
  for (const skeleton of skeletons) skeleton.dispose()
  release(gltf)
}
export async function loadPart(
  d: Pick<Detail, 'file' | 'bytes' | 'sha256'>,
  signal: AbortSignal,
  folder: string,
) {
  const response = await fetch(folder + d.file, { signal })
  if (!response.ok) throw Error('GLB')
  const raw = await response.arrayBuffer()
  if (raw.byteLength !== d.bytes) throw Error('Ukuran GLB')
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', raw))
  if (Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('') !== d.sha256)
    throw Error('Berkas berubah')
  signal.throwIfAborted()
  return new GLTFLoader().parseAsync(raw, '')
}
type Entry = { count: number; controller: AbortController; asset?: GLTF; promise: Promise<GLTF> }
export class AssetShelf {
  private cache = new Map<string, Entry>()
  get size() {
    return this.cache.size
  }
  constructor(
    private fetchGLB = (d: Detail, signal: AbortSignal) =>
      loadPart(d, signal, import.meta.env.DEV ? '/__lumi/' : '/adventure/rig/'),
  ) {}
  acquire(d: Detail) {
    let entry = this.cache.get(d.file)
    if (!entry) {
      const controller = new AbortController()
      const created: Entry = {
        count: 0,
        controller,
        promise: this.fetchGLB(d, controller.signal),
      }
      created.promise = created.promise.then((gltf) => {
        if (!created.count) {
          free(gltf)
          throw Error('Dilepas')
        }
        created.asset = gltf
        return gltf
      })
      this.cache.set(d.file, created)
      entry = created
    }
    const ref = entry
    ref.count++
    let live = true
    return {
      value: ref.promise,
      drop: () => {
        if (!live) return
        live = false
        if (--ref.count === 0) {
          this.cache.delete(d.file)
          ref.controller.abort()
          if (ref.asset) free(ref.asset)
        }
      },
    }
  }
}
