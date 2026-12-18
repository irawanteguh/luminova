import { lens } from '../camera/Director'
import type { Clip } from './config'
export const portraits = {
  'Seluruh tubuh': [0, 1.18, 4.4, 0, 1.04, 0],
  Wajah: [0, 1.63, 2.19, 0, 1.65, 0],
  Rambut: [0, 1.79, 2.48, 0, 1.74, 0],
  Mata: [0, 1.61, 1.54, 0, 1.59, 0],
  'Badan atas': [0, 1.16, 2.79, 0, 1.09, 0],
  'Badan bawah': [0, 0.69, 1.74, 0, 0.51, 0],
  Sepatu: [0, 0.49, 1.35, 0, 0.19, 0.05],
  Punggung: [0.12, 1.22, -2.67, 0, 0.99, 0],
  Busana: [0.42, 1.25, 3.98, 0, 1.07, 0],
  Potret: [0.58, 1.62, 2.85, 0, 1.44, 0],
  Berdua: [0, 1.41, 5.25, 0, 1.13, 0],
  Pulau: [1.3, 2.55, 8.82, 0.38, 0.96, 0.66],
} as const
export type View = keyof typeof portraits
export const scenes4 = [
  [0, 'Cahaya baru', 'Idle', 'Seluruh tubuh', 'Netral'],
  [1.4, 'Halo, Lumi!', 'Wave', 'Potret', 'Senang'],
  [4, 'Senyum pertama', 'Idle', 'Wajah', 'Senyum lebar'],
  [5.9, 'Jambul angin', 'Thinking', 'Rambut', 'Penasaran'],
  [7.3, 'Siap bertualang', 'Outfit', 'Busana', 'Bangga'],
  [10.3, 'Langkah kecil', 'Walk', 'Seluruh tubuh', 'Fokus'],
  [12.6, 'Melompat', 'Jump', 'Seluruh tubuh', 'Antusias'],
  [14.3, 'Bintang untukmu', 'Cheer', 'Seluruh tubuh', 'Merayakan'],
  [16.7, 'Kembali ke studio', 'Idle', 'Seluruh tubuh', 'Senang'],
] as const satisfies ReadonlyArray<readonly [number, string, Clip, View, string]>
export const duration = 18
export function beatAt(t: number) {
  for (let i = scenes4.length - 1; i > 0; i--) {
    const beat = scenes4[i]!
    if (t >= beat[0]) return beat
  }
  return scenes4[0]
}
export function frameFor(view: View, zoom: number) {
  return { ...lens('Studio'), frame: portraits[view], zoom }
}
export function walkDistance(t: number) {
  const p = Math.max(0, Math.min(1, t))
  return p * p * (3 - 2 * p)
}
