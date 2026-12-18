import { Vector3, type Camera } from 'three'
import type { Action } from '../interaction/picking'
import { seeded } from '../scene/registry'
import type { Triple } from '../environment/forms'
export type Mix = { music: number; effects: number; voice: number }
export class Spatial {
  private ctx?: AudioContext
  private buses?: Record<keyof Mix | 'master' | 'wind' | 'water', GainNode>
  private direction = new Vector3()
  private up = new Vector3()
  get state() {
    return this.ctx?.state ?? 'off'
  }
  private position(context: AudioContext, x: number, y: number, z: number) {
    const p = context.createPanner()
    p.panningModel = 'equalpower'
    p.distanceModel = 'inverse'
    p.refDistance = 4
    p.positionX.value = x
    p.positionY.value = y
    p.positionZ.value = z
    return p
  }
  async unlock() {
    if (!navigator.userActivation?.isActive) throw new Error('Perlu interaksi')
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext())
      const master = c.createGain()
      master.gain.value = 0
      master.connect(c.destination)
      const bus = (parent: GainNode) => {
        const gain = c.createGain()
        gain.connect(parent)
        return gain
      }
      const music = bus(master),
        effects = bus(master),
        voice = bus(master),
        wind = bus(music),
        water = bus(music)
      this.buses = { master, music, effects, voice, wind, water }
      const buffer = c.createBuffer(1, c.sampleRate * 3, c.sampleRate),
        data = buffer.getChannelData(0),
        rand = seeded(271)
      for (let i = 0; i < data.length; i++) data[i] = rand() * 2 - 1
      const noise = (gain: GainNode, hz: number, at: Triple) => {
        const src = c.createBufferSource(),
          filter = c.createBiquadFilter()
        src.buffer = buffer
        src.loop = true
        filter.frequency.value = hz
        src
          .connect(filter)
          .connect(this.position(c, ...at))
          .connect(gain)
        src.start()
      }
      noise(wind, 380, [4, 2, -1])
      noise(water, 2800, [-1.2, -0.5, 3.6])
    }
    await this.ctx.resume()
  }
  mix(volume: number, mix: Mix, island: boolean) {
    if (!this.ctx || !this.buses) return
    const settings = {
      ...mix,
      master: volume,
      water: island ? 0.074 : 0,
      wind: island ? 0.09 : 0,
    }
    for (const key of Object.keys(settings) as (keyof typeof settings)[]) {
      const param = this.buses[key].gain
      param.cancelScheduledValues(this.ctx.currentTime)
      param.setTargetAtTime(settings[key], this.ctx.currentTime, key === 'master' ? 0.024 : 0.17)
    }
  }
  listen(camera: Camera) {
    if (!this.ctx) return
    const listener = this.ctx.listener,
      pos = camera.position,
      f = camera.getWorldDirection(this.direction)
    const u = this.up.set(0, 1, 0).applyQuaternion(camera.quaternion)
    listener.positionX.value = pos.x
    listener.positionY.value = pos.y
    listener.positionZ.value = pos.z
    listener.forwardX.value = f.x
    listener.forwardY.value = f.y
    listener.forwardZ.value = f.z
    listener.upX.value = u.x
    listener.upY.value = u.y
    listener.upZ.value = u.z
  }
  cue(action: Action, at: Triple) {
    const c = this.ctx,
      b = this.buses
    if (!c || !b || c.state !== 'running') return
    const notes =
      action === 'portal'
        ? [329.63, 493.88, 659.25]
        : action === 'star'
          ? [659.25, 987.77, 1318.5]
          : [523.25, 783.99]
    const p = this.position(c, ...at)
    p.connect(b.effects)
    notes.forEach((hz, i) => {
      const src = c.createOscillator(),
        envelope = c.createGain(),
        time = c.currentTime + i * 0.09
      src.frequency.value = hz
      envelope.gain.setValueAtTime(0.0001, time)
      envelope.gain.exponentialRampToValueAtTime(0.14, time + 0.024)
      envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.64)
      src.connect(envelope).connect(p)
      src.start(time)
      src.stop(time + 0.65)
      src.onended = () => {
        src.disconnect()
        envelope.disconnect()
        if (i === notes.length - 1) p.disconnect()
      }
    })
  }
  dispose() {
    this.buses?.master.disconnect()
    if (this.ctx) void this.ctx.close().catch(() => undefined)
    this.ctx = undefined
    this.buses = undefined
  }
}
