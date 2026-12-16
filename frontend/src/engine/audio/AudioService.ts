import { Howl, Howler } from 'howler'

type Channel = 'music' | 'effects' | 'voice'
const clamp = (value: number) => (Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0)

// Chime dua nada dibuat lokal sebagai WAV mono PCM. Tidak perlu aset eksternal.
function chime() {
  const hz = 22050
  const n = Math.floor(hz * 0.48)
  const bytes = new Uint8Array(44 + 2 * n)
  const data = new DataView(bytes.buffer)
  const put = (offset: number, s: string) => bytes.set(new TextEncoder().encode(s), offset)
  put(0, 'RIFF')
  data.setUint32(4, 36 + 2 * n, true)
  put(8, 'WAVEfmt ')
  data.setUint32(16, 16, true)
  data.setUint16(20, 1, true)
  data.setUint16(22, 1, true)
  data.setUint32(24, hz, true)
  data.setUint32(28, hz * 2, true)
  data.setUint16(32, 2, true)
  data.setUint16(34, 16, true)
  put(36, 'data')
  data.setUint32(40, 2 * n, true)
  function note(t: number, f: number) {
    return t < 0 ? 0 : Math.sin(t * f * Math.PI * 2) * Math.min(1, 100 * t) * Math.exp(-10 * t)
  }
  for (let i = 0; i < n; i++) {
    const t = i / hz
    data.setInt16(44 + 2 * i, 10000 * (note(t, 523.25) + note(t - 0.13, 783.99)), true)
  }
  return 'data:audio/wav;base64,' + btoa(String.fromCharCode(...bytes))
}
export class AudioService {
  private volumes = { master: 0.6, music: 0.4, effects: 0.8, voice: 1 }
  private muted = false
  private sounds = new Map<Howl, Channel>()
  private sample?: Howl
  get initialized() {
    return this.sample !== undefined
  }
  setVolume(channel: Channel | 'master', value: number) {
    this.volumes[channel] = clamp(value)
    for (const [sound, bus] of this.sounds) sound.volume(this.volumes.master * this.volumes[bus])
  }
  mute(value: boolean) {
    this.muted = value
    for (const sound of this.sounds.keys()) sound.mute(value)
  }
  createSound(source: string, channel: Channel) {
    const sound = new Howl({
      src: [source],
      volume: this.volumes.master * this.volumes[channel],
      mute: this.muted,
    })
    this.sounds.set(sound, channel)
    return sound
  }
  async testFromGesture(cue?: string) {
    if (this.muted || document.hidden || !navigator.userActivation?.isActive)
      throw new Error('Interaksi diperlukan')
    const sound = (this.sample ??= this.createSound(chime(), 'effects'))
    if (Howler.ctx?.state === 'suspended') await Howler.ctx.resume()
    if (this.sample !== sound || document.hidden) return
    sound.stop()
    // Nada uji studio, tanpa narasi atau rekaman suara.
    const rates: Record<string, number> = {
      press: 0.86,
      select: 1.06,
      navigate: 0.94,
      modal: 0.92,
      correct: 1.15,
      encourage: 0.89,
      reward: 1.2,
      achievement: 1.26,
      world: 1.1,
    }
    sound.rate(cue ? (rates[cue] ?? 1) : 1)
    await new Promise<void>((done, fail) => {
      const clean = () => {
        sound.off('play', success)
        sound.off('playerror', error)
        sound.off('loaderror', error)
        clearTimeout(timer)
      }
      const success = () => {
        clean()
        done()
      }
      const error = () => {
        clean()
        fail(new Error('Suara tidak tersedia'))
      }
      const timer = setTimeout(error, 3000)
      sound.once('play', success)
      sound.once('playerror', error)
      sound.once('loaderror', error)
      sound.play()
    })
  }
  stop() {
    for (const sound of this.sounds.keys()) sound.stop()
  }
  dispose() {
    for (const sound of this.sounds.keys()) sound.unload()
    this.sounds.clear()
    this.sample = undefined
  }
}
