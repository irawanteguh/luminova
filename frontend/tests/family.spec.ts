import { expect, test } from '@playwright/test'

test('Ruang keluarga nyata meminta akun orang tua', async ({ page }) => {
  await page.goto('/keluarga')
  await expect(
    page.getByRole('heading', { name: 'Siapa yang ingin berpetualang hari ini?' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Ke halaman masuk dan keamanan akun' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tambah Profil Anak' })).toHaveCount(0)
})

test('Nama dan desain profil mengikuti akun di dua konteks browser', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(80000)
  const id = 'e'.repeat(32)
  let stored: Record<string, unknown> | null = null
  async function open(multiple = false) {
    const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 980 } })
    const p = await context.newPage()
    await p.route('**/api/v1/session', (r) =>
      r.fulfill({
        json: { data: { mode: 'pending_guardian', emailVerified: true, csrf: 'a'.repeat(32) } },
      }),
    )
    await p.route('**/api/v1/dev/family/designs**', (r) => {
      const req = r.request()
      if (req.method() !== 'GET') {
        const data = req.postDataJSON()
        expect(Object.keys(data).sort()).toEqual([
          'alias',
          'manifestVersion',
          'rigVersion',
          'selections',
        ])
        if (stored) expect(req.headers()['if-match']).toBe('"1"')
        stored = { ...data, id, version: stored ? 2 : 1 }
      }
      const profiles = stored ? [stored] : []
      if (multiple && stored) {
        profiles.push({
          ...stored,
          id: 'd'.repeat(32),
          alias: 'Bulan',
          selections: { ...(stored.selections as object), hair: 0 },
        })
      }
      const path = new URL(req.url()).pathname
      const data =
        req.method() !== 'GET'
          ? stored
          : path.endsWith('/designs')
            ? { profiles }
            : profiles.find((profile) => path.endsWith('/' + profile.id))
      return r.fulfill({ json: { data } })
    })
    await p.goto('/keluarga')
    return p
  }
  const first = await open()
  const button = (p: typeof first, name: string) => p.getByRole('button', { name, exact: true })
  await expect(first.getByRole('link', { name: 'Coba editor karakter' })).toHaveCount(0)
  await first.getByRole('button', { name: /Tambah Profil Anak/ }).click()
  await expect(button(first, 'Simpan karakter')).toBeDisabled()
  await first.getByLabel('Nama panggilan').fill('Awan')
  await button(first, 'Rambut').click()
  await button(first, 'Pilihan 2').click()
  await expect(first.locator('.la-avatar-screen canvas')).toHaveAttribute('data-lumi', /hair-2/)
  await first.screenshot({ path: '../.local/creator-account.png', fullPage: true })
  await button(first, 'Simpan karakter').click()
  await expect(first.locator('.lf-stage canvas')).toHaveAttribute('data-look', /^2-/)
  await first.context().close()
  const second = await open(true)
  await expect(second.locator('.lf-stage canvas').nth(0)).toHaveAttribute('data-look', /^2-/)
  await expect(second.locator('.lf-stage canvas').nth(1)).toHaveAttribute('data-look', /^0-/)
  const card = button(second, 'Awan Mulai bermain')
  await card.hover()
  await expect(second.getByText('Hai, I’m Awan!')).toBeVisible()
  await expect(card.locator('canvas')).toHaveAttribute('data-pose', 'wave')
  await second.waitForTimeout(1000)
  await second.locator('.lf-cards').screenshot({ path: '../.local/character-account.png' })
  await button(second, 'Edit Profil Anak · Awan').click()
  await expect(second.getByLabel('Nama panggilan')).toHaveValue('Awan')
  await expect(second.locator('.la-avatar-screen canvas')).toHaveAttribute('data-lumi', /hair-2/)
  await second.getByLabel('Nama panggilan').fill('Bintang')
  await button(second, 'Simpan karakter').click()
  await button(second, 'Bintang Mulai bermain').click()
  await expect(second.locator('.aw-chip')).toContainText('Bintang')
  await expect(second.locator('.aw-canvas canvas')).toHaveAttribute('data-avatar', /^2-/)
  const back = button(second, 'Kembali ke profil anak')
  await expect(back).toBeVisible()
  await expect(back).toContainText('Profil anak')
  await second.setViewportSize({ width: 320, height: 720 })
  await expect(back).toBeInViewport()
  await back.click()
  await expect(second).toHaveURL(/\/keluarga$/)
  await expect(button(second, 'Bintang Mulai bermain')).toBeVisible()
  await button(second, 'Bulan Mulai bermain').click()
  await expect(second.locator('.aw-chip')).toContainText('Bulan')
  await expect(second.locator('.aw-canvas canvas')).toHaveAttribute('data-avatar', /^0-/)
  await second.context().close()
})

