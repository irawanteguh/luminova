import { test, expect, type Page } from '@playwright/test'
import bank from '../../backend/app/Learning/math-cards.json' with { type: 'json' }
import extras from '../../backend/app/Learning/math-battle-extra.json' with { type: 'json' }
const url = '/dev/adventure/luna?world=math-mountain&stage=math-battle'
const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
async function match(page: Page, index: number, level = 1, touch = false) {
  const team = page.locator('.mb-team').nth(index)
  const card = team.locator('.mb-column').first().locator('button:enabled').first()
  const text = await card.locator('span').textContent()
  const answer = [...bank[level - 1]!, ...extras[level - 1]!].find(([q]) => q === text)![1]!
  const right = team
    .locator('.mb-column')
    .last()
    .getByRole('button', { name: answer, exact: true })
  if (touch) {
    await card.tap()
    await right.tap()
  } else {
    await card.click()
    await right.click()
  }
}
test('Battle requires two profiles and rejects a direct play link for one', async ({ page }) => {
  await page.goto(url.replace('/luna', '/preview') + '&play=battle')
  await expect(page.getByText(/Baru ada 1 profil/)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ke Ruang Keluarga' })).toHaveAttribute(
    'href',
    '/keluarga',
  )
  await expect(page.locator('.mb-cards,.rr-levels')).toHaveCount(0)
})
test('Battle plays two independent boards through all rounds without touching Single', async ({
  page,
}) => {
  test.setTimeout(65000)
  const errors: string[] = [],
    writes: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('learning-sessions')) writes.push(r.method())
  })
  await page.goto(url)
  await expect(page.locator('.rr-levels button:enabled')).toHaveCount(20)
  await btn(page, 'Level 1').click()
  await expect(page.getByRole('checkbox')).not.toBeChecked()
  await btn(page, 'Mulai Battle').click()
  await expect(page.locator('canvas[data-battle=ready]')).toHaveCount(1)
  const teams = page.locator('.mb-team')
  await expect(teams).toHaveCount(2)
  for (const i of [0, 1, 2]) {
    await expect(page.locator('.mb-title')).toContainText('Ronde ' + (i + 1) + '/3')
    // The winner of the last round is not necessarily the match winner.
    const first = i === 2 ? 1 : 0,
      second = 1 - first
    const blue = teams.nth(first)
    const question = blue.locator('.mb-column').first().getByRole('button').first()
    await question.press('Enter')
    const q = await question.innerText()
    const key = [...bank[0]!, ...extras[0]!].find(([text]) => text === q)![1]
    const wrong = blue
      .locator('.mb-column')
      .last()
      .getByRole('button')
      .filter({ hasNotText: new RegExp('^' + key + '$') })
      .first()
    await wrong.click()
    await expect(blue.getByText('Coba lagi!')).toBeVisible()
    await question.click()
    await match(page, second)
    await expect(blue.locator('[data-paired=true]')).toHaveCount(0)
    for (let n = 0; n < 5; n++) {
      await match(page, first)
      if (n < 4) await expect(blue.locator('.mb-cards>svg path')).toHaveCount(n + 1)
    }
    if (i < 2) {
      await expect(page.locator('.mb-results h2')).toHaveText('Luna menang!')
      await expect(page.locator('.mb-finale')).toHaveCount(0)
      await btn(page, 'Ronde berikutnya').click()
    }
  }
  await expect(page.locator('.mb-finale')).toBeVisible()
  await expect(page.locator('.mb-results,.mb-tools,.mb-versus')).toHaveCount(0)
  await expect(page.locator('.mb-game button')).toHaveText(['Peta level', 'Main kembali'])
  await expect(page.locator('.mb-finale')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(page.locator('.mb-finale button').first()).toHaveCSS(
    'background-color',
    'rgba(0, 0, 0, 0)',
  )
  await expect(page.locator('.mb-summary')).toContainText('Luna · 2')
  const arena = page.locator('canvas[data-battle=ready]')
  await expect(arena).toHaveAttribute('data-expressions', 'Merayakan,Murung')
  await expect(page.locator('.mb-finale')).toHaveCount(1)
  await expect(arena).toHaveAttribute('data-expressions', 'Merayakan,Semangat')
  await page.reload()
  await expect(page.locator('.mb-summary')).toContainText('Sora · 1')
  await expect(arena).toHaveAttribute('data-expressions', 'Merayakan,Murung')
  await btn(page, 'Main kembali').click()
  await expect(arena).not.toHaveAttribute('data-expressions')
  await expect(page.locator('.mb-title')).toContainText('Ronde 1/3')
  await btn(page, 'Menu Battle').click()
  await btn(page, 'Kembali ke level').click()
  await btn(page, 'Keluar').click()
  await expect(btn(page, 'Level 20')).toBeEnabled()
  expect(writes).toEqual([])
  expect(errors).toEqual([])
})
test('Battle touch, no WebGL, 7 rounds and 15 comparisons on mobile', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(65000)
  const page = await browser.newPage({
    baseURL,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(get, this, [type, ...args])
      },
    })
  })
  await page.goto(url)
  await btn(page, 'Level 20').tap()
  await btn(page, '7').tap()
  await btn(page, '15').tap()
  await page.getByRole('checkbox').check()
  await btn(page, 'Mulai Battle').tap()
  await expect(page.locator('.mb-banner .mb-round')).toContainText(['Ronde 1/7', 'Ronde 1/7'])
  await expect(page.locator('.mb-round strong')).toHaveText([/^(3:00|2:5\d)$/, /^(3:00|2:5\d)$/])
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.mb-cards button')).toHaveCount(20)
  for (let i = 0; i < 15; i++) {
    await match(page, 1, 20, true)
    if (i < 14) await expect(page.locator('.mb-progress').nth(1)).toContainText(i + 1 + '/15')
  }
  await expect(page.locator('.mb-results h2')).toHaveText(['Sora menang!', 'Sora menang!'])
  await btn(page, 'Ronde berikutnya').last().tap()
  await expect(page.locator('.mb-round')).toContainText(['Ronde 2/7', 'Ronde 2/7'])
  await page.close()
})

