import { test, expect } from '@playwright/test'
import { ready, button, previews, sizes } from './studio-helpers'
for (const [width, height] of sizes) {
  test('studio ' + width + 'x' + height, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await ready(page)
    await expect(page).toHaveScreenshot('studio-' + width + 'x' + height + '.png')
  })
}
for (const [label, ids] of [
  ['Fondasi', ['palette', 'type', 'materials']],
  ['Komponen', ['buttons', 'states', 'inputs']],
  ['Petualangan', ['hud', 'stages', 'rewards']],
] as const) {
  test('bagian ' + label, async ({ page }) => {
    await ready(page)
    await button(page, label).click()
    await page.mouse.move(0, 0)
    for (const id of ids) {
      const part = page.locator('#' + id)
      await part.scrollIntoViewIfNeeded()
      await expect(part).toHaveScreenshot(id + '.png')
    }
  })
}
test('lapisan kaca dengan blur penuh', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'hardwareConcurrency', { value: 8, configurable: true }),
  )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await ready(page)
  await button(page, 'Pengaturan studio').click()
  await page.mouse.move(0, 0)
  const dialog = page.locator('dialog')
  await expect(dialog).toBeVisible()
  await expect
    .poll(() => dialog.evaluate((el) => getComputedStyle(el, '::backdrop').backdropFilter))
    .toBe('blur(12px)')
  await expect(dialog.locator('.lv-dialog-content')).toHaveCSS('opacity', '1')
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== 'running'),
  )
  await expect(page).toHaveScreenshot('overlay.png')
})
for (const slug of previews) {
  test('komposisi ' + slug, async ({ page }) => {
    await ready(page, 'compositions/' + slug)
    if (slug === 'character') {
      await expect(page.locator('canvas')).toBeVisible()
      await page.evaluate(
        () =>
          new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
    }
    if (slug === 'login') await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page).toHaveScreenshot('preview-' + slug + '.png', { fullPage: true })
  })
}
