import { test, expect, type Page } from '@playwright/test'
import { openLumi, canvas, assign, turn, settle, choose, click } from './lumi-helpers'
async function capture(p: Page, name: string, stage = true) {
  await settle(p)
  await p.mouse.move(0, 0)
  const file = 'lumi-' + name + '.png'
  if (stage) await expect(p.locator('.lm-stage')).toHaveScreenshot(file)
  else await expect(p).toHaveScreenshot(file)
}
test('Lumi · studio dan siluet dari empat sisi', async ({ page: p }) => {
  await openLumi(p)
  await capture(p, 'desktop', false)
  await capture(p, 'front')
  await turn(p, 1)
  await capture(p, 'three-quarter')
  await turn(p, 1)
  await capture(p, 'side')
  await turn(p, 2)
  await capture(p, 'rear')
  await click(p, 'Reset kamera')
  await click(p, 'Aksesori')
  await assign(p, 'Gelang orbit')
  await capture(p, 'base')
})
test('Lumi · tablet dan ponsel', async ({ page: p }) => {
  await openLumi(p)
  for (const [width, height] of [
    [768, 1024],
    [390, 844],
    [844, 390],
  ] as const) {
    await p.setViewportSize({ width, height })
    await capture(p, String(width), false)
  }
})
test('Lumi · variasi warna, busana dan ekspresi', async ({ page: p }) => {
  await openLumi(p)
  await click(p, 'Kulit')
  await click(p, 'Kakao')
  await capture(p, 'skin')
  await click(p, 'Rambut')
  await assign(p, 'Dua kuncir')
  await click(p, 'Arang')
  await capture(p, 'hair')
  await click(p, 'Busana')
  await assign(p, 'Pelukis pelangi')
  await click(p, 'Mawar')
  await capture(p, 'outfit')
  await click(p, 'Aksesori')
  await assign(p, 'Kacamata')
  await assign(p, 'Jepit bunga')
  await capture(p, 'accessories')
  await p.getByRole('link', { name: 'Animasi' }).click()
  await click(p, 'Wajah')
  await choose(p, 'Sudut kamera', 'Wajah')
  await capture(p, 'close')
  await choose(p, 'Ekspresi', 'Antusias')
  await capture(p, 'expression')
})
test('Lumi · pulau, galeri dan pengantar film', async ({ page: p }) => {
  await openLumi(p)
  await click(p, 'The First Spark')
  await expect(canvas(p)).toHaveAttribute('data-present', 'island')
  await capture(p, 'island')
  await openLumi(p, 'asset-gallery')
  await capture(p, 'gallery', false)
  await openLumi(p, 'character-cinematic')
  await capture(p, 'cinematic', false)
})
