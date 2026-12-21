import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import data from '../../config/adventure.json' with { type: 'json' }

test('ten portal cycles keep one renderer, one avatar and recover map focus', async ({
  page,
}, info) => {
  await page.goto('/dev/adventure')
  const canvas = page.locator('.aw-canvas canvas')
  const color = page.getByRole('button', { name: 'Color Kingdom Portal tersedia' })
  await expect(canvas).toHaveAttribute('data-avatar', /0-0-1/)
  await expect(canvas).toHaveAttribute('data-adventure-scene', 'map')
  await expect
    .poll(async () => JSON.parse((await canvas.getAttribute('data-metrics')) ?? '{}').fps ?? 0)
    .toBeGreaterThan(0)
  const mapMetrics = JSON.parse((await canvas.getAttribute('data-metrics'))!)
  console.log('ADVENTURE_MAP', JSON.stringify(mapMetrics))
  await page.screenshot({
    path: info.outputPath('adventure-desktop.png'),
    animations: 'disabled',
    fullPage: true,
  })
  const original = await canvas.elementHandle()
  const memory: string[] = []
  // Compare the same island before and after each trip. The six models have different meshes.
  await page.getByRole('button', { name: 'Pulau sebelumnya' }).click()
  await expect(canvas).toHaveAttribute('data-destination', 'color-kingdom')
  const baseline = (await canvas.getAttribute('data-resource-count'))!
  for (let i = 0; i < 10; i++) {
    await color.click()
    await expect(page.getByRole('heading', { name: 'Color Kingdom', exact: true })).toBeFocused()
    await expect(canvas).toHaveAttribute('data-adventure-scene', 'garden')
    if (i === 0)
      await page.screenshot({
        path: info.outputPath('color-kingdom.png'),
        animations: 'disabled',
      })
    await page.getByRole('button', { name: 'Kebun Lentera · Pratinjau' }).click()
    await expect(page.getByRole('heading', { name: 'Kebun Lentera', exact: true })).toBeFocused()
    await expect(page.getByRole('button', { name: 'Main sekarang' })).toBeEnabled()
    await page.getByRole('button', { name: 'Kembali ke Color Kingdom' }).click()
    await page.getByRole('button', { name: 'Kembali ke peta' }).click()
    await expect(color).toBeFocused()
    await expect(canvas).toHaveCount(1)
    expect(await canvas.evaluate((node, initial) => node === initial, original)).toBe(true)
    await expect(canvas).toHaveAttribute('data-avatar', '0-0-1')
    await expect(canvas).toHaveAttribute('data-adventure-scene', 'map')
    await expect(canvas).toHaveAttribute('data-garden-releases', String(i + 1))
    await expect(canvas).toHaveAttribute('data-destination', 'color-kingdom')
    const memoryNow = (await canvas.getAttribute('data-resource-count'))!
    const [baseGeometry, baseTextures] = baseline.split(':').map(Number)
    const [geometry, textures] = memoryNow.split(':').map(Number)
    expect(geometry).toBeLessThanOrEqual(baseGeometry! + 3)
    expect(textures).toBeLessThanOrEqual(baseTextures! + 2)
    memory.push(memoryNow)
    expect(await page.locator('audio,video').count()).toBe(0)
  }
  console.log('ADVENTURE_CYCLES', JSON.stringify(memory))
  await original!.evaluate((node) =>
    (node as HTMLCanvasElement)
      .getContext('webgl2')!
      .getExtension('WEBGL_lose_context')!
      .loseContext(),
  )
  await expect(page.getByText('Pratinjau 3D tidak tersedia.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Coba lagi 3D' }).click()
  await expect.poll(() => original!.getAttribute('data-released')).toBe('0')
  await expect(canvas).toHaveCount(1)
  await expect(canvas).toHaveAttribute('data-avatar', '0-0-1')
})

test('mobile map stays usable with reduced motion and a missing avatar asset', async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.route('**/adventure/rig/base-0-low.glb', (route) => route.abort())
  await page.goto('/dev/adventure')
  await expect(page.getByText('Pratinjau 3D tidak tersedia.', { exact: false })).toBeVisible()
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Pulau berikutnya' }).tap()
  await page.getByRole('button', { name: 'Logic Land Portal tersedia' }).tap()
  await expect(page.getByRole('heading', { name: 'Logic Land' })).toBeFocused()
  await page.getByRole('button', { name: 'Kembali ke peta' }).tap()
  await expect(page.locator('.aw-track')).toHaveAttribute('data-center', '5')
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Pulau sebelumnya' }).tap()
  await page.getByRole('button', { name: 'Color Kingdom Portal tersedia' }).tap()
  await page.getByRole('button', { name: 'Kebun Lentera · Pratinjau' }).tap()
  await expect(page.getByRole('button', { name: 'Main sekarang' })).toBeEnabled()
  await page.getByRole('button', { name: 'Kembali ke Color Kingdom' }).tap()
  await page.getByRole('button', { name: 'Kembali ke peta' }).tap()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.screenshot({
    path: info.outputPath('adventure-fallback.png'),
    animations: 'disabled',
    fullPage: true,
  })
  await context.close()
})