test('Battle faces both touch players and keeps matches when the device turns', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 1180, height: 820 },
  })
  await page.goto(url)
  await btn(page, 'Level 1').tap()
  await expect(btn(page, 'Berhadapan')).toHaveAttribute('aria-pressed', 'true')
  await btn(page, 'Mulai Battle').tap()
  await expect(page.locator('canvas[data-battle=ready]')).toHaveCount(1)
  await match(page, 0, 1, true)
  for (const [width, height] of [
    [1180, 820],
    [820, 1180],
    [390, 844],
    [844, 390],
    [568, 320],
  ] as const) {
    await page.setViewportSize({ width, height })
    const teams = page.locator('.mb-team')
    for (let index = 0; index < 2; index++) {
      const cards = teams.nth(index).locator('.mb-cards button')
      const q = (await cards.first().boundingBox())!
      const a = (await cards.nth(5).boundingBox())!
      if (width > height) {
        expect(index ? q.x > width / 2 : q.x < width / 2).toBe(true)
        expect(index ? q.y > a.y : q.y < a.y).toBe(true)
      } else {
        expect(index ? q.y > height / 2 : q.y < height / 2).toBe(true)
        expect(index ? q.x < a.x : q.x > a.x).toBe(true)
      }
      expect(Math.min(q.width, q.height)).toBeGreaterThanOrEqual(27)
    }
    await expect(teams.first().locator('.mb-cards > svg path')).toHaveCount(1)
    await expect(teams.first().locator('.mb-progress')).toContainText('1/5')
  }
  await match(page, 1, 1, true)
  await expect(page.locator('.mb-progress').last()).toContainText('1/5')
  await expect(page.locator('.aw-hud')).toBeHidden()
  await expect(page.locator('.mb-tools button')).toHaveCount(1)
  await btn(page, 'Menu Battle').tap()
  await btn(page, 'Suara').tap()
  await expect(btn(page, 'Suara')).toHaveAttribute('aria-pressed', 'false')
  await btn(page, 'Pengaturan').tap()
  await expect(btn(page, 'English')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.mb-progress').first()).toContainText('1/5')
  await btn(page, 'Menu Battle').tap()
  await btn(page, 'Kembali ke level').tap()
  await btn(page, 'Keluar').tap()
  await btn(page, 'Level 1').tap()
  await btn(page, 'Berdampingan').tap()
  await btn(page, 'Mulai Battle').tap()
  await expect(page.locator('.mb-title')).toBeVisible()
  await expect(page.locator('.mb-game')).toHaveAttribute('data-facing', 'false')
  await page.close()
})

