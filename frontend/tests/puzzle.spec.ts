import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const url = '/dev/adventure?world=logic-land&stage=jalan-ubin&play=visual'
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const capture = async (p: Page, name: string) =>
  p.screenshot({ path: '../.local/puzzles/' + name + '.png', fullPage: true })
async function answer(p: Page, wrong = false, key: 'tap' | 'press' | 'click' = 'click') {
  const puzzle = p.locator('.puzzle')
  await expect(puzzle).toBeVisible()
  const index = (await puzzle.getAttribute('data-level')) === '1' ? 1 : 2
  const expected = await puzzle
    .locator('.puzzle-cue [data-ref]')
    .nth(index)
    .getAttribute('data-ref')
  const match = '[data-ref="' + expected + '"]'
  const choice = puzzle
    .locator('.puzzle-options button' + (wrong ? ':not(' + match + ')' : match))
    .first()
  if (key === 'press') await choice.press('Space')
  else await choice[key]()
}
async function finish(p: Page) {
  for (let i = 1; i <= 3; i++) {
    await answer(p)
    if (i < 3) await button(p, 'Level berikutnya').click()
  }
  await expect(p.locator('.puzzle-star')).toBeVisible()
  const skip = button(p, 'Lewati perayaan')
  if (await skip.isVisible()) await skip.click()
  await expect(p.getByText('3 level selesai')).toBeVisible()
}
test('E04 E05 E06 recover, hints, pause and play without WebGL', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await p.goto(url)
  await button(p, 'Suara').click()
  await expect(p.locator('.aw-canvas canvas')).toHaveCount(0)
  await button(p, 'Giliranku').click()
  await answer(p, true)
  await expect(p.getByText(/Hampir berhasil/)).toBeVisible()
  for (let n = 0; n < 3; n++) await button(p, 'Bantuan').click()
  await expect(p.locator('.puzzle-tip').filter({ hasText: '→' })).toBeVisible()
  await button(p, 'Jeda').click()
  await expect(button(p, 'Lanjut bermain')).toBeVisible()
  await p.reload()
  await button(p, 'Lanjut bermain').click()
  await expect(p.locator('.puzzle-tip').filter({ hasText: '→' })).toBeVisible()
  await p.route(
    '**/attempts',
    async (route) => {
      await route.fetch()
      await route.abort()
    },
    { times: 1 },
  )
  await answer(p)
  await button(p, 'Coba lagi').click()
  await button(p, 'Level berikutnya').click()
  await p.reload()
  await expect(p.getByText('Level 2 / 3')).toBeVisible()
  await answer(p)
  await button(p, 'Level berikutnya').click()
  await answer(p)
  await expect(p.locator('.puzzle-star')).toBeVisible()
  await p.reload()
  await button(p, 'Main lagi').click()
  await button(p, 'Giliranku').click()
  await expect(p.getByText('Level 1 / 3')).toBeVisible()
})
test('E04 two tabs finish the same challenge, E06 context loss during submit', async ({
  page: p,
  context,
}) => {
  await p.goto(url)
  await button(p, 'Giliranku').click()
  for (let i = 0; i < 2; i++) {
    await answer(p)
    await button(p, 'Level berikutnya').click()
  }
  const second = await context.newPage()
  await second.goto(url)
  await expect(second.getByText('Level 3 / 3')).toBeVisible()
  await second.route('**/attempts', async (route) => {
    await second
      .locator('.aw-canvas canvas')
      .evaluate((el) =>
        (el as HTMLCanvasElement)
          .getContext('webgl2')!
          .getExtension('WEBGL_lose_context')!
          .loseContext(),
      )
    await route.continue()
  })
  await Promise.all([answer(p), answer(second)])
  for (const tab of [p, second]) {
    await expect(tab.locator('.puzzle-star').or(button(tab, 'Coba lagi'))).toBeVisible()
    if (await button(tab, 'Coba lagi').isVisible()) await button(tab, 'Coba lagi').click()
    await expect(tab.locator('.puzzle-star')).toHaveCount(1)
  }
  expect(new URL(p.url()).searchParams.get('result')).toBe(
    new URL(second.url()).searchParams.get('result'),
  )
  await second.close()
})
test('E08 missing character, keyboard only and restart', async ({ page: p }) => {
  await p.route('**/adventure/rig/cast.json', (route) => route.abort())
  await p.goto(url)
  await button(p, 'Giliranku').press('Enter')
  await expect(p.getByText(/Gunakan aktivitas di bawah/)).toBeVisible()
  await answer(p, false, 'press')
  await button(p, 'Level berikutnya').press('Enter')
  await button(p, 'Jeda').press('Enter')
  await button(p, 'Mulai ulang').press('Enter')
  await button(p, 'Giliranku').press('Enter')
  await expect(p.getByText('Level 1 / 3')).toBeVisible()
})
test('E01 ten complete journeys', async ({ page: p }) => {
  test.setTimeout(180000)
  await p.goto('/dev/adventure')
  const canvas = p.locator('.aw-canvas canvas')
  await expect(canvas).toHaveAttribute('data-adventure-scene', 'map')
  const first = await canvas.elementHandle()
  await expect(canvas).toHaveAttribute('data-avatar', /0-0-1/)
  await button(p, 'Logic Land Portal tersedia').evaluate((el) =>
    el.scrollIntoView({ inline: 'center', behavior: 'instant' }),
  )
  await expect(canvas).toHaveAttribute('data-destination', 'logic-land')
  const baseline = await canvas.getAttribute('data-resource-count')
  const resources = []
  for (let i = 0; i < 10; i++) {
    await button(p, 'Logic Land Portal tersedia').click()
    await p.getByRole('button', { name: /Jalan Ubin/ }).click()
    await button(p, 'Main sekarang').click()
    await button(p, 'Giliranku').click()
    if (!i) {
      await p.waitForTimeout(2300)
      await capture(p, 'desktop')
      console.log('desktop', await canvas.getAttribute('data-metrics'))
      const audit = await new AxeBuilder({ page: p }).include('.puzzle-play').analyze()
      expect(audit.violations.map((v) => v.id)).toEqual([])
    }
    await finish(p)
    if (!i) {
      await p.waitForTimeout(850)
      await capture(p, 'summary')
    }
    await button(p, 'Kembali ke peta').click()
    await expect(canvas).toHaveAttribute('data-adventure-scene', 'map')
    await expect(canvas).toHaveCount(1)
    expect(await canvas.evaluate((el, old) => el === old, first)).toBe(true)
    await expect(canvas).toHaveAttribute('data-garden-releases', String(i + 1))
    await expect(canvas).toHaveAttribute('data-resource-count', baseline!)
    resources.push(await canvas.getAttribute('data-resource-count'))
    expect(await p.locator('audio').count()).toBe(0)
  }
  console.log('map resources', resources)
  expect(new Set(resources).size).toBe(1)
})
test('touchscreen and mobile garden', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const p = await context.newPage()
  await p.goto(url)
  await button(p, 'Giliranku').tap()
  await p.waitForTimeout(2600)
  await capture(p, 'mobile')
  console.log('mobile', await p.locator('.aw-canvas canvas').getAttribute('data-metrics'))
  await answer(p, false, 'tap')
  await expect(button(p, 'Level berikutnya')).toBeVisible()
  await context.close()
})
