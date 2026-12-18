import { describe, expect, it, vi } from 'vitest'
import {
  chapter,
  sections,
  outfits,
  entrance,
  languages,
  opening,
  introLength,
  shouldOpen,
  angleStep,
  readChoice,
  saveChoice,
  resolveStage,
} from './story'
import { initialQuality } from '@/engine/rendering/profiles'
import { copy, destinations, fields, worldNames } from './copy'
describe('Petualangan publik', () => {
  it('menjaga rute, letak navigasi dan tiga pilihan Lumi', () => {
    expect(entrance).toBe('/masuk')
    expect(sections.map(chapter)).toEqual([0, 1, 2, 3, 3, 4, 4])
    expect(destinations.map(chapter)).toEqual([0, 1, 2, 3, 4])
    expect(new Set(outfits.map((o) => o.hair)).size).toBe(3)
    expect(angleStep(315, 45)).toBe(0)
    expect(angleStep(0, -45)).toBe(315)
  })
  it('memulai profil otomatis secara konservatif untuk sentuhan', () => {
    expect(initialQuality('Tinggi', false, 2)).toBe('Tinggi')
    expect(initialQuality('Tinggi', true, 3)).toBe('Rendah')
    expect(initialQuality('Tinggi', true, 1)).toBe('Sedang')
    expect(initialQuality('Rendah', true, 1)).toBe('Rendah')
  })
  it.each(languages)('menyediakan setiap teks, kategori dan pilihan dalam %s', (lang) => {
    const t = copy[lang]
    expect(t.nav).toHaveLength(destinations.length)
    expect(t.ideas).toHaveLength(worldNames.length)
    expect(t.categories).toHaveLength(6)
    expect(t.labels).toHaveLength(fields.length)
    expect(t.looks).toHaveLength(outfits.length)
    expect(t.options).toHaveLength(fields.length)
    expect(t.steps).toHaveLength(t.stepText.length)
    expect(t.answers).toHaveLength(t.questions.length)
    expect(
      Object.values(t)
        .flat(2)
        .every((v) => v.trim().length > 0),
    ).toBe(true)
  })
  it('melewati pembuka bila gerak terbatas, kunjungan ulang atau tautan bagian', () => {
    expect(shouldOpen(false, false, '#welcome')).toBe(true)
    expect(shouldOpen(true, false, '')).toBe(false)
    expect(shouldOpen(false, true, '')).toBe(false)
    expect(shouldOpen(false, false, '#lumi')).toBe(false)
    expect(opening(-1)).toBe(0)
    expect(opening(introLength * 0.4)).toBeCloseTo(0.5)
    expect(opening(introLength)).toBe(1)
  })
  it('menunggu gambar pertama dan mengabaikan hasil terlambat sesudah gagal', () => {
    expect(resolveStage('loading', 'draw')).toBe('live')
    expect(resolveStage('loading', 'error')).toBe('fallback')
    expect(resolveStage('live', 'lost')).toBe('fallback')
    expect(resolveStage('fallback', 'draw')).toBe('fallback')
    expect(resolveStage('fallback', 'retry')).toBe('loading')
  })
  it('memisahkan sesi, memvalidasi pilihan dan menerima penyimpanan terblokir', () => {
    saveChoice('landing-test', 'en', true)
    saveChoice('landing-test', 'unknown')
    expect(readChoice('landing-test', languages, 'id', true)).toBe('en')
    expect(readChoice('landing-test', languages, 'id')).toBe('id')
    sessionStorage.removeItem('luminova:landing-test')
    localStorage.removeItem('luminova:landing-test')
    const denied = () => {
      throw new Error('Diblokir')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(denied)
    try {
      expect(() => saveChoice('language', 'en')).not.toThrow()
      expect(readChoice('language', languages, 'id')).toBe('id')
    } finally {
      vi.restoreAllMocks()
    }
  })
})
