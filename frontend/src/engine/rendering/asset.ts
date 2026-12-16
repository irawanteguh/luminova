import { Mesh, type Material, type BufferGeometry, Texture } from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'

export function release(gltf: GLTF) {
  const geometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  const textures = new Set<Texture>()
  gltf.scene.traverse((node) => {
    if (!(node instanceof Mesh)) return
    geometries.add(node.geometry)
    for (const mat of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(mat)
      for (const prop of Object.values(mat)) if (prop instanceof Texture) textures.add(prop)
    }
  })
  for (const resource of [...textures, ...materials, ...geometries]) resource.dispose()
  gltf.scene.removeFromParent()
  return { geometries: geometries.size, materials: materials.size, textures: textures.size }
}

export async function loadGlb(path: string, signal: AbortSignal) {
  const start = performance.now()
  const response = await fetch(path, { signal, cache: 'no-store' })
  if (!response.ok) throw new Error('Aset belum dibuat')
  const bytes = await response.arrayBuffer()
  signal.throwIfAborted()
  const gltf = await new GLTFLoader().parseAsync(bytes, '')
  const clip = gltf.animations[0]
  if (signal.aborted || !clip || clip.duration <= 0 || !clip.tracks.length) {
    release(gltf)
    throw new Error('Clip tidak tersedia')
  }
  return { gltf, clip, bytes: bytes.byteLength, loadMs: Math.round(performance.now() - start) }
}
