import { gsap } from 'gsap'
import { seconds, type Timing } from '@/design/system'
import { rewardSequence } from './reward'
import { pageEffects, type PageEffect } from './experience'
export const demos = [
  ['press', 'Tombol pegas', 'press'],
  ['card', 'Pilihan kartu', 'card'],
  ['nav', 'Navigasi melayang', 'selection'],
  ['blur', 'Blur latar', 'veil'],
  ['modal', 'Masuk dan keluar dialog', 'enter'],
  ['stagger', 'Masuk bertahap', 'card'],
  ['page', 'Transisi halaman', 'scene'],
  ['shared', 'Perpindahan elemen', 'scene'],
  ['loading', 'Indikator muat', 'reward'],
  ['progress', 'Progres', 'portal'],
  ['star', 'Bintang', 'unlock'],
  ['coin', 'Koin', 'correct'],
  ['achievement', 'Pencapaian', 'reward'],
  ['burst', 'Ledakan hadiah', 'victory'],
  ['portal', 'Portal dunia', 'portal'],
  ['correct', 'Jawaban tepat', 'correct'],
  ['retry', 'Dukungan', 'retry'],
  ['ambient', 'Ornamen melayang', 'ambient'],
] as const satisfies ReadonlyArray<readonly [string, string, Timing]>
export type Demo = (typeof demos)[number]
export function choreograph(
  root: HTMLElement,
  demo: Demo,
  strength: number,
  low: boolean,
  effect: PageEffect,
  reduce: boolean,
) {
  const [key, , timing] = demo
  const duration = seconds(timing)
  const tl = gsap.timeline({
    paused: true,
    repeat: -1,
    repeatDelay: seconds('scene'),
    defaults: { duration, ease: 'power2.out' },
  })
  const focus = root.querySelector('[data-subject]')!
  const parts = root.querySelectorAll('[data-part]')
  const amplitude = strength / 100
  if (reduce)
    return tl
      .fromTo(focus, { opacity: 0.82 }, { opacity: 1, duration: seconds('immediate') })
      .to(focus, { opacity: 1, duration: seconds('victory') })
  switch (key) {
    case 'press':
      tl.to(focus, { scaleX: 1 + 0.08 * amplitude, scaleY: 1 - 0.17 * amplitude, y: 4 }).to(
        focus,
        { scaleX: 1, scaleY: 1, y: 0, ease: 'elastic.out(1,.48)', duration: seconds('correct') },
      )
      break
    case 'card':
      tl.to(focus, {
        y: -14 * amplitude,
        rotation: low ? 0 : -4 * amplitude,
        scale: 1 + 0.06 * amplitude,
      })
        .fromTo(parts, { scale: 0 }, { scale: 1, ease: 'back.out(1.6)' }, '<')
        .to(focus, { y: 0, rotation: 0, scale: 1 })
      break
    case 'nav':
    case 'stagger':
      tl.fromTo(
        parts,
        { opacity: 0.08, y: 26 * amplitude },
        { opacity: 1, y: 0, stagger: seconds('stagger'), ease: 'back.out(1.4)' },
      )
      break
    case 'blur':
    case 'modal': {
      const veil = root.querySelector('[data-curtain]')!
      tl.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: seconds('veil') }, 0)
        .fromTo(
          focus,
          { scale: 0.94, y: 22 * amplitude, opacity: 0 },
          { scale: 1, y: 0, opacity: 1, ease: 'back.out(1.25)', duration: seconds('enter') },
          0,
        )
        .to(
          focus,
          { opacity: 0, y: 12 * amplitude, duration: seconds('panel') },
          seconds('reward'),
        )
        .to(veil, { opacity: 0, duration: seconds('panel') }, '<')
      break
    }
    case 'page':
      if (effect === 'glass') tl.fromTo(parts, { opacity: 1 }, { opacity: 0 }, 0)
      if (effect === 'shared')
        tl.fromTo(focus, { xPercent: -37 }, { xPercent: 37, yoyo: true, repeat: 1 })
      else
        tl.fromTo(
          focus,
          { ...pageEffects[effect], opacity: 0.15 },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: seconds(effect === 'world' || effect === 'portal' ? 'portal' : 'scene'),
          },
          0,
        )
      break
    case 'shared':
      tl.fromTo(
        focus,
        { xPercent: -85, scale: 0.7, borderRadius: '50%' },
        {
          xPercent: 85,
          scale: 1,
          borderRadius: '23%',
          repeat: 1,
          yoyo: true,
          repeatDelay: seconds('panel'),
        },
      )
      break
    case 'loading':
      tl.to(focus, { rotation: 360, ease: 'none' })
      break
    case 'progress':
      tl.fromTo(parts, { scaleX: 0.03 }, { scaleX: 0.75, transformOrigin: 'left center' })
      break
    case 'coin':
      tl.fromTo(
        focus,
        { y: 0, rotateY: 0 },
        { y: -36 * amplitude, rotateY: 180, repeat: 1, yoyo: true, ease: 'power1.out' },
      )
      break
    case 'star':
    case 'achievement':
    case 'burst':
      rewardSequence(tl, root, strength, key === 'burst')
      break
    case 'portal':
      tl.fromTo(
        focus,
        { scale: 0.76, opacity: 0.65 },
        { scale: 1 + 0.14 * amplitude, opacity: 1, yoyo: true, repeat: 1, ease: 'sine.inOut' },
      )
      tl.fromTo(parts, { rotation: 0 }, { rotation: 135 * amplitude, duration: duration * 2 }, 0)
      break
    case 'correct':
      tl.fromTo(focus, { scale: 0.88 }, { scale: 1, ease: 'back.out(2)' }).fromTo(
        parts,
        { opacity: 0, y: 5 },
        { opacity: 1, y: -5 * amplitude },
        0,
      )
      break
    case 'retry':
      tl.fromTo(focus, { opacity: 0.65, y: 5 * amplitude }, { opacity: 1, y: 0 })
      break
    case 'ambient':
      tl.fromTo(
        focus,
        { y: 10 * amplitude, rotation: -4 * amplitude },
        {
          y: -12 * amplitude,
          rotation: 4 * amplitude,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
        },
      )
      break
  }
  if (!low && strength > 0 && ['ambient', 'shared', 'coin'].includes(key)) {
    const trail = root.querySelectorAll('[data-trail]')
    if (trail.length)
      tl.fromTo(
        trail,
        { opacity: 0, x: -22, y: 4 },
        {
          opacity: 0.9,
          x: 15,
          y: -13 * amplitude,
          stagger: seconds('stagger'),
          duration: seconds('card'),
          yoyo: true,
          repeat: 1,
        },
        0,
      )
  }
  return tl
}
