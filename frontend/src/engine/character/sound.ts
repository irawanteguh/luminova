import { syllables } from './face'
export class VoiceDemo {
  private ctx?: AudioContext
  private osc?: OscillatorNode
  private gain?: GainNode
  async say(volume: number) {
    this.stop()
    const ctx = (this.ctx ??= new AudioContext())
    await ctx.resume()
    const osc = (this.osc = ctx.createOscillator()),
      gain = (this.gain = ctx.createGain())
    osc.type = 'triangle'
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 1.3
    const t = ctx.currentTime
    syllables.forEach((s, i) => {
      const at = t + i * 0.21
      const vowel = s !== 'M/B/P' && s !== 'Tutup'
      filter.frequency.setTargetAtTime(s === 'U' ? 420 : s === 'I' ? 1260 : 850, at, 0.03)
      osc.frequency.setTargetAtTime(226 + 31 * Math.sin(i * 1.36), at, 0.036)
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.linearRampToValueAtTime(volume * (vowel ? 0.15 : 0.026), at + 0.044)
      gain.gain.linearRampToValueAtTime(0.0001, at + 0.208)
    })
    osc.connect(filter).connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.21 * syllables.length)
    osc.onended = () => {
      osc.disconnect()
      filter.disconnect()
      gain.disconnect()
      if (this.osc === osc) this.osc = undefined
    }
  }
  stop() {
    this.osc?.stop()
    this.osc = undefined
    this.gain?.disconnect()
  }
  dispose() {
    this.stop()
    if (this.ctx) void this.ctx.close().catch(() => undefined)
    this.ctx = undefined
  }
}
