import { test, expect, type Page } from '@playwright/test'
import { button } from './studio-helpers'
async function settle(p: Page) {
  await p.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      Array.from(document.images, (img) => {
        img.loading = 'eager'
        return img.decode()
      }),
    )
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
  })
}
async function capture(p: Page, name: string) {
  await settle(p)
  await expect(p).toHaveScreenshot('landing-' + name + '.png')
}
test('Gerbang · tujuh bagian dan navigasi, gerak terbatas', async ({ page: p }) => {
  await p.addInitScript(() => localStorage.setItem('luminova:graphics', 'Sedang'))
  await p.goto('/')
  await p.waitForSelector('canvas[data-place=island]')
  await expect(p.locator('.la')).toHaveAttribute('data-still', 'true')
  await capture(p, 'hero')
  await expect(p.locator('header')).toHaveScreenshot('landing-nav.png')
  for (const id of ['worlds', 'lumi', 'journey', 'stars', 'parents', 'adventure']) {
    await p
      .locator('#' + id)
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    if (id === 'lumi' || id === 'adventure')
      await expect(p.locator('canvas')).toHaveAttribute(
        'data-place',
        id === 'lumi' ? 'portrait' : 'gate',
      )
    await capture(p, id)
  }
  await p
    .locator('footer')
    .evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
  await expect(p.locator('footer')).toHaveScreenshot('landing-footer.png')
})
test('Gerbang · ponsel, menu dan grafis rendah', async ({ page: p }) => {
  await p.addInitScript(() => localStorage.setItem('luminova:graphics', 'Rendah'))
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto('/')
  await p.waitForSelector('.la[data-mode=Rendah] canvas[data-place=island]')
  await capture(p, 'mobile')
  await button(p, 'Menu').click()
  await expect(p.getByRole('dialog')).toBeVisible()
  await capture(p, 'menu')
})
test('Gerbang · gambar cadangan tanpa WebGL', async ({ page: p }) => {
  await p.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await p.goto('/')
  await button(p, 'Coba 3D lagi').waitFor()
  await capture(p, 'fallback')
})
