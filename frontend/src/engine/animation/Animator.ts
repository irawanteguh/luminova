import * as T from 'three'
export const poses = [
  'Idle',
  'Hover',
  'Selected',
  'Moving',
  'Interacting',
  'Jumping',
  'Landing',
  'Celebrating',
  'Returning',
] as const
export type Pose = (typeof poses)[number]
export function followUp(name: Pose): Pose {
  if (name === 'Jumping') return 'Landing'
  if (name === 'Returning' || name === 'Idle') return 'Idle'
  return 'Returning'
}
export class Animator {
  readonly mixer: T.AnimationMixer
  private library = new Map<string, T.AnimationAction>()
  private current?: T.AnimationAction
  private finished = ({ action }: { action: T.AnimationAction }) => {
    if (action === this.current) this.onEnd(action.getClip().name)
  }
  constructor(
    private root: T.Object3D,
    private onEnd: (name: string) => void,
  ) {
    this.mixer = new T.AnimationMixer(root)
    this.mixer.addEventListener('finished', this.finished)
  }
  register(clip: T.AnimationClip) {
    this.library.set(clip.name, this.mixer.clipAction(clip))
  }
  play(name: string, loop: boolean, fade: number) {
    const action = this.library.get(name)
    if (!action) return false
    const last = this.current
    action.reset().setEffectiveWeight(1).setEffectiveTimeScale(1)
    action.setLoop(loop ? T.LoopRepeat : T.LoopOnce, loop ? Infinity : 1)
    action.clampWhenFinished = !loop
    if (last && last !== action) {
      if (fade > 0) action.crossFadeFrom(last, fade, false)
      else last.stop()
    }
    this.current = action.play()
    return true
  }
  pose(name: string, fraction: number) {
    const action = this.library.get(name)
    if (!action) return
    this.stop()
    this.play(name, false, 0)
    action.time = action.getClip().duration * T.MathUtils.clamp(fraction, 0, 0.99)
    this.mixer.update(0)
  }
  update(dt: number) {
    this.mixer.update(dt)
  }
  stop() {
    this.mixer.stopAllAction()
    this.current = undefined
  }
  dispose() {
    this.stop()
    this.mixer.removeEventListener('finished', this.finished)
    this.mixer.uncacheRoot(this.root)
    this.library.clear()
  }
}
function clip(name: Pose, duration: number, ys: number[], turn = 0, travel = 0) {
  const times = ys.map((_, i) => (i * duration) / (ys.length - 1))
  const arch = times.map((t) => Math.sin((Math.PI * t) / duration) ** 2)
  return new T.AnimationClip(name, duration, [
    new T.NumberKeyframeTrack('.position[y]', times, ys, T.InterpolateSmooth),
    new T.NumberKeyframeTrack(
      '.rotation[z]',
      times,
      arch.map((v) => v * turn),
      T.InterpolateSmooth,
    ),
    new T.NumberKeyframeTrack(
      '.position[x]',
      times,
      arch.map((v) => v * travel),
      T.InterpolateSmooth,
    ),
  ])
}
export function proxyMotion(root: T.Group, notify: (pose: Pose) => void) {
  let current: Pose = 'Idle',
    fade = 0.18,
    pending: Pose | undefined
  const animator = new Animator(root, () => {
    pending = followUp(current)
  })
  for (const action of [
    clip('Idle', 3, [0, 0.065, 0, -0.03, 0]),
    clip('Hover', 1, [0, 0.16, 0], 0.14),
    clip('Selected', 1, [0, -0.06, 0.26, 0.04, 0], -0.26),
    clip('Moving', 1.65, [0, 0.06, 0.01, 0.07, 0], -0.15, 1.22),
    clip('Interacting', 1.35, [0, 0.1, -0.09, 0.09, 0], 0.46, -0.4),
    clip('Jumping', 0.94, [0, -0.14, 0.61, 0.96, 0.68, 0]),
    clip('Landing', 0.44, [0, -0.13, 0.04, 0]),
    clip('Celebrating', 1.82, [0, -0.1, 0.54, 0, 0.43, 0, 0.31, 0], 0.41),
    clip('Returning', 0.54, [0, 0.03, 0]),
  ])
    animator.register(action)
  function play(pose: Pose, loop = false, crossfade = fade) {
    pending = undefined
    current = pose
    fade = crossfade
    animator.play(pose, pose === 'Idle' || loop, Math.min(pose === 'Landing' ? 0.08 : 0.35, fade))
    notify(pose)
  }
  play('Idle')
  return {
    play,
    update(dt: number) {
      animator.update(dt)
      if (pending) play(pending)
    },
    dispose: () => animator.dispose(),
  }
}
