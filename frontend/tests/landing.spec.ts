import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { button } from './studio-helpers'
const live = (p: Page) => expect(p.locator('.la')).toHaveAttribute('data-stage', 'live')
const stage = (p: Page) => p.locator('canvas')
const modal = (p: Page) => p.getByRole('dialog')
const jump = (p: Page, name: string) =>
  p
    .locator('#' + name)
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
}
test.beforeEach(({ page }) => page.setDefaultTimeout(10000))
test('Beranda · sentuhan, mode otomatis, tab tersembunyi dan kegagalan audio', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  })
  try {
    const p = await context.newPage()
    await p.addInitScript(() => {
      Object.defineProperty(window, 'AudioContext', { value: undefined })
    })
    await p.goto('/')
    await live(p)
    await expect(p.locator('.la')).toHaveAttribute('data-mode', 'Rendah')
    await button(p, 'Sapa Lumi').tap()
    await expect(stage(p)).toHaveAttribute('data-clip', 'Wave')
    await button(p, 'Suara').tap()
    await expect(p.getByRole('alert')).toContainText('tidak tersedia')
    await expect(button(p, 'Suara')).toHaveAttribute('aria-pressed', 'false')
    await p.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await expect(p.locator('.la')).toHaveAttribute('data-still', 'true')
    await p.evaluate(() => {
      Reflect.deleteProperty(document, 'hidden')
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await expect(p.locator('.la')).toHaveAttribute('data-still', 'false')
  } finally {
    await context.close()
  }
})
test('Beranda · CTA dan keyboard saat rig masih menunggu, kembali tanpa autentikasi', async ({
  page: p,
}) => {
  let release!: () => void
  const gate = new Promise<void>((r) => (release = r))
  const requests: string[] = []
  p.on('request', (req) => {
    if (req.url().includes('/api/') || new URL(req.url()).hostname !== '127.0.0.1')
      requests.push(req.url())
  })
  await p.route('**/adventure/rig/cast.json', async (route) => {
    await gate
    await route.continue()
  })
  try {
    await p.goto('/')
    await expect(p.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(p.locator('.la')).toHaveAttribute('data-stage', 'loading')
    await p.keyboard.press('Tab')
    await expect(p.getByText('Lewati navigasi')).toBeFocused()
    await p.keyboard.press('Enter')
    await expect(p.locator('#welcome')).toBeFocused()
    await button(p, 'Lewati intro').click()
    await p.locator('#welcome').getByRole('button', { name: 'Mulai Petualangan' }).click()
    await expect(p).toHaveURL(/\/masuk$/)
    await expect(modal(p).getByLabel('Alamat email')).toBeVisible()
    expect(requests.map((url) => new URL(url).pathname)).toEqual(['/api/v1/session'])
    requests.length = 0
    await expect(modal(p).locator('input')).toHaveCount(2)
    await p.goBack()
    await expect(modal(p)).toHaveCount(0)
  } finally {
    release()
  }
  await live(p)
  await expect(p.locator('.la')).toHaveAttribute('data-intro', 'false')
  await p.reload()
  await live(p)
  await expect(button(p, 'Lewati intro')).toHaveCount(0)
  expect(requests).toEqual([])
})
test('Beranda · gestur Lumi, sambutan, suara dan kontrol gerak serta grafis', async ({
  page: p,
}) => {
  await p.goto('/')
  await live(p)
  await expect(stage(p)).toHaveAttribute('data-clip', 'Wave')
  await expect(p.locator('.la')).toHaveAttribute('data-intro', 'false')
  await expect(stage(p)).toHaveAttribute('data-clip', 'Idle')
  await button(p, 'Sapa Lumi').click()
  await expect(stage(p)).toHaveAttribute('data-clip', 'Wave')
  const sound = button(p, 'Suara')
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await button(p, 'Pengaturan').click()
  await modal(p).getByRole('combobox').selectOption({ label: 'Rendah' })
  await modal(p).getByText('Jeda animasi', { exact: true }).click()
  await p.keyboard.press('Escape')
  await expect(modal(p)).toHaveCount(0)
  await expect(p.locator('.la')).toHaveAttribute('data-still', 'true')
  await expect(p.locator('.la')).toHaveAttribute('data-mode', 'Rendah')
  await expect(stage(p)).toHaveAttribute('data-place', 'island')
  await button(p, 'Pengaturan').click()
  await modal(p).getByText('Jeda animasi', { exact: true }).click()
  await modal(p).getByText('Kurangi gerakan', { exact: true }).click()
  await button(p, 'Tutup').click()
  await p.reload()
  await live(p)
  await expect(p.locator('.la')).toHaveAttribute('data-still', 'true')
  await expect(p.locator('.la')).toHaveAttribute('data-mode', 'Rendah')
})
test('Beranda · gulir asli, enam dunia, gaya cepat, tahapan, keluarga dan gerbang', async ({
  page: p,
}) => {
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('/')
  await live(p)
  await p.getByRole('link', { name: 'Jelajahi Dunia' }).click()
  await expect(p).toHaveURL(/#worlds$/)
  await expect(p.locator('header [aria-current]')).toHaveText('Dunia Belajar')
  const worlds = p.locator('.la-map button')
  await expect(worlds).toHaveCount(6)
  for (const world of await worlds.all()) {
    await world.click()
    await expect(p.locator('.la-focus h3')).toHaveText((await world.innerText()).trim())
  }
  await jump(p, 'lumi')
  await expect(stage(p)).toHaveAttribute('data-place', 'portrait')
  await button(p, 'Putar').click()
  await button(p, 'Penasaran').click()
  await expect(stage(p)).toHaveAttribute('data-clip', 'Thinking')
  await p.locator('.la-preset').evaluateAll(async (els) => {
    for (let i = 0; i < 12; i++) {
      ;(els[i % 3] as HTMLElement).click()
      await new Promise(requestAnimationFrame)
    }
  })
  await expect(stage(p)).toHaveAttribute('data-costume', '4-2-4')
  await button(p, 'Keriting').click()
  await expect(stage(p)).toHaveAttribute('data-costume', '2-2-4')
  await button(p, 'Warna mata').click()
  await button(p, 'Laguna').click()
  await expect(button(p, 'Laguna')).toHaveAttribute('aria-pressed', 'true')
  await jump(p, 'journey')
  const milestone = p.locator('.la-steps li').nth(3).getByRole('button')
  await milestone.locator('img').evaluate((img) => (img as HTMLImageElement).decode())
  const before = await milestone.screenshot()
  await milestone.hover()
  expect((await milestone.screenshot()).equals(before)).toBe(true)
  await milestone.click()
  await expect(milestone).toHaveAttribute('aria-pressed', 'true')
  await expect(p.locator('.la-milestone')).toContainText('pola baru')
  await button(p, 'Coba perayaan').click()
  await expect(p.locator('#stars')).toContainText('penemuan baru')
  await p.locator('summary').nth(1).click()
  await expect(p.locator('details[open]')).toContainText('belum tersedia')
  await jump(p, 'adventure')
  await expect(stage(p)).toHaveCount(1)
  await expect(stage(p)).toHaveAttribute('data-place', 'gate')
  await p.locator('#adventure button').click()
  await expect(modal(p)).toBeVisible()
  await p.keyboard.press('Escape')
  await expect(modal(p)).toHaveCount(0)
  expect(errors).toEqual([])
})
test('Beranda · GLB rusak, ulangi, kehilangan konteks dan pembebasan sumber daya', async ({
  page: p,
}) => {
  await p.route('**/adventure/rig/welcome.glb', (route) => route.fulfill({ body: 'rusak' }))
  await p.goto('/')
  await expect(p.locator('.la')).toHaveAttribute('data-stage', 'fallback')
  await p.unrouteAll()
  await button(p, 'Coba 3D lagi').click()
  await live(p)
  const old = (await stage(p).elementHandle())!
  await old.evaluate((c) =>
    (c as HTMLCanvasElement)
      .getContext('webgl2')!
      .getExtension('WEBGL_lose_context')!
      .loseContext(),
  )
  await expect(p.locator('.la')).toHaveAttribute('data-stage', 'fallback')
  await expect(stage(p)).toHaveCount(0)
  await expect.poll(() => old.getAttribute('data-released')).toBe('0')
  const report = JSON.parse((await old.getAttribute('data-disposed'))!)
  expect(report.geometry).toBeGreaterThan(0)
  expect(report.tasks).toBeGreaterThan(0)
  await button(p, 'Coba 3D lagi').click()
  await live(p)
})
test('Beranda · tanpa WebGL dan dengan gerak terbatas, menu sentuh, bahasa dan fokus', async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto('/')
  await expect(button(p, 'Coba 3D lagi')).toBeVisible()
  await expect(stage(p)).toHaveCount(0)
  await expect(p.locator('#welcome .la-poster')).toBeVisible()
  await button(p, 'Menu').click()
  await expect(modal(p)).toBeVisible()
  await audit(p)
  await modal(p).getByRole('button', { name: 'Masuk' }).click()
  await expect(modal(p).getByRole('button', { name: 'Masuk dengan Google' })).toBeDisabled()
  await p.keyboard.press('Escape')
  await expect(modal(p)).toHaveCount(0)
  await expect(button(p, 'Menu')).toBeFocused()
  expect(await p.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden')
  await p.locator('header .la-lang').click()
  await expect(p.locator('html')).toHaveAttribute('lang', 'en')
  await expect(p).toHaveTitle(/A Magical Learning Adventure/)
  await button(p, 'Menu').click()
  await modal(p).getByRole('link', { name: 'Learning Worlds' }).click()
  await expect(p.locator('#worlds')).toBeInViewport()
  await button(p, 'Logic Land').click()
  await expect(p.locator('.la-focus h3')).toHaveText('Logic Land')
  await button(p, 'Bloom').click()
  await expect(p.locator('#lumi .la-poster')).toHaveAttribute('src', /portrait-2/)
  await p.reload()
  await expect(p.locator('html')).toHaveAttribute('lang', 'en')
  await audit(p)
})
test('Beranda · sembilan viewport, gerak terbatas, bahasa, tautan bagian dan aksesibilitas', async ({
  page: p,
}) => {
  test.setTimeout(85000)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.goto('/')
  await live(p)
  await expect(button(p, 'Lewati intro')).toHaveCount(0)
  await audit(p)
  for (const [width, height] of [
    [2560, 1440],
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [844, 390],
    [320, 640],
  ] as const) {
    await p.setViewportSize({ width, height })
    for (let i = 0; i < 2; i++) {
      await expect(p.locator('#welcome .la-actions button')).toBeInViewport({ ratio: 0.85 })
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(1)
      const box = await p.locator('header').boundingBox()
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1)
      await p.locator('header .la-lang').click()
    }
  }
  await p.goto('/#lumi')
  await expect(stage(p)).toHaveAttribute('data-place', 'portrait')
  await p.goto('/masuk')
  await expect(modal(p)).toBeVisible()
  await p.keyboard.press('Escape')
  await expect(p).toHaveURL(/\/$/)
})
