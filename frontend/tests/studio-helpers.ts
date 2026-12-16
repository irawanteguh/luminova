import { expect, type Page } from '@playwright/test'
export const sizes = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [844, 390],
] as const
export const previews = [
  'landing',
  'login',
  'profiles',
  'character',
  'adventure',
  'worlds',
  'stages',
  'gameplay',
  'reward',
  'parents',
]
export const categories = [
  'Fondasi',
  'Komponen',
  'Navigasi',
  'Petualangan',
  'Keluarga',
  'Aksesibilitas',
]
export const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first()
export async function ready(page: Page, route = 'design-system') {
  await page.goto('/dev/' + route)
  await expect(page.locator('main h1')).toBeVisible()
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images).map((i) => i.decode()))
  })
  if (route.endsWith('character')) await expect(page.locator('canvas')).toBeVisible()
}
export async function fit(page: Page) {
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    const issues = await page.evaluate(async () => {
      await new Promise<void>((ok) =>
        requestAnimationFrame(() => requestAnimationFrame(() => ok())),
      )
      const viewport = document.documentElement.clientWidth
      const errors = Array.from(
        document.querySelectorAll<HTMLElement>(
          'button, a, input, select, section, h1, h2, h3, .lv-surface, legend, dialog, .lv-field, .lv-tabs, .lv-message',
        ),
      )
        .filter((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.width > 0 &&
            (r.left < -1 ||
              r.right > viewport + 1 ||
              (el.scrollWidth > el.clientWidth + 2 && !el.matches('input,.lv-modal')) ||
              (el.matches('button') && (r.height < 43 || r.width < 43)) ||
              (el.matches('.lv-hud button,.lv-node,.lv-answers button') &&
                (r.height < 55 || r.width < 55)))
          )
        })
        .map((el) => el.tagName + ' ' + el.innerText.slice(0, 28))
      if (document.documentElement.scrollWidth > viewport) errors.push('halaman')
      return errors
    })
    expect(issues, page.url() + ' ' + width + '×' + height).toEqual([])
  }
}
