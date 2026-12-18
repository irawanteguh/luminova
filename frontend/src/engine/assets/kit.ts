import { loadGlb, release } from '../rendering/asset'
import type { Resources } from '../scene/resources'
export const models = [
  'Island',
  'Tree',
  'Rock',
  'Crystal',
  'Star',
  'Portal',
  'Bridge',
  'Cloud',
  'Proxy',
  'Prop',
] as const
export type Model = (typeof models)[number]
export const manifest = {
  spark: {
    url: '/__spark/kit-v1.glb',
    version: 1,
    models,
    format: 'GLB',
    license: 'Original Luminova',
  },
}
type Pack = Awaited<ReturnType<typeof loadGlb>>
type Entry = { controller: AbortController; pending: Promise<Pack>; refs: number; pack?: Pack }
export class KitCache {
  private entries = new Map<keyof typeof manifest, Entry>()
  constructor(private loader = loadGlb) {}
  preload(scope: Resources, signal: AbortSignal, key: keyof typeof manifest = 'spark') {
    signal.throwIfAborted()
    let entry = this.entries.get(key)
    if (!entry) {
      const controller = new AbortController()
      const pending = this.loader(manifest[key].url, controller.signal)
      const item: Entry = { controller, pending, refs: 0 }
      item.pending = pending.then((pack) => {
        if (!item.refs || models.some((name) => !pack.gltf.scene.getObjectByName(name))) {
          release(pack.gltf)
          throw new Error('Paket tidak lengkap')
        }
        item.pack = pack
        return pack
      })
      this.entries.set(key, item)
      entry = item
    }
    const ref = entry
    ref.refs++
    let done = false
    const drop = () => {
      if (done) return
      done = true
      signal.removeEventListener('abort', drop)
      if (--ref.refs === 0) {
        this.entries.delete(key)
        ref.controller.abort()
        if (ref.pack) release(ref.pack.gltf)
      }
    }
    signal.addEventListener('abort', drop, { once: true })
    scope.finally(drop)
    return ref.pending
      .then((pack) => {
        signal.throwIfAborted()
        return {
          bytes: pack.bytes,
          loadMs: pack.loadMs,
          clip: pack.clip,
          clone: (name: Model) =>
            scope.borrow(pack.gltf.scene.getObjectByName(name)!.clone(true)),
        }
      })
      .catch((error) => {
        drop()
        throw error
      })
  }
}
export type Kit = Awaited<ReturnType<KitCache['preload']>>
