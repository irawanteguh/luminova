import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { categories, previews, button, ready, fit } from './studio-helpers'
async function scan(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(
    results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    page.url(),
  ).toEqual([])
}
test.describe('Studio statis', () => {
  test.use({ reducedMotion: 'reduce' })
  test('26 bagian pada tujuh viewport, ukuran target dan axe', async ({ page }) => {
    test.setTimeout(120000)
    await ready(page)
    const ids = new Set<string>()
    for (const category of categories) {
      await button(page, category).click()
      for (const id of await page
        .locator('[data-section]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('data-section')!)))
        ids.add(id)
      await fit(page)
      await scan(page)
    }
    expect(ids.size).toBe(26)
    expect(ids.has('character-icons')).toBe(true)
    await button(page, 'Pengaturan studio').click()
    await fit(page)
    await scan(page)
  })
  test('lab dan sepuluh komposisi responsif, berlabel internal dan diuji axe', async ({
    page,
  }) => {
    test.setTimeout(150000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    for (const slug of ['motion', 'compositions', ...previews.map((s) => 'compositions/' + s)]) {
      await ready(page, slug)
      await expect(page.locator('main .studio-label').first()).toContainText('Pratinjau internal')
      await fit(page)
      await scan(page)
    }
    expect(errors).toEqual([])
  })
  test('pilihan keyboard, formulir, dropdown dan latar glass', async ({ page }) => {
    await ready(page)
    const first = button(page, 'Fondasi')
    await first.focus()
    await page.keyboard.press('ArrowRight')
    await expect(button(page, 'Komponen')).toBeFocused()
    await expect(page.locator('#character-icons .studio-icons > div')).toHaveCount(13)
    await page.getByLabel('Cari ikon').fill('spark')
    await expect(page.locator('.studio-icons > div')).toHaveCount(1)
    await button(page, 'Navigasi').click()
    const menu = button(page, 'Tujuan · Rumah')
    await menu.click()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
    await page.setViewportSize({ width: 900, height: 700 })
    await button(page, 'Info gerak').focus()
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toBeVisible()
    expect(await tooltip.evaluate((el) => el.getBoundingClientRect().right <= innerWidth)).toBe(
      true,
    )
    await page.keyboard.press('Escape')
    await expect(tooltip).toBeHidden()
    await expect(menu).toHaveAttribute('aria-expanded', 'false')
    await first.click()
    for (const bg of ['Terang', 'Gelap', 'Ilustrasi']) {
      await button(page, bg).click()
      await scan(page)
    }
  })
  test('petunjuk positif, statistik dan area orang tua terpisah', async ({ page }) => {
    await ready(page, 'compositions/gameplay')
    await button(page, 'Statistik').click()
    await expect(page.getByText('12 koin')).toBeVisible()
    await button(page, 'Koin').click()
    await expect(page.getByText(/Hampir benar/)).toBeVisible()
    await button(page, 'Petunjuk').click()
    await expect(page.getByText(/lima ujung/)).toBeVisible()
    await button(page, 'Bintang').click()
    await expect(page.getByText(/Hebat!/)).toBeVisible()
    await button(page, 'Jeda').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await button(page, 'Lanjut bermain').click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await ready(page, 'compositions/parents')
    await page.getByLabel('Profil contoh').selectOption('Awan')
    await expect(page.getByText('5 menit')).toBeVisible()
    await button(page, 'Minta pendampingan').click()
    await expect(page.getByText(/Verifikasi belum/)).toBeVisible()
  })
  test('placeholder 3D dapat diputar dan DOM tetap ada tanpa WebGL', async ({ page }) => {
    await ready(page, 'compositions/character')
    await button(page, 'Putar kanan').click()
    await expect(page.locator('figcaption')).toContainText('45°')
    await page.addInitScript(() => {
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null })
    })
    await page.reload()
    await expect(page.locator('figcaption')).toContainText('Mode sederhana')
    await button(page, 'Putar kiri').click()
    await expect(page.locator('figcaption')).toContainText('315°')
  })
})
test('sentuhan, suara, layar penuh dan kembali pada 390 px', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    await ready(page, 'compositions/adventure')
    await page.locator('.lv-hud').getByRole('button', { name: 'Aktifkan suara' }).tap()
    await button(page, 'Statistik').tap()
    await expect(
      page.locator('.lv-hud').getByRole('button', { name: 'Matikan suara' }),
    ).toBeVisible()
    await button(page, 'Matikan suara').tap()
    await button(page, 'Layar penuh').tap()
    await expect(button(page, 'Keluar layar penuh')).toBeVisible()
    await button(page, 'Keluar layar penuh').tap()
    await button(page, 'Kembali ke dunia').tap()
    await expect(page.locator('main h1')).toHaveText('Pilih dunia')
  } finally {
    await context.close()
  }
})
test('overlay global, blur, fokus, Esc, scroll dan kualitas rendah', async ({ page }) => {
  await ready(page)
  const trigger = button(page, 'Pengaturan studio')
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect
    .poll(() => dialog.evaluate((el) => getComputedStyle(el, '::backdrop').backdropFilter))
    .toBe('blur(12px)')
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden')
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('slider', { name: /Intensitas/ })).toBeFocused()
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
  }
  await page.getByLabel('Kualitas grafis').selectOption('Rendah')
  await expect
    .poll(() => dialog.evaluate((el) => getComputedStyle(el, '::backdrop').backdropFilter))
    .toMatch(/none|blur\(0px\)/)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
})
test('18 gerakan nyata, jeda, kecepatan, efek, pengurangan dan pelepasan', async ({ page }) => {
  test.setTimeout(75000)
  await ready(page, 'motion')
  const lab = page.locator('.lab-stage')
  const list = page.getByLabel('Demo gerak')
  await expect(list.locator('option')).toHaveCount(18)
  const pose = () =>
    lab.evaluate((el) =>
      Array.from(
        el.querySelectorAll<HTMLElement>('[data-subject],[data-part],[data-prize],[data-ray]'),
      )
        .map((n) => n.style.cssText)
        .join('|'),
    )
  for (let i = 0; i < 18; i++) {
    await list.selectOption({ index: i })
    const from = await pose()
    await expect.poll(pose, { timeout: 3500, intervals: [50, 90, 150] }).not.toBe(from)
  }
  await button(page, 'Jeda').click()
  await expect(lab).toHaveAttribute('data-playing', 'false')
  const frozen = await pose()
  await page.waitForTimeout(240)
  expect(await pose()).toBe(frozen)
  await page.getByRole('slider', { name: /Kecepatan/ }).press('End')
  await expect(lab).toHaveAttribute('data-speed', '2')
  await button(page, 'Putar').click()
  await expect.poll(pose).not.toBe(frozen)
  await button(page, 'Ulangi').click()
  await list.selectOption('Ledakan hadiah')
  await page.getByLabel('Kualitas grafis').selectOption('Tinggi')
  await page.getByRole('slider', { name: /Intensitas/ }).press('End')
  await expect(lab.locator('[data-ray]')).toHaveCount(10)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(lab.locator('[data-ray]')).toHaveCount(0)
  await page.getByLabel('Mode gerak').selectOption('Minimal')
  await expect(button(page, 'Putar')).toBeDisabled()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.getByLabel('Mode gerak').selectOption('Penuh')
  const old = await lab.locator('[data-prize]').elementHandle()
  await page.getByRole('link', { name: 'Komposisi' }).click()
  await expect(lab).toHaveCount(0)
  const still = () => old!.evaluate((el) => el.getAttribute('style'))
  const before = await still()
  await page.waitForTimeout(300)
  expect(await still()).toBe(before)
})
test('perayaan bisa dilewati dan navigasi cepat tidak menyisakan lapisan', async ({ page }) => {
  await ready(page, 'compositions/reward')
  await button(page, 'Lewati animasi').click()
  await expect(page.getByText('Kamu berhasil!')).toBeVisible()
  for (const name of ['Lab Gerak', 'Sistem Desain', 'Komposisi'])
    await page.getByRole('link', { name, exact: true }).click()
  await expect(page.locator('main h1')).toHaveText('Komposisi')
  await expect(page.locator('.lv-page')).toBeFocused()
  await expect(page.locator('dialog')).toHaveCount(0)
})
