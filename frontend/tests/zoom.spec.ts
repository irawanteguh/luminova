import { chromium, expect, test } from '@playwright/test'
test('Chrome 200% dengan profil otomatis sementara', async ({ baseURL }) => {
  const browser = await chromium.launchPersistentContext('', {
    channel: 'chrome',
    viewport: null,
    args: ['--window-size=1440,900'],
    reducedMotion: 'reduce',
  })
  try {
    const page = browser.pages()[0]!
    await page.goto('chrome://settings/appearance')
    await page.locator('#zoomLevel').selectOption({ label: '200%' })
    await page.goto(baseURL + '/dev/design-system')
    await expect(page.locator('#palette')).toBeVisible()
    const metrics = await page.evaluate(() => ({
      width: innerWidth,
      content: document.body.scrollWidth,
      outer: outerWidth,
    }))
    expect(metrics.width).toBeLessThanOrEqual(metrics.outer / 2 + 1)
    expect(metrics.content).toBe(metrics.width)
    await page.getByRole('button', { name: 'Pengaturan studio' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByLabel('Kualitas grafis')).toBeEnabled()
    await dialog.getByLabel('Kualitas grafis').selectOption('Rendah')
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  } finally {
    await browser.close()
  }
})