test('version mismatch and withdrawn stage block preview without leaking previous profile', async ({
  page,
}) => {
  const id = 'a'.repeat(32)
  const active = {
    id,
    alias: 'Ceria',
    avatar: 0,
    settings: {
      language: 'id',
      sound: false,
      effects: false,
      reducedMotion: true,
      contrast: false,
      reminder: true,
    },
  }
  let revision = 'future'
  let withdrawn = false
  let limited = false
  await page.route('**/api/v1/session', (route) =>
    route.fulfill({
      json: {
        data: {
          mode: 'child',
          active,
          csrf: 'a'.repeat(32),
          clock: { remaining: 60, ended: false },
        },
      },
    }),
  )
  await page.route('**/api/v1/family/pulse', (route) =>
    route.fulfill({
      json: {
        data: {
          mode: 'child',
          active: limited ? null : active,
          clock: { remaining: limited ? 0 : 59, ended: limited },
        },
      },
    }),
  )
  await page.route('**/api/v1/children/*/avatar', (route) =>
    route.fulfill({ status: 503, json: {} }),
  )
  await page.route('**/api/v1/children/*/worlds', (route) =>
    route.fulfill({ json: { data: { version: data.version, worlds: data.worlds } } }),
  )
  await page.route('**/api/v1/children/*/worlds/*/stages', (route) =>
    route.fulfill({
      json: {
        data: {
          version: revision,
          stages: withdrawn
            ? [{ ...data.stages[0], status: 'unavailable', version: 'retired' }]
            : data.stages,
        },
      },
    }),
  )
  await page.goto('/petualangan')
  await expect(page.getByText('Ceria', { exact: true })).toBeVisible()
  await expect(page.getByText('Lumi menemani', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Color Kingdom Portal tersedia' }).click()
  await expect(
    page.getByRole('alert').filter({ hasText: 'Versi aktivitas berubah' }),
  ).toBeVisible()
  revision = data.version
  withdrawn = true
  await page.getByRole('button', { name: 'Muat ulang aktivitas' }).click()
  await expect(
    page.getByRole('button', { name: 'Kebun Lentera · Tidak tersedia' }),
  ).toBeDisabled()
  limited = true
  await expect(page.getByRole('alert').filter({ hasText: 'waktunya beristirahat' })).toBeVisible()
  await expect(page.getByText('Ceria', { exact: true })).toHaveCount(0)
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('mobile LOD renders one canvas and reports frame timings', async ({ browser }, info) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  await page.goto('/dev/adventure')
  const canvas = page.locator('.aw-canvas canvas')
  await expect(canvas).toHaveAttribute('data-avatar', '0-0-1')
  await expect(canvas).toHaveAttribute('data-metrics', /"level":"Rendah"/)
  await expect
    .poll(async () => JSON.parse((await canvas.getAttribute('data-metrics')) ?? '{}').fps ?? 0)
    .toBeGreaterThan(0)
  console.log('ADVENTURE_MOBILE', await canvas.getAttribute('data-metrics'))
  await page.screenshot({
    path: info.outputPath('adventure-mobile.png'),
    animations: 'disabled',
    fullPage: true,
  })
  await context.close()
})

test('renders the saved avatar for the active child and clears it on profile switch', async ({
  page,
}) => {
  const a = 'a'.repeat(32)
  const child = {
    id: a,
    alias: 'Pelangi',
    avatar: 0,
    settings: {
      language: 'en',
      sound: false,
      effects: false,
      reducedMotion: false,
      contrast: false,
      reminder: false,
    },
  }
  let active = child
  await page.route('**/api/v1/session', (route) =>
    route.fulfill({ json: { data: { mode: 'child', active, csrf: 'a'.repeat(32) } } }),
  )
  await page.route('**/api/v1/family/pulse', (route) =>
    route.fulfill({
      json: { data: { mode: 'child', active, clock: { ended: false, remaining: null } } },
    }),
  )
  await page.route('**/api/v1/children/*/worlds', (route) =>
    route.fulfill({ json: { data: { version: data.version, worlds: data.worlds } } }),
  )
  await page.route('**/api/v1/children/*/avatar', (route) => {
    expect(new URL(route.request().url()).pathname).toContain(a)
    return route.fulfill({
      json: {
        data: {
          manifestVersion: 'lumi-public-1',
          rigVersion: 'hero-v1',
          requiresReview: false,
          selections: {
            schema: 1,
            base: 'base-0',
            body: 1,
            skin: 4,
            face: 1,
            eye: 0,
            brow: 1,
            eyeColor: 1,
            hair: 2,
            hairColor: 1,
            outfit: 1,
            shoes: 2,
            fabric: 2,
            shoeColor: 1,
            trim: [],
            trimColor: 0,
            cheeks: 0,
            chin: 0,
            spacing: 0,
            nose: 0,
            lips: 0,
            freckles: true,
          },
        },
      },
    })
  })
  await page.goto('/petualangan')
  await expect(page.getByRole('heading', { name: 'Adventure World' })).toBeVisible()
  await expect(page.getByText('Pelangi', { exact: true })).toBeVisible()
  const canvas = page.locator('.aw-canvas canvas')
  await expect(canvas).toHaveAttribute('data-avatar', '2-1-4')
  const old = await canvas.elementHandle()
  active = { ...child, id: 'b'.repeat(32), alias: 'Bintang' }
  await expect(
    page.getByRole('alert').filter({ hasText: 'Sesi profil telah berakhir' }),
  ).toBeVisible()
  await expect(page.getByText('Pelangi', { exact: true })).toHaveCount(0)
  await expect(canvas).toHaveCount(0)
  await expect.poll(() => old!.getAttribute('data-released')).toBe('0')
})

test('peta memiliki nama tombol yang sesuai dan lolos audit aksesibilitas otomatis', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/dev/adventure')
  const color = page.getByRole('button', { name: 'Color Kingdom Portal tersedia' })
  await expect(color).toBeVisible()
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const audit = await new AxeBuilder({ page }).include('.aw').analyze()
    expect(audit.violations).toEqual([])
  }
})

test('islands share a horizontal row and open directly from the keyboard or arrows', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/dev/adventure')
  const islands = page.locator('.aw-island')
  await expect(islands).toHaveCount(6)
  expect(
    await islands.evaluateAll(
      (items) => new Set(items.map((item) => item.getBoundingClientRect().top)).size,
    ),
  ).toBe(1)
  await expect(
    page.getByText(/Pilih pulau|Perbesar|Perkecil|Reset kamera|Geser pandangan/),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'Pulau berikutnya' }).click()
  await expect(islands.nth(3)).toBeInViewport({ ratio: 0.98 })
  await islands.nth(3).focus()
  await page.keyboard.press('ArrowRight')
  await expect(islands.nth(4)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Coding City' })).toBeFocused()
  await page.goBack()
  await expect(islands.nth(4)).toBeFocused()
  await expect(islands.nth(4)).toBeInViewport({ ratio: 0.98 })
})

