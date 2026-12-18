import { MathUtils } from 'three'
import type { Particle } from '../particles/emitter'
export const effects = [
  'Portal',
  'Buka portal',
  'Tutup portal',
  'Muncul',
  'Larut',
  'Sorot',
  'Garis seleksi',
  'Denyut',
  'Ledakan hadiah',
  'Bintang',
  'Koin',
  'Pencapaian',
  'Buka dunia',
  'Pendar',
  'Transisi',
] as const
export type Effect = (typeof effects)[number]
export function effectAt(name: Effect, age: number) {
  const u = MathUtils.smoothstep(age, 0, 1.6),
    pulse = Math.sin(u * Math.PI)
  const closing = name === 'Tutup portal' || name === 'Larut'
  const opening = name === 'Buka portal' || name === 'Buka dunia' || name === 'Muncul'
  const particle: Particle =
    name === 'Koin'
      ? 'Koin'
      : name === 'Bintang'
        ? 'Bintang'
        : name === 'Pencapaian'
          ? 'Konfeti'
          : name === 'Transisi'
            ? 'Kilau'
            : name === 'Ledakan hadiah'
              ? 'Hadiah'
              : 'Portal'
  return {
    particle,
    scale: closing ? 1 - u : opening ? u : 1,
    ring:
      name === 'Garis seleksi'
        ? 1
        : name === 'Sorot'
          ? 0.84
          : name === 'Pendar'
            ? 0.55 + 0.16 * Math.sin(age * 2)
            : pulse,
    radius: name === 'Denyut' ? 1 + u * 0.92 : 1 + (name === 'Pendar' ? 0.11 : 0.02),
    dissolve: name === 'Larut',
    reward: ['Ledakan hadiah', 'Bintang', 'Koin', 'Pencapaian', 'Buka dunia'].includes(name),
  }
}