test('A restored Battle tie gives both seats the same reduced-motion portrait', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/dev/children/luna/math-battle', async (route) => {
    if (route.request().method() !== 'GET') return route.continue()
    const response = await route.fetch()
    const json = await response.json()
    json.data.game = {
      id: 'tie',
      host: 'luna',
      opponent: 'sora',
      level: 1,
      round: 3,
      rounds: 3,
      questions: 5,
      timed: true,
      deadline: null,
      wins: [1, 1],
      scores: [2, 2],
      status: 'done',
      decks: [],
    }
    await route.fulfill({ response, json })
  })
  await page.goto(url + '&play=battle&seats=face')
  await expect(page.locator('canvas[data-battle=ready]')).toHaveAttribute(
    'data-expressions',
    'Senyum lebar,Senyum lebar',
  )
  await expect(page.locator('.mb-summary')).toContainText('Seri!')
  await expect(page.locator('.mb-finale button')).toHaveText([
    'Peta level',
    'Main kembali',
    'Peta level',
    'Main kembali',
  ])
  for (const [width, height] of [
    [1024, 768],
    [390, 844],
    [568, 320],
  ] as const) {
    await page.setViewportSize({ width, height })
    await expect
      .poll(() =>
        page
          .locator('.mb-finale')
          .evaluateAll((panels) =>
            panels.every(
              (panel) =>
                panel.scrollHeight <= panel.clientHeight + 1 &&
                panel.scrollWidth <= panel.clientWidth + 1,
            ),
          ),
      )
      .toBe(true)
  }
})

test('two concurrent touches select and match independently on both boards', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 1180, height: 820 },
  })
  try {
    const page = await context.newPage()
    await page.goto(url)
    await btn(page, 'Level 1').tap()
    await btn(page, 'Mulai Battle').tap()
    const teams = page.locator('.mb-team')
    const questions = [0, 1].map((i) =>
      teams.nth(i).locator('.mb-column').first().locator('button').first(),
    )
    const answers = await Promise.all(
      questions.map(async (q, i) => {
        const text = await q.locator('span').textContent()
        const answer = [...bank[0]!, ...extras[0]!].find(([prompt]) => prompt === text)![1]!
        return teams
          .nth(i)
          .locator('.mb-column')
          .last()
          .getByRole('button', { name: answer, exact: true })
      }),
    )
    const cdp = await context.newCDPSession(page)
    for (const cards of [questions, answers]) {
      const points = await Promise.all(
        cards.map(async (card, id) => {
          const box = (await card.boundingBox())!
          return { id, x: box.x + box.width / 2, y: box.y + box.height / 2 }
        }),
      )
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      if (cards === questions)
        for (const card of cards) await expect(card).toHaveAttribute('aria-pressed', 'true')
    }
    for (const progress of await page.locator('.mb-progress').all())
      await expect(progress).toContainText('1/5')
  } finally {
    await context.close()
  }
})