test('Lumi lands above both ends without a visible scrollbar', async ({ page }) => {
  await page.goto('/dev/adventure/luna')
  const row = page.locator('.aw-track')
  await expect(row).toHaveCSS('scrollbar-width', 'none')
  await expect(row).toHaveAttribute('data-center', '1')
  const canvas = page.locator('.aw-canvas canvas')
  await expect(canvas).toHaveCount(1)
  const centered = async (index: number) => {
    await expect(canvas).toHaveAttribute('data-destination', data.worlds[index]!.id)
    await expect(row.locator('button').nth(index)).toHaveAttribute('aria-current', 'true')
    await expect
      .poll(() =>
        row.evaluate((el, i) => {
          const island = el.querySelectorAll('button')[i]!.getBoundingClientRect()
          const avatar = document.querySelector('.aw-canvas')!.getBoundingClientRect()
          return Math.abs(island.left + island.width / 2 - avatar.left - avatar.width / 2)
        }, index),
      )
      .toBeLessThan(1.5)
  }
  await centered(1)
  await page.getByRole('button', { name: 'Pulau sebelumnya' }).click()
  await centered(0)
  for (let index = 1; index <= 5; index++) {
    await page.getByRole('button', { name: 'Pulau berikutnya' }).click()
    await centered(index)
  }
  await expect(canvas).toHaveAttribute('data-lift', '0')
  await page.locator('.aw-island').last().click()
  await expect(page.getByRole('heading', { name: 'Logic Land' })).toBeFocused()
})

test('the full scene accepts a swipe without entering the world, then a tap opens it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/dev/adventure/luna')
  const canvas = page.locator('.aw-canvas canvas')
  await expect(canvas).toHaveAttribute('data-destination', 'color-kingdom')
  expect(await canvas.boundingBox()).toMatchObject({ width: 390, height: 844 })
  await page.mouse.move(310, 373)
  await page.mouse.down()
  await page.mouse.move(91, 376, { steps: 5 })
  await page.mouse.up()
  await expect(canvas).toHaveAttribute('data-destination', 'number-island')
  await expect(canvas).toHaveAttribute('data-lift', '0')
  await expect(page).not.toHaveURL(/world=/)
  await page.getByRole('button', { name: 'Masuk ke Number Island' }).click()
  await expect(page.getByRole('heading', { name: 'Number Island' })).toBeFocused()
})