test('Kartu profil sintetis responsif dan pilihan mengganti konteks', async ({
  page,
}, testInfo) => {
  let mode = 'parent'
  const profiles = [
    { id: 'a'.repeat(32), alias: 'Luna', avatar: 0, version: 1 },
    { id: 'b'.repeat(32), alias: 'Sora', avatar: 1, version: 1 },
  ]
  const active = {
    ...profiles[0],
    settings: { language: 'id', reducedMotion: true, reminder: true, contrast: false },
  }
  await page.route('**/api/v1/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/activate')) mode = 'child'
    if (path.endsWith('/verify')) mode = 'parent'
    const data = path.endsWith('/session')
      ? { mode, csrf: 'c'.repeat(32), hasConsent: true }
      : path.endsWith('/pulse')
        ? { active, clock: { remaining: 60, ended: false, leaseSeconds: 12 } }
        : path.endsWith('/children')
          ? { profiles, jobs: [] }
          : path.endsWith('/challenge')
            ? { challenge: 'synthetic-challenge' }
            : { mode }
    return route.fulfill({ json: { data } })
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/keluarga')
  const card = page.getByRole('button', { name: 'Luna Pilih profil' })
  await expect(card).toBeVisible()
  await card.hover()
  await expect(page.getByText('Hai, I’m Luna!')).toBeVisible()
  await expect(page.locator('.lf-wave')).toHaveCount(0)
  await page.mouse.move(0, 0)
  for (const width of [320, 360, 390, 414, 768, 1024, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.screenshot({
    path: testInfo.outputPath('family-profiles.png'),
    animations: 'disabled',
  })
  await page.getByRole('button', { name: 'English' }).click()
  await expect(
    page.getByRole('heading', { name: "Who's ready for an adventure today?" }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Bahasa Indonesia' }).click()
  await card.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Luna' })).toBeVisible()
  await expect(page.getByText('Sora', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Ganti profil atau kembali ke orang tua' }).click()
  await page.getByRole('button', { name: 'Lanjutkan verifikasi' }).click()
  await page.getByLabel('Bukti verifikasi').fill('synthetic-proof')
  await page.getByRole('button', { name: 'Verifikasi dan konfirmasi' }).click()
  await expect(page.getByRole('button', { name: 'Sora Pilih profil' })).toBeVisible()
})

test('Profil pertama dan respons lama setelah sesi berganti', async ({ page }) => {
  let mode = 'parent'
  const profiles: { id: string; alias: string; avatar: number; version: number }[] = []
  const headers: string[] = []
  let releaseList: () => void = () => {}
  let listStarted: () => void = () => {}
  const started = new Promise<void>((resolve) => {
    listStarted = resolve
  })
  const hold = new Promise<void>((resolve) => {
    releaseList = resolve
  })
  let delay = false
  await page.route('**/api/v1/session', (route) =>
    route.fulfill({
      json: { data: { mode, csrf: 'd'.repeat(32), hasConsent: true } },
    }),
  )
  await page.route('**/api/v1/children', async (route) => {
    if (route.request().method() === 'POST') {
      const entry = route.request().postDataJSON()
      headers.push(route.request().headers()['idempotency-key'] ?? '')
      profiles.push({ id: 'f'.repeat(32), alias: entry.alias, avatar: entry.avatar, version: 1 })
      return route.fulfill({ status: 201, json: { data: profiles[0] } })
    }
    if (delay) {
      listStarted()
      await hold
    }
    return route.fulfill({ json: { data: { profiles, jobs: [] } } }).catch(() => {})
  })
  await page.goto('/keluarga')
  await expect(
    page.getByText('Mulai dengan menambahkan profil pertama.', { exact: false }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Tambah Profil Anak' }).click()
  await page.getByLabel('Nama panggilan').fill('Éli')
  await page.getByRole('button', { name: 'Simpan', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Éli Pilih profil' })).toBeVisible()
  expect(headers[0]).toMatch(/^[a-f0-9-]{36}$/)
  delay = true
  await page.evaluate(() =>
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  )
  await started
  mode = 'guest'
  await page.evaluate(() =>
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  )
  await expect(page.getByRole('heading', { name: 'Masuk sebagai orang tua' })).toBeVisible()
  releaseList()
  await expect(page.getByRole('button', { name: 'Éli Pilih profil' })).toHaveCount(0)
})
