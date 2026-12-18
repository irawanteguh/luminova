import type { Glyph } from '@/components/ui/Icon'
import type { Quality } from '../rendering/config'
export type SceneKind = 'island' | 'gallery' | 'proxy' | 'physics' | 'exhibit' | 'assets'
type Entry = {
  title: string
  icon: Glyph
  kind: SceneKind
  camera: string
  light: string
  hint: string
  ceiling?: Quality
}
const scene = (
  title: string,
  icon: Glyph,
  kind: SceneKind,
  hint: string,
  camera = 'Panorama',
  light = 'Magical Morning',
): Entry => ({ title, icon, kind, camera, light, hint })
export const scenes = {
  environment: scene(
    'Lingkungan',
    'forest',
    'island',
    'Ketuk kristal, bintang, atau gerbang di pulau.',
  ),
  rendering: scene(
    'Rendering',
    'monitor',
    'island',
    'Bandingkan proyeksi, ketajaman, bayangan dan warna.',
  ),
  camera: scene('Kamera', 'eye', 'island', 'Geser untuk mengitari pulau. Cubit untuk mendekat.'),
  lighting: scene(
    'Pencahayaan',
    'sun',
    'island',
    'Atur arah cahaya dan suasana langit.',
    'Panorama',
    'Golden Hour',
  ),
  material: scene(
    'Material',
    'palette',
    'gallery',
    'Pilih permukaan dan periksa pantulan di bawah cahaya studio.',
    'Studio',
    'Character Studio',
  ),
  shader: scene(
    'Shader',
    'spark',
    'exhibit',
    'Bandingkan permukaan hidup dan material dasar.',
    'Studio',
  ),
  animation: scene(
    'Animasi',
    'avatar',
    'proxy',
    'Pilih gerak dan padukan dengan klip lain.',
    'Studio',
    'Character Studio',
  ),
  physics: scene(
    'Fisika',
    'blocks',
    'physics',
    'Jatuhkan bola, susun balok, dan sentuh pemicu.',
    'Ruang fisika',
    'Sunny Adventure',
  ),
  particle: scene(
    'Partikel',
    'wand',
    'exhibit',
    'Pilih emiter untuk melihat arah dan siklus hidup partikel.',
    'Studio',
    'Dreamy Twilight',
  ),
  effects: scene(
    'Efek visual',
    'gem',
    'island',
    'Mainkan urutan efek dari awal.',
    'Gerbang',
    'Dreamy Twilight',
  ),
  interaction: scene(
    'Interaksi',
    'pointer',
    'island',
    'Geser kristal atau gunakan kontrol di bawah panggung.',
  ),
  assets: scene(
    'Aset',
    'layers',
    'assets',
    'Periksa geometri dari Blender dan metadata GLB.',
    'Studio',
    'Character Studio',
  ),
  audio: scene(
    'Audio spasial',
    'music',
    'island',
    'Aktifkan suara lalu dekati air terjun atau gerbang.',
  ),
  quality: scene('Kualitas grafis', 'sliders', 'island', 'Sesuaikan detail dan beban gambar.'),
  performance: scene(
    'Performa',
    'progress',
    'island',
    'Lihat pengukuran renderer pada perangkat ini.',
  ),
  cinematic: scene(
    'Sinematik',
    'play',
    'island',
    'Ikuti cahaya menuju gerbang. Kamu bisa melewati film kapan saja.',
  ),
}
export type Lab = keyof typeof scenes
export const labs = Object.keys(scenes) as Lab[]
export const isLab = (name: string): name is Lab => Object.hasOwn(scenes, name)
export const cutLength = 12
export function chapter(time: number) {
  return time < 1
    ? 'Cahaya pertama'
    : time < 4
      ? 'Pulau di atas awan'
      : time < 6
        ? 'Kristal bersinar'
        : time < 9
          ? 'Gerbang terbuka'
          : time < cutLength
            ? 'Bintang bermunculan'
            : 'Jelajahi pulau'
}
export function seeded(seed: number) {
  let n = seed >>> 0
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0
    return n / 4294967296
  }
}
export class SceneManager<T extends { dispose: () => void }> {
  private revision = 0
  private controller?: AbortController
  active?: T
  async activate(load: (signal: AbortSignal) => Promise<T>) {
    this.deactivate()
    const revision = this.revision
    const abort = new AbortController()
    this.controller = abort
    try {
      const next = await load(abort.signal)
      if (revision !== this.revision) {
        next.dispose()
        return
      }
      this.active = next
      return next
    } catch (error) {
      if (!abort.signal.aborted) throw error
    }
  }
  deactivate() {
    this.revision++
    this.controller?.abort()
    this.controller = undefined
    this.active?.dispose()
    this.active = undefined
  }
}
