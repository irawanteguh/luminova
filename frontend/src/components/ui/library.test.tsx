import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { gsap } from 'gsap'
import { motionTransition, resolveQuality, countParticles } from '@/engine/animation/experience'
import { demos, choreograph } from '@/engine/animation/choreography'
import { seconds, worlds, materials } from '@/design/system'
import * as UI from './index'
afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('style')
})
it('varian aksi, loading, kunci dan klik tunggal', () => {
  const onClick = vi.fn()
  render(
    <>
      <UI.PrimaryButton onClick={onClick}>A</UI.PrimaryButton>
      <UI.SecondaryButton disabled onClick={onClick}>
        B
      </UI.SecondaryButton>
      <UI.PrimaryButton loading onClick={onClick}>
        C
      </UI.PrimaryButton>
      <UI.StageNode locked stage={3} onClick={onClick} />
    </>,
  )
  const buttons = screen.getAllByRole('button') as HTMLButtonElement[]
  buttons.forEach((b) => fireEvent.click(b))
  expect(onClick).toHaveBeenCalledTimes(1)
  expect(buttons.map((b) => b.disabled)).toEqual([false, true, true, true])
  expect(buttons[2]?.getAttribute('aria-busy')).toBe('true')
  expect(buttons[1]?.dataset.kind).toBe('secondary')
})
it('label form, hubungan galat, sakelar dan PIN', () => {
  render(
    <>
      <UI.TextInput label="Judul" error="Isi judul" />
      <UI.Switch label="Suara" />
      <UI.PINInput label="PIN" />
    </>,
  )
  const input = screen.getByLabelText('Judul')
  expect(input.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id)
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(screen.getByLabelText('PIN').getAttribute('type')).toBe('password')
  expect(screen.getByRole('switch', { name: 'Suara' })).toBeTruthy()
})
it('panah, Home, End, fokus dan pilihan', () => {
  const change = vi.fn()
  render(<UI.Tabs label="Pilih" options={['A', 'B', 'C']} value="A" onChange={change} />)
  const a = screen.getByText('A')
  for (const [key, title] of [
    ['ArrowRight', 'B'],
    ['End', 'C'],
    ['Home', 'A'],
  ] as const) {
    fireEvent.keyDown(a, { key })
    expect(change).toHaveBeenLastCalledWith(title)
    expect(document.activeElement).toBe(screen.getByText(title))
  }
})
it('sembilan bahan dan enam aksen menggunakan token', () => {
  const { container } = render(
    <>
      {materials.map((m) => (
        <UI.GlassPanel key={m} material={m} />
      ))}
      {worlds.map((w) => (
        <UI.WorldButton key={w[0]} world={w} />
      ))}
    </>,
  )
  expect(container.querySelectorAll('[data-material]')).toHaveLength(9)
  expect(screen.getAllByRole('button').map((b) => b.style.getPropertyValue('--world'))).toEqual(
    ['coral', 'sky', 'mint', 'sun', 'magic', 'peach'].map((v) => 'var(--color-' + v + ')'),
  )
})
it('mode dan kualitas menekan efek dekoratif', () => {
  const style = document.documentElement.style
  style.setProperty('--particles-high', '10')
  style.setProperty('--enter', '360ms')
  style.setProperty('--immediate', '100ms')
  expect(seconds('enter')).toBe(0.36)
  expect(motionTransition('enter', 'Minimal').duration).toBe(0)
  expect(motionTransition('enter', 'Dikurangi').duration).toBe(0.1)
  expect(resolveQuality('Otomatis', 2)).toBe('Rendah')
  expect(resolveQuality('Otomatis', 8)).toBe('Tinggi')
  expect(countParticles('Tinggi', 50, 'Penuh')).toBe(5)
  expect(countParticles('Tinggi', 100, 'Dikurangi')).toBe(0)
})
it('GSAP melepas target dan style pada pembatalan', () => {
  const { container } = render(<div data-subject>Contoh</div>)
  const subject = container.firstElementChild!
  document.documentElement.style.setProperty('--ambient', '3200ms')
  const scope = gsap.context(() => {
    choreograph(container, demos[17], 80, false, 'scale', false).progress(0.4)
  }, container)
  expect(gsap.getTweensOf(subject).length).toBeGreaterThan(0)
  scope.revert()
  expect(gsap.getTweensOf(subject)).toHaveLength(0)
  expect((subject as HTMLElement).style.transform).toBe('')
})
it('hadiah dan dorongan tetap bermakna tanpa gerak', () => {
  const hint = vi.fn()
  render(
    <>
      <UI.RewardReveal kind="costume" />
      <UI.AnswerFeedback correct={false} hint={hint} />
      <UI.StarRating value={2} />
    </>,
  )
  expect(screen.getByText('Kostum')).toBeTruthy()
  expect(screen.getByRole('img', { name: '2 dari 3 bintang' })).toBeTruthy()
  fireEvent.click(screen.getByText('Petunjuk'))
  expect(hint).toHaveBeenCalledOnce()
})
it('HUD menyembunyikan detail sampai diminta', () => {
  const pause = vi.fn()
  render(
    <UI.TopHUD
      world="A"
      stage="1"
      onBack={vi.fn()}
      onHelp={vi.fn()}
      onPause={pause}
      stats="12 koin"
    />,
  )
  expect(screen.queryByText('12 koin')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Statistik' }))
  expect(screen.getByText('12 koin')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Jeda' }))
  expect(pause).toHaveBeenCalledOnce()
})
it('statistik kosong tidak berubah menjadi nol', () => {
  render(
    <>
      <UI.StatisticCard label="A" value={null} />
      <UI.StatisticCard label="B" value={0} />
      <UI.ParentalGate />
    </>,
  )
  expect(screen.getByText('Belum ada data')).toBeTruthy()
  expect(screen.getByText('0')).toBeTruthy()
  expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true)
})
