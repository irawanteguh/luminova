import { test, expect, type Page } from '@playwright/test'
import { brand, pageTitle } from '../src/app/brand'

test('identitas HTML, manifest PWA dan header berasal dari konfigurasi bersama', async ({
  page,
}) => {
  await ready(page)
  await expect(page).toHaveTitle(pageTitle('Diagnostik sistem'))
  await expect(page.locator('.brand')).toContainText(brand.shortName)
  await expect(page.locator('.brand small')).toHaveText(brand.tagline)
  await expect(page.locator('meta[name="application-name"]')).toHaveAttribute(
    'content',
    brand.fullName,
  )
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    brand.description,
  )
  const url = await page.locator('link[rel="manifest"]').getAttribute('href')
  const response = await page.request.get(url!)
  expect(response.headers()['content-type']).toContain('application/manifest+json')
  const manifest = await response.json()
  const theme = await page.evaluate(
    (name) =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--color-' + name)
        .trim()
        .toUpperCase(),
    brand.themeColor,
  )
  expect(manifest).toMatchObject({
    id: brand.id,
    name: brand.fullName,
    short_name: brand.shortName,
    theme_color: theme,
    icons: [{ src: brand.assets.icon }],
  })
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', theme)
  expect((await page.request.get(brand.assets.icon)).ok()).toBe(true)
})
async function ready(page: Page) {
  await page.goto('/diagnostics')
  await expect(page).toHaveURL(/\/diagnostics$/)
  await expect(page.getByRole('heading', { name: 'Diagnostik sistem' })).toBeVisible()
  await expect(page.locator('[data-renderer]')).toHaveAttribute('data-renderer', 'ready')
  await expect(page.getByText('Terhubung', { exact: false })).toHaveCount(2)
}

test('halaman, API nyata, token CSS dan animasi GLB', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await ready(page)
  const canvas = page.locator('canvas')
  await expect(canvas).toHaveAttribute('data-clip', 'Melayang')
  const height = await canvas.getAttribute('data-translation')
  await expect.poll(() => canvas.getAttribute('data-translation')).not.toBe(height)
  await expect(page.getByText('Melayang · 4 dtk')).toBeVisible()
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--color-magic')
        .trim()
        .toLowerCase(),
    ),
  ).toBe('#7464e8')
  await page.getByRole('button', { name: 'Mint Green' }).click()
  await expect(page.getByText('#54C9A5')).toBeVisible()
  await page.getByRole('button', { name: 'Tinggi' }).click()
  await expect(page.getByRole('button', { name: 'Tinggi' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('button', { name: 'Jeda animasi' }).click()
  await expect(page.getByText('Dijeda')).toBeVisible()
  const paused = await canvas.getAttribute('data-clip-time')
  await page.waitForTimeout(250)
  expect(await canvas.getAttribute('data-clip-time')).toEqual(paused)
  await page.getByRole('button', { name: 'Putar animasi' }).click()
  await expect.poll(() => canvas.getAttribute('data-clip-time')).not.toEqual(paused)
  await expect(page.getByText('Menunggu interaksi')).toBeVisible()
  await page.getByRole('button', { name: 'Uji suara' }).click()
  await expect(page.getByText('Audio aktif')).toBeVisible()
  await page.getByRole('button', { name: 'Bisukan suara' }).click()
  await expect(page.getByText('Dibisukan')).toBeVisible()
  await page.getByRole('button', { name: 'Periksa ulang' }).click()
  await expect(page.getByText('Terhubung', { exact: false })).toHaveCount(2)
  expect(errors).toEqual([])
})

test('preferensi sistem, sakelar manual, routing dan layout responsif', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ready(page)
  await expect(page.getByRole('switch')).toBeChecked()
  await expect(page.getByRole('switch')).toBeDisabled()
  await expect(page.getByText('Gerak dikurangi')).toBeVisible()
  await expect(page.locator('.board')).toHaveCSS('animation-name', 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('canvas')).toHaveAttribute('data-clip', 'Melayang')
  await page.getByRole('switch').click()
  await expect(page.getByText('Gerak dikurangi')).toBeVisible()
  for (const [width, height] of [
    [768, 1024],
    [390, 844],
    [320, 720],
  ] as const) {
    await page.setViewportSize({ width, height })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    await expect(page.getByRole('button', { name: 'Muat ulang aset' })).toBeVisible()
  }
  await page.goto('/parents')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('#welcome')).toBeVisible()
  await page.goto('/unknown')
  await expect(page.getByText('Halaman tidak ditemukan')).toBeVisible()
})

test('kehilangan dan pemulihan WebGL2', async ({ page }) => {
  await ready(page)
  const canvas = page.locator('canvas')
  await expect(canvas).toHaveAttribute('data-clip', 'Melayang')
  const extension = await canvas.evaluateHandle((c) =>
    (c as HTMLCanvasElement).getContext('webgl2')?.getExtension('WEBGL_lose_context'),
  )
  await extension.evaluate((ext) => ext?.loseContext())
  await expect(page.locator('[data-renderer]')).toHaveAttribute('data-renderer', 'lost')
  await extension.evaluate((ext) => ext?.restoreContext())
  await expect(page.locator('[data-renderer]')).toHaveAttribute('data-renderer', 'ready')
  const time = await canvas.getAttribute('data-clip-time')
  await expect.poll(() => canvas.getAttribute('data-clip-time')).not.toEqual(time)
  await extension.dispose()
})

test('lepas dan muat ulang tanpa menyisakan canvas', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await ready(page)
  for (let i = 0; i < 10; i++) {
    await expect(page.locator('canvas')).toHaveAttribute('data-clip', 'Melayang')
    await page.getByRole('button', { name: 'Lepas', exact: true }).click()
    await expect(page.locator('canvas')).toHaveCount(0)
    const released = await page.locator('[data-released]').getAttribute('data-released')
    expect(JSON.parse(released ?? '{}').geometries).toBeGreaterThan(0)
    await page.getByRole('button', { name: 'Muat', exact: true }).click()
    await expect(page.locator('canvas')).toHaveCount(1)
  }
  await expect(page.locator('canvas')).toHaveAttribute('data-clip', 'Melayang')
  await page.waitForTimeout(750)
  expect(errors).toEqual([])
})
