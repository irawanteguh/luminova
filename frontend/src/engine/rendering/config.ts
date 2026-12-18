export const quality = { Rendah: 1, Sedang: 1.5, Tinggi: 2 }
export type Quality = keyof typeof quality
export const camera = {
  position: [0, 1.25, 5.4] as [number, number, number],
  fov: 38,
  near: 0.1,
  far: 45,
}
export const renderer = { alpha: true, antialias: true, powerPreference: 'default' as const }
export const light = { ambient: 1.55, key: 2.35, rim: 2 }
export function supportsWebGL2(failIfMajorPerformanceCaveat = false) {
  try {
    const ctx = document
      .createElement('canvas')
      .getContext('webgl2', { failIfMajorPerformanceCaveat })
    ctx?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(ctx)
  } catch {
    return false
  }
}
