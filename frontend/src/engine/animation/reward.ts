import type { gsap } from 'gsap'
import { seconds } from '@/design/system'
export function rewardSequence(
  tl: ReturnType<typeof gsap.timeline>,
  root: HTMLElement,
  strength: number,
  long: boolean,
) {
  const target = root.querySelector('[data-prize]')
  const particles = root.querySelectorAll('[data-ray]')
  const duration = seconds(long ? 'victory' : 'reward')
  if (!target) return tl
  tl.fromTo(
    target,
    { scale: 0.84, y: 8 },
    { scaleX: 1.08, scaleY: 0.86, duration: duration * 0.12, ease: 'power1.in' },
  ).to(target, {
    scaleX: 1,
    scaleY: 1,
    y: 0,
    rotation: 0,
    duration: duration * 0.75,
    ease: 'elastic.out(1,0.52)',
  })
  particles.forEach((ray, i) => {
    const angle = (Math.PI * 2 * i) / particles.length
    const radius = 30 + strength * 0.52
    tl.fromTo(
      ray,
      { scale: 0.1, x: 0, y: 0, opacity: 1 },
      {
        scale: 1,
        x: radius * Math.cos(angle),
        y: radius * Math.sin(angle),
        duration: duration * 0.39,
        ease: 'power2.out',
      },
      duration * 0.14,
    ).to(ray, { scale: 0, opacity: 0, duration: duration * 0.34 }, duration * 0.53)
  })
  return tl
}
