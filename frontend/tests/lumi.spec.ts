import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { button, sizes } from './studio-helpers'
import { openLumi, canvas, assign, setting, turn, settle, choose, click } from './lumi-helpers'
test.beforeEach(({ page }) => page.setDefaultTimeout(9500))
test('Lumi · editor, warna, rotasi, rekonstruksi, ketahanan pergantian', async ({ page: p }) => {
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await openLumi(p)
  await assign(p, 'Dua kuncir')
  await click(p, 'Tembaga')
  await expect(button(p, 'Tembaga')).toHaveAttribute('aria-pressed', 'true')
  await turn(p, 2)
  await expect(p.locator('figcaption')).toContainText('90°')
  await click(p, 'Konfigurasi JSON')
  const raw = await p.locator('textarea').inputValue()
  expect(JSON.parse(raw)).toMatchObject({ hair: 4, hairColor: 3 })
  await p.locator('textarea').fill('{}')
  await click(p, 'Terapkan')
  await expect(p.getByRole('alert')).toBeVisible()
  await p.locator('textarea').fill(raw)
  await click(p, 'Terapkan')
  await click(p, 'Acak')
  await click(p, 'Urungkan')
  await expect(canvas(p)).toHaveAttribute('data-lumi', /hair-4/)
  await p.locator('.lm-items').evaluate((root) => {
    const buttons = root.querySelectorAll('button')
    for (let i = 0; i < 20; i++) buttons[i % 6]!.click()
  })
  await expect(canvas(p)).toHaveAttribute('data-lumi', /hair-1/)
  await click(p, 'Aksesori')
  await assign(p, 'Ransel bintang')
  await click(p, 'Busana')
  await expect(button(p, 'Pemandu senja')).toBeDisabled()
  await assign(p, 'Pelukis pelangi')
  await click(p, 'Sepatu')
  await assign(p, 'Bot rimba')
  await expect(canvas(p)).toHaveAttribute('data-lumi', /outfit-2,shoes-1,trim-3,trim-1/)
  await click(p, 'Reset karakter')
  await expect(canvas(p)).toHaveAttribute('data-lumi', 'base-0,hair-0,outfit-0,shoes-0,trim-3')
  expect(errors).toEqual([])
})
test('Lumi · kualitas, dua aktor dan pelepasan', async ({ page: p }) => {
  await openLumi(p)
  for (const level of ['Rendah', 'Sedang', 'Tinggi']) {
    await setting(p, 'Kualitas grafis', level)
    await expect(canvas(p)).toHaveAttribute('data-metrics', new RegExp(level))
  }
  await click(p, 'Pengaturan')
  await p.getByRole('switch', { name: 'Dua karakter' }).click()
  await click(p, 'Tutup')
  await expect(canvas(p)).toHaveAttribute('data-present', 'duo')
  await expect(canvas(p)).toHaveCount(1)
  const node = await canvas(p).elementHandle()
  await p.evaluate(() => {
    history.pushState({}, '', '/dev/design-system')
    dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(p.locator('.lm')).toHaveCount(0)
  await expect.poll(() => node!.getAttribute('data-released')).toBe('0')
})
test('Lumi · kendali animasi, wajah, audio dan penghentian', async ({ page: p }) => {
  await openLumi(p, 'character-animation')
  await choose(p, 'Klip animasi', 'Jump')
  for (const name of ['Jump', 'Land', 'Idle'])
    await expect(canvas(p)).toHaveAttribute('data-clip', name)
  await click(p, 'Jeda')
  await expect(button(p, 'Lanjutkan')).toBeVisible()
  await click(p, 'Lanjutkan')
  await click(p, 'Wajah')
  await choose(p, 'Ekspresi', 'Terkejut')
  await choose(p, 'Arah pandang', 'Kiri')
  await expect
    .poll(async () => JSON.parse((await canvas(p).getAttribute('data-morphs')) ?? '{}').LookLeft)
    .toBeGreaterThan(0.5)
  await click(p, 'Aktifkan suara')
  await click(p, 'Coba nada dan gerak bibir')
  await click(p, 'Matikan suara')
  await click(p, 'Rig')
  await p.getByRole('switch', { name: 'Lihat kerangka' }).click()
  await expect(p.getByText('Smile', { exact: true })).toBeVisible()
})
test('Lumi · galeri, pulau, koleksi, portal dan gerakan', async ({ page: p }) => {
  await openLumi(p, 'asset-gallery')
  await expect(p.locator('.lm-spec')).toContainText('hair-0')
  for (const [category, count] of [
    ['Wajah', 6],
    ['Tubuh', 4],
    ['Mata', 4],
    ['Alis', 4],
    ['Klip', 13],
  ] as const) {
    await click(p, category)
    const thumbs = p.locator('.lm-items img')
    await expect(thumbs).toHaveCount(count)
    await thumbs.last().scrollIntoViewIfNeeded()
    await expect
      .poll(() =>
        thumbs.evaluateAll((images) =>
          images.every((img) => (img as HTMLImageElement).naturalWidth === 192),
        ),
      )
      .toBe(true)
  }
  await click(p, 'Wave')
  await expect(p.locator('.lm-spec')).toContainText('motion.glb · Wave')
  await choose(p, 'Klip animasi', 'Walk')
  await expect(p.locator('.lm-spec')).toContainText('1.1667 detik')
  await click(p, 'The First Spark')
  await expect(canvas(p)).toHaveAttribute('data-present', 'island')
  expect(Number(await canvas(p).getAttribute('data-ground'))).toBeGreaterThan(0.1)
  await click(p, 'Bintang')
  await expect(canvas(p)).toHaveAttribute('data-stars', '1')
  await expect(canvas(p)).toHaveAttribute('data-clip', 'Cheer')
  await click(p, 'Kristal')
  await expect(canvas(p)).toHaveAttribute('data-clip', 'Thinking')
  await click(p, 'Portal')
  await expect(canvas(p)).toHaveAttribute('data-clip', 'Jump')
  for (const clip of ['Walk', 'Run', 'Turn']) {
    await choose(p, 'Klip animasi', clip)
    await expect(canvas(p)).toHaveAttribute('data-clip', clip)
  }
  await click(p, 'Ke studio')
  await expect(canvas(p)).toHaveAttribute('data-present', 'studio')
})
test('Lumi · pemutaran, jeda, ulang, lewati dan mode minimal', async ({ page: p }) => {
  await openLumi(p, 'character-cinematic')
  await click(p, 'Mulai sinematik')
  const progress = p.getByRole('progressbar')
  await expect
    .poll(async () => Number(await progress.getAttribute('value')))
    .toBeGreaterThan(0.25)
  await click(p, 'Jeda')
  await settle(p)
  const value = await progress.getAttribute('value')
  await p.waitForTimeout(350)
  await expect(progress).toHaveAttribute('value', value!)
  await click(p, 'Putar ulang')
  await expect(progress).toBeVisible()
  await click(p, 'Lewati')
  await turn(p, 1)
  await expect(p.locator('figcaption')).toContainText('45°')
  await setting(p, 'Mode gerak', 'Minimal')
  await click(p, 'Putar ulang')
  await expect(progress).toHaveCount(0)
})
test('Lumi · aset rusak, coba lagi dan mode tanpa WebGL', async ({ page: p }) => {
  await p.route('**/__lumi/hair-0-*.glb', (route) =>
    route.fulfill({ status: 200, body: 'rusak' }),
  )
  await p.goto('/dev/character-studio')
  await expect(p.getByRole('alert')).toContainText('gagal')
  await p.unrouteAll()
  await click(p, 'Coba lagi')
  await expect(canvas(p)).toHaveAttribute('data-present', 'studio')
  await p.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await p.reload()
  await expect(p.getByRole('alert')).toContainText('WebGL 2')
  await expect(p.getByAltText('Model dasar Lumi')).toBeVisible()
})
test('Lumi · tujuh ukuran, sentuhan, akses keyboard dan kontras', async ({ page: p }) => {
  test.setTimeout(90000)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await openLumi(p)
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await settle(p)
    const layout = await p.evaluate(() => {
      const bounds = document.querySelector('canvas')!.getBoundingClientRect()
      const dock = document.querySelector('.lm-dock')!.getBoundingClientRect()
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        width: bounds.width,
        height: bounds.height,
        dock: dock.bottom <= window.innerHeight,
      }
    })
    expect(layout.overflow).toBeFalsy()
    expect(layout.dock).toBeTruthy()
    expect(Math.min(layout.width, layout.height)).toBeGreaterThan(200)
    await click(p, 'Putar kanan')
    await click(p, 'Reset kamera')
  }
  await p.setViewportSize({ width: 390, height: 844 })
  const gesture = await p.context().newCDPSession(p)
  const bounds = (await canvas(p).boundingBox())!
  const x = bounds.x + bounds.width / 2,
    y = bounds.y + bounds.height / 2
  for (const [type, touchPoints] of [
    ['touchStart', [{ x, y }]],
    ['touchMove', [{ x: x + 69, y }]],
    ['touchEnd', []],
  ] as const)
    await gesture.send('Input.dispatchTouchEvent', { type, touchPoints: [...touchPoints] })
  await expect(p.locator('figcaption')).not.toContainText('· 0°')
  await button(p, 'Rambut').focus()
  await p.keyboard.press('Tab')
  await p.keyboard.press('Enter')
  await expect(button(p, 'Wajah')).toHaveAttribute('aria-pressed', 'true')
  for (const route of [
    'character-studio',
    'character-animation',
    'asset-gallery',
    'character-cinematic',
  ]) {
    await openLumi(p, route)
    expect((await canvas(p).boundingBox())!.width).toBeGreaterThan(300)
    const result = await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  }
})
