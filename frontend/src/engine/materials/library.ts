import { MeshStandardMaterial } from 'three'
const sample = (color: string, roughness: number, metalness = 0, emission = 0, opacity = 1) => ({
  color,
  roughness,
  metalness,
  emission,
  opacity,
})
export const surfaces = {
  Rumput: sample('#91d85b', 0.85),
  Batu: sample('#a799ba', 0.9),
  Tanah: sample('#a96950', 1),
  Kayu: sample('#ce7545', 0.76),
  Daun: sample('#36c99c', 0.55),
  Air: sample('#43ccff', 0.18, 0.22, 0.2, 0.86),
  Awan: sample('#fffaff', 0.96, 0, 0.12),
  'Plastik lembut': sample('#ff8585', 0.31),
  Kain: sample('#8190ed', 0.95),
  Kulit: sample('#da9365', 0.61, 0, 0.05),
  Rambut: sample('#603957', 0.43, 0.14),
  Logam: sample('#aecedd', 0.3, 0.68),
  Emas: sample('#ffbe2d', 0.26, 0.43, 0.22),
  Kristal: sample('#49e6fc', 0.17, 0.16, 0.28, 0.86),
  Permata: sample('#bb5df2', 0.21, 0.29, 0.16),
  Sihir: sample('#f99fec', 0.31, 0, 0.7),
  Portal: sample('#7856ff', 0.32, 0.2, 0.48),
  Kaca: sample('#95caff', 0.13, 0.13, 0.12, 0.49),
  Kartun: sample('#ff985c', 0.92, 0, 0.24),
}
export type Surface = keyof typeof surfaces
export function surface(name: Surface, color = surfaces[name].color) {
  const { roughness, metalness, emission, opacity } = surfaces[name]
  return new MeshStandardMaterial({
    name,
    color,
    roughness,
    metalness,
    emissive: color,
    emissiveIntensity: emission,
    opacity,
    transparent: opacity < 1,
    depthWrite: opacity === 1,
    flatShading: name === 'Permata',
  })
}
