import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const csrf = 'a'.repeat(32)
function bootstrap(mode: string, notice: string | null = null) {
  return {
    data: {
      mode,
      csrf,
      notice,
      hasConsent: false,
      guardianVerified: false,
      googleEnabled: true,
      hasGoogle: mode === 'pending_guardian',
      hasLocal: false,
      emailVerified: mode === 'pending_guardian',
    },
  }
}

test('Orang tua · batal, coba lagi dan navigasi hanya ke Google setelah klik', async ({
  page,
}) => {
  let starts = 0
  let attempt = 0
  const google = 'https://accounts.google.com/o/oauth2/v2/auth'
  await page.route('**/api/v1/session', (route) =>
    route.fulfill({ json: bootstrap('guest', attempt++ === 0 ? 'denied' : null) }),
  )
  await page.route('**/api/v1/auth/google/start', (route) => {
    starts++
    expect(route.request().method()).toBe('POST')
    expect(route.request().headers()['x-csrf-token']).toBe(csrf)
    expect(route.request().postDataJSON()).toEqual({ intent: 'login' })
    const redirect = new URL('/api/v1/auth/google/callback', page.url())
    const authorizationUrl =
      starts === 1
        ? 'https://example.invalid/'
        : google + '?redirect_uri=' + encodeURIComponent(redirect.href)
    return route.fulfill({ json: { data: { authorizationUrl } } })
  })
  await page.route('https://accounts.google.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/plain', body: 'Simulasi penyedia' }),
  )
  await page.goto('/masuk')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('alert')).toContainText('dibatalkan')
  expect(starts).toBe(0)
  const signIn = dialog.getByRole('button', { name: 'Masuk dengan Google' })
  await signIn.press('Enter')
  await expect(dialog.getByRole('alert')).toContainText('belum dapat dipastikan')
  await expect(page).toHaveURL(/\/masuk$/)
  await dialog.getByRole('button', { name: 'Periksa lagi' }).click()
  await signIn.click()
  await expect(page.getByText('Simulasi penyedia')).toBeVisible()
  expect(starts).toBe(2)
})

test('Orang tua · sesi terbatas, verifikasi ulang, keluar dan sinkronisasi tab', async ({
  context,
  page,
}) => {
  let mode = 'pending_guardian'
  await context.route('**/api/v1/session', (route) => route.fulfill({ json: bootstrap(mode) }))
  await context.route('**/api/v1/auth/google/start', (route) => {
    expect(route.request().postDataJSON()).toEqual({ intent: 'reauth' })
    return route.fulfill({ status: 429, json: { error: { code: 'RATE_LIMITED' } } })
  })
  await context.route('**/api/v1/auth/logout', (route) => {
    expect(route.request().method()).toBe('POST')
    expect(route.request().headers()['x-csrf-token']).toBe(csrf)
    expect(route.request().postDataJSON()).toEqual({})
    mode = 'guest'
    return route.fulfill({ status: 204 })
  })
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/masuk')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Akses keluarga masih terkunci')
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  const audit = await new AxeBuilder({ page })
    .include('dialog[open]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(audit.violations.map((v) => v.id)).toEqual([])
  await dialog.getByRole('button', { name: 'Verifikasi ulang akun Google' }).click()
  await expect(dialog.getByRole('alert')).toContainText('Terlalu banyak')
  await dialog.getByRole('button', { name: 'Periksa lagi' }).click()
  await expect(dialog.getByRole('button', { name: 'Keluar', exact: true })).toBeVisible()
  const other = await context.newPage()
  await other.goto('/masuk')
  await expect(other.getByRole('dialog')).toContainText('Akses keluarga masih terkunci')
  await other.getByRole('button', { name: 'Keluar', exact: true }).click()
  for (const tab of [page, other]) {
    await expect(tab.getByRole('button', { name: 'Masuk dengan Google' })).toBeVisible()
    expect(
      await tab.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
    ).not.toContain(csrf)
  }
})

test('Orang tua · respons tidak dikenal ditolak dan sesi habis dapat dimulai kembali', async ({
  page,
}) => {
  let count = 0
  await page.route('**/api/v1/session', (route) =>
    route.fulfill({
      json: count++ === 0 ? bootstrap('parent') : bootstrap('guest', 'expired'),
    }),
  )
  await page.goto('/masuk')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('alert')).toContainText('belum dapat dipastikan')
  await expect(dialog.getByRole('button', { name: 'Masuk dengan Google' })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Periksa lagi' }).click()
  await expect(dialog.getByRole('alert')).toContainText('Sesi telah berakhir')
  await expect(dialog.getByRole('button', { name: 'Masuk dengan Google' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/\/$/)
})

test('Akun email · keadaan offline, layanan gagal dan pemulihan tanpa Google', async ({
  page,
}) => {
  let count = 0
  await page.route('**/api/v1/session', (route) => {
    count++
    if (count === 1) return route.abort('internetdisconnected')
    if (count === 2)
      return route.fulfill({ status: 503, json: { error: { code: 'SERVICE_UNAVAILABLE' } } })
    const guest = bootstrap('guest')
    guest.data.googleEnabled = false
    return route.fulfill({ json: guest })
  })
  await page.goto('/masuk')
  const d = page.getByRole('dialog')
  await expect(d.getByRole('alert')).toContainText('Koneksi terputus')
  await d.getByRole('button', { name: 'Periksa lagi' }).click()
  await expect(d.getByRole('alert')).toContainText('Layanan akun')
  await d.getByRole('button', { name: 'Periksa lagi' }).click()
  await expect(d.getByRole('button', { name: 'Masuk dengan Google' })).toBeDisabled()
  await expect(d.getByLabel('Alamat email')).toBeEditable()
})

test('Akun email · ponsel hingga desktop, kekuatan, persetujuan dan konfirmasi', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/masuk')
  const d = page.getByRole('dialog')
  await d.getByRole('button', { name: 'Daftar Sekarang' }).press('Enter')
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(d.getByLabel('Nama lengkap orang tua')).toBeVisible()
    expect(await d.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1)
  }
  const field = d.getByLabel('Kata sandi', { exact: true })
  await field.fill('uji')
  await expect(d.getByRole('meter')).toHaveAttribute('value', '0')
  await d.getByRole('button', { name: 'Tampilkan kata sandi' }).click()
  await expect(field).toHaveAttribute('type', 'text')
  await d.getByRole('button', { name: 'Sembunyikan kata sandi' }).click()
  await field.fill('Sampel lokal dua belas')
  await d.getByLabel('Konfirmasi kata sandi', { exact: true }).fill('beda')
  await expect(d.getByText('Konfirmasi kata sandi belum cocok.')).toBeVisible()
  await expect(d.getByRole('checkbox')).not.toBeChecked()
  const audit = await new AxeBuilder({ page })
    .include('dialog[open]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(audit.violations.map((v) => v.id)).toEqual([])
  await page.keyboard.press('Escape')
  await page.locator('header .la-lang').click()
  await page.locator('header').getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(d.getByLabel('Email address')).toBeVisible()
  await d.getByRole('button', { name: 'Forgot password?' }).click()
  await expect(d.getByRole('button', { name: 'Send reset link' })).toBeVisible()
})
