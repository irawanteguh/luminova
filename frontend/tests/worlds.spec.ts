import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import data from '../../config/adventure.json' with { type: 'json' }
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
async function solve(p: Page, index: number, level: number) {
  if (index === 0) {
    const name = (await p.locator('.lantern-target').innerText()).match(/Merah|Biru|Kuning/)![0]!
    await button(p, name).click()
    await p.locator('.lantern-target').click()
    return
  }
  const board = p.locator('.puzzle')
  await expect(board).toHaveAttribute('data-level', String(level))
  const refs = await board
    .locator('.puzzle-cue [data-ref]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('data-ref')!))
  const answers =
    index === 1
      ? [String(await board.locator('.puzzle-cue button').count())]
      : index === 5
        ? [refs[level === 1 ? 1 : 2]!]
        : refs
  for (const ref of answers)
    await board.locator('.puzzle-options button[data-ref="' + ref + '"]').click()
  if (answers.length > 1) await button(p, index === 3 ? 'Pasang' : 'Jalankan').click()
}
for (const [index, world] of data.worlds.entries()) {
  if (world.id === 'coding-city') continue // Covered by robo.spec.ts
  test('Journey ' + world.title, async ({ page: p }) => {
    const stage = data.stages[index]!
    await p.goto('/dev/adventure')
    const canvas = p.locator('.aw-canvas canvas')
    await expect(canvas).toHaveAttribute('data-avatar', /0-0-1/)
    await p
      .locator('.aw-island')
      .nth(index)
      .evaluate((el) => el.scrollIntoView({ inline: 'center', behavior: 'instant' }))
    await expect(canvas).toHaveAttribute('data-destination', world.id)
    const base = await canvas.getAttribute('data-resource-count')
    await button(p, world.title + ' Portal tersedia').click()
    await expect(p.locator('.aw-map .aw-island')).toHaveCount(1)
    await expect(p.locator('.aw-islands > button')).toHaveCount(0)
    await expect(canvas).toHaveAttribute('data-destination', world.id)
    await button(p, stage.title.id + ' · Pratinjau').click()
    await button(p, 'Main sekarang').click()
    await button(p, 'Giliranku').click()
    await expect(canvas).toHaveAttribute('data-adventure-scene', 'garden')
    const original = await canvas.elementHandle()
    for (let level = 1; level <= 3; level++) {
      if (level === 2 && index > 0) {
        await button(p, 'Bantuan').click()
        await expect(p.locator('.puzzle-tip')).toBeVisible()
        await button(p, 'Jeda').click()
        await button(p, 'Lanjut bermain').click()
      }
      if (level === 3) {
        if (index > 0) {
          const audit = await new AxeBuilder({ page: p }).include('.puzzle').analyze()
          expect(audit.violations.map((v) => v.id)).toEqual([])
        }
        await p.waitForTimeout(2200)
        console.log(world.id, await canvas.getAttribute('data-metrics'))
        await p.screenshot({ path: '../.local/phase11/' + world.id + '.png', fullPage: true })
      }
      await solve(p, index, level)
      if (level < 3) await button(p, 'Level berikutnya').click()
    }
    await expect(p.locator('.lantern-star')).toHaveCount(1)
    await button(p, 'Lewati perayaan').click()
    await button(p, 'Kembali ke peta').click()
    await expect(canvas).toHaveAttribute('data-garden-releases', '1')
    await expect(canvas).toHaveAttribute('data-destination', world.id)
    await expect(canvas).toHaveAttribute('data-resource-count', base!)
    expect(await canvas.evaluate((el, prev) => el === prev, original)).toBe(true)
  })
}
test('no WebGL, mute, keyboard, resume, English and world switch', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(get, this, [type, ...args])
      },
    })
  })
  const path = (i: number) =>
    '/dev/adventure?world=' + data.worlds[i]!.id + '&stage=' + data.stages[i]!.id + '&play=visual'
  await p.goto(path(1))
  await button(p, 'Suara').click()
  await button(p, 'Giliranku').press('Enter')
  await expect(p.locator('canvas')).toHaveCount(0)
  await solve(p, 1, 1)
  await button(p, 'Level berikutnya').click()
  await p.reload()
  await expect(p.getByText('Level 2 / 3')).toBeVisible()
  await p.goto(path(2))
  await button(p, 'Simpan progres dan pindah').click()
  await button(p, 'Giliranku').click()
  await button(p, 'Pengaturan').click()
  await button(p, 'English').click()
  await p.keyboard.press('Escape')
  await button(p, 'Resume play').click()
  await expect(p.getByText('Find this letter shape.')).toBeVisible()
  await p.goto(path(1))
  await button(p, 'Simpan progres dan pindah').click()
  await button(p, 'Giliranku').click()
  await expect(p.getByText('Level 2 / 3')).toBeVisible()
  await solve(p, 1, 2)
  await button(p, 'Level berikutnya').press('Enter')
  await solve(p, 1, 3)
  await expect(p.locator('.lantern-star')).toHaveCount(1)
})
test('mobile landscapes', async ({ browser, baseURL }) => {
  test.setTimeout(90000)
  for (const [i, w] of data.worlds.entries()) {
    if (w.id === 'coding-city') continue
    const context = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    const p = await context.newPage()
    await p.goto(
      '/dev/adventure?world=' +
        w.id +
        '&stage=' +
        data.stages[i]!.id +
        '&play=' +
        (i ? 'visual' : 'color'),
    )
    await button(p, 'Giliranku').tap()
    const canvas = p.locator('.aw-canvas canvas')
    await expect(canvas).toHaveAttribute('data-adventure-scene', 'garden')
    await p.waitForTimeout(2200)
    console.log('mobile', w.id, await canvas.getAttribute('data-metrics'))
    await p.screenshot({ path: '../.local/phase11/' + w.id + '-mobile.png', fullPage: true })
    expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await context.close()
  }
})
