import { expect, test } from '@playwright/test'

test('creator uses the published Lumi rig, scoped LOD and editable camera', async ({
  page,
}, testInfo) => {
  await page.goto('/dev/avatar')
  await expect(page.getByRole('heading', { name: 'Yuk, Buat Karaktermu!' })).toBeVisible()
  const stage = page.locator('.la-avatar-screen canvas')
  await expect(stage).toHaveAttribute('data-lumi', /base-0/)
  await page.getByRole('button', { name: 'Rambut', exact: true }).click()
  await page.getByRole('button', { name: 'Pilihan 2', exact: true }).click()
  await expect(stage).toHaveAttribute('data-lumi', /hair-2/)
  await page.getByRole('button', { name: 'Urungkan' }).click()
  await expect(stage).toHaveAttribute('data-lumi', /hair-0/)
  await page.getByRole('button', { name: 'Ulangi', exact: true }).click()
  await expect(stage).toHaveAttribute('data-lumi', /hair-2/)
  for (const name of ['Depan', 'Samping', 'Belakang', 'Reset kamera']) {
    await page.getByRole('button', { name, exact: true }).click()
  }
  await expect(stage).toHaveAttribute('data-metrics', /p95/)
  console.log(
    'AVATAR_METRICS',
    await stage.getAttribute('data-metrics'),
    await stage.getAttribute('data-assembly'),
  )
  await page.screenshot({
    path: testInfo.outputPath('avatar-desktop.png'),
    animations: 'disabled',
  })
  const missing = '**/adventure/rig/hair-4-*.glb'
  await page.route(missing, (route) => route.abort())
  await page.getByRole('button', { name: 'Pilihan 3', exact: true }).click()
  await expect(
    page.getByText('Pratinjau 3D sedang tidak tersedia.', { exact: false }),
  ).toBeVisible()
  await expect(stage).toHaveAttribute('data-lumi', /hair-2/)
  await page.unroute(missing)
  await page.getByRole('button', { name: 'Coba lagi pratinjau 3D' }).click()
  await expect(stage).toHaveAttribute('data-lumi', /hair-4/)
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await page.getByRole('button', { name: 'Konfirmasi' }).click()
  await expect(stage).toHaveAttribute('data-lumi', /hair-0/)
  await page.getByRole('button', { name: 'Acak' }).click()
  await page.getByRole('button', { name: 'Batal', exact: true }).click()
  await page.getByRole('button', { name: 'Konfirmasi' }).click()
  await expect(
    page.getByRole('status').filter({ hasText: 'Pilihan dikembalikan.' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Studio Lumi' }).click()
  await expect(stage).toHaveCount(0)
})

test('mobile reduced motion retains customization when WebGL is unavailable', async ({
  browser,
}, testInfo) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, name: string, ...args: unknown[]) {
        return name === 'webgl2' ? null : Reflect.apply(get, this, [name, ...args])
      },
    })
  })
  await page.goto('/dev/avatar')
  await expect(
    page.getByText('Pratinjau 3D sedang tidak tersedia.', { exact: false }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'English' }).tap()
  await expect(page.getByRole('heading', { name: "Let's Create Your Character!" })).toBeVisible()
  await page.getByRole('button', { name: 'Skin', exact: true }).tap()
  await page.getByRole('button', { name: 'Color 6', exact: true }).tap()
  await expect(page.getByRole('button', { name: 'Color 6', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.screenshot({
    path: testInfo.outputPath('avatar-mobile.png'),
    animations: 'disabled',
    fullPage: true,
  })
  await context.close()
})

test('3D mobile memakai LOD rendah dan memuat seluruh karakter', async ({
  browser,
}, testInfo) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  await page.goto('/dev/avatar')
  const stage = page.locator('.la-avatar-screen canvas')
  await expect(stage).toHaveAttribute('data-lumi', /base-0/)
  await expect(stage).toHaveAttribute('data-metrics', /"level":"Rendah"/)
  console.log(
    'AVATAR_MOBILE_METRICS',
    await stage.getAttribute('data-metrics'),
    await stage.getAttribute('data-assembly'),
  )
  await page.screenshot({
    path: testInfo.outputPath('avatar-mobile-3d.png'),
    animations: 'disabled',
    fullPage: true,
  })
  await context.close()
})

test('saves with versioning, retains edits after conflict and clears on revocation', async ({
  page,
}) => {
  const id = '9'.repeat(32)
  const active = {
    id,
    settings: { language: 'id', reducedMotion: true, effects: false, sound: false },
  }
  let version = 1
  let selections: Record<string, unknown> | null = null
  let conflict = true
  await page.route('**/api/v1/session', (route) =>
    route.fulfill({ json: { data: { mode: 'child', active, csrf: 'a'.repeat(32) } } }),
  )
  await page.route('**/api/v1/family/pulse', (route) =>
    route.fulfill({ json: { data: { mode: 'child', active, clock: { ended: false } } } }),
  )
  await page.route('**/api/v1/children/*/avatar', (route) => {
    if (route.request().method() === 'PUT') {
      expect(route.request().headers()['if-match']).toBe('"' + version + '"')
      if (conflict) return route.fulfill({ status: 412, json: {} })
      selections = route.request().postDataJSON().selections
      version++
    }
    return route.fulfill({ json: { data: { version, selections, requiresReview: false } } })
  })
  await page.goto('/keluarga/karakter/' + id)
  const body = page.getByRole('button', { name: 'Pilihan 2', exact: true })
  await body.click()
  await page.getByRole('button', { name: 'Simpan karakter' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Karakter berubah' })).toBeVisible()
  await expect(body).toHaveAttribute('aria-pressed', 'true')
  conflict = false
  await page.getByRole('button', { name: 'Simpan karakter' }).click()
  await expect(page.getByText('Karakter tersimpan!', { exact: true })).toBeVisible()
  await page.reload()
  await expect(body).toHaveAttribute('aria-pressed', 'true')
  await page.evaluate(() => {
    const channel = new BroadcastChannel('luminova:auth')
    channel.postMessage('changed')
    channel.close()
  })
  await expect(body).toHaveCount(0)
})
