import { expect, test, type Page } from '@playwright/test'
import extras from '../../backend/app/Learning/math-battle-extra.json' with { type: 'json' }
import bank from '../../backend/app/Learning/math-cards.json' with { type: 'json' }

const path = '/dev/adventure/luna?world=math-mountain&stage=math-single'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function solve(page: Page, level: number, retry = false) {
  const deck = page.locator('.ms-left .ms-card')
  for (let i = 0; i < 5; i++) {
    const card = deck.nth(i)
    const question = await card.locator('span').textContent()
    const answer = [...bank[level - 1]!, ...extras[level - 1]!].find(([q]) => q === question)![1]!
    if (retry && !i) {
      await card.press('Enter')
      const wrong = (await page.locator('.ms-right .ms-card span').allTextContents()).find(
        (text) => text !== answer,
      )!
      await button(page, wrong).press('Enter')
      await expect(page.locator('.ms-message')).toHaveText('Coba lagi, yuk!')
      await expect(page.locator('.ms-card:disabled')).toHaveCount(0)
      await button(page, answer).press('Enter')
    } else if (i % 2) {
      await button(page, answer).click()
      await card.click()
    } else {
      await card.click()
      await button(page, answer).click()
    }
    await expect(page.locator('.ms-card[data-state="paired"]')).toHaveCount(2 * (i + 1))
    await expect(page.locator('.ms-lines g[data-state="paired"]')).toHaveCount(i + 1)
  }
}

test('Math Single matches both ways, restores a round, unlocks and replays', async ({ page }) => {
  test.setTimeout(100000)
  const board = page.locator('.ms-board')
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto(path)
  await button(page, 'Level 1').press('Enter')
  await expect(page.locator('canvas[data-adventure-scene="math"]')).toHaveCount(1)
  await expect(board).toHaveAttribute('data-round', '1')
  await expect(page.locator('.ms-card')).toHaveCount(10)
  await page.route(
    '**/learning-sessions/*/attempts',
    (route) => route.fulfill({ status: 429, headers: { 'Retry-After': '1' } }),
    { times: 1 },
  )
  await solve(page, 1, true)
  await expect(board).toHaveAttribute('data-round', '2')
  await expect(page.locator('.ms-lines')).toHaveCount(0)
  await page.reload()
  await expect(board).toHaveAttribute('data-round', '2')
  await expect(page.locator('.ms-score i[data-lit="true"]')).toHaveCount(5)
  await page.setViewportSize({ width: 390, height: 844 })
  await solve(page, 1)
  await expect(board).toHaveAttribute('data-level', '2')
  await button(page, 'Kembali ke level').click()
  await expect(page.locator('.rr-earned')).toHaveCount(0)
  await expect(button(page, 'Level 2')).toBeEnabled()
  await expect(button(page, 'Level 3')).toBeDisabled()
  await button(page, 'Level 1').click()
  await expect(board).toHaveAttribute('data-level', '1')
  await expect(board).toHaveAttribute('data-round', '1')
  await button(page, 'Kembali ke level').click()
  await button(page, 'Level 2').click()
  await expect(board).toHaveAttribute('data-level', '2')
  expect(errors).toEqual([])
})

test('Math Single long labels fit and comparison level finishes on the map', async ({ page }) => {
  test.setTimeout(95000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(path)
  const session = page.waitForResponse(
    (r) => r.request().method() === 'POST' && r.url().endsWith('/learning-sessions'),
  )
  await button(page, 'Level 1').click()
  const url = (await session).url()
  const board = page.locator('.ms-board')
  // Move through real synthetic batches with the same server contract as individual taps.
  for (const level of [3, 6, 14, 17, 19, 20]) {
    await page.evaluate(
      async ({ bank, level, url }) => {
        for (;;) {
          const { data: row } = await (await fetch(url + '/current')).json()
          const q = row.challenge
          if (q.levelId === level) break
          if (q.levelId > level) throw Error('Unexpected level')
          const pairs: Record<string, string> = {}
          for (const { id, text } of q.questions) {
            const result = bank[q.levelId - 1]!.find(([question]) => question === text.id)![1]
            pairs[id] = q.answers.find((a: { text: { id: string } }) => a.text.id === result).id
          }
          const res = await fetch(url + '/' + row.id + '/attempts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-Token': row.csrf,
              'Idempotency-Key': crypto.randomUUID(),
              'If-Match': '"' + row.version + '"',
            },
            body: JSON.stringify({ challengeId: q.id, sequence: q.sequence, answer: { pairs } }),
          })
          if (!res.ok || (await res.json()).data.outcome !== 'correct')
            throw Error('Batch ' + q.levelId + ' failed ' + res.status)
        }
      },
      { bank, level, url },
    )
    await page.reload()
    await expect(board).toHaveAttribute('data-level', String(level))
    await expect(button(page, 'Kembali ke level')).toBeInViewport()
    await expect(page.locator('.ms-card')).toHaveCount(10)
    expect(
      await page.locator('.ms-card span').evaluateAll((nodes) =>
        nodes
          .filter((node) => {
            const rect = node.getBoundingClientRect(),
              box = node.parentElement!.getBoundingClientRect()
            return (
              rect.width > box.width + 1 ||
              rect.height > box.height + 1 ||
              rect.bottom > innerHeight ||
              rect.left < 0 ||
              rect.right > innerWidth
            )
          })
          .map((el) => el.textContent),
      ),
    ).toEqual([])
  }
  await solve(page, 20)
  await expect(board).toHaveAttribute('data-round', '2')
  await solve(page, 20)
  await button(page, 'Peta level').click()
  await page.reload()
  await expect(page.locator('.rr-earned')).toHaveCount(20)
  await expect(page.locator('.rr-locked')).toHaveCount(0)
})

test('Math Single accepts touch in English without WebGL', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (kind: string, ...args: unknown[]) {
        return kind === 'webgl2' ? null : Reflect.apply(original, this, [kind, ...args])
      },
    })
  })
  await page.goto(path)
  await button(page, 'Pengaturan').tap()
  await button(page, 'English').tap()
  await page.keyboard.press('Escape')
  await button(page, 'Level 1').tap()
  await expect(page.locator('.ms-heading h2')).toContainText('Addition to 20')
  await expect(page.locator('canvas')).toHaveCount(0)
  const question = page.locator('.ms-left .ms-card').first()
  const label = await question.innerText()
  await question.tap()
  await button(page, bank[0]!.find(([q]) => q === label)![1]!).tap()
  await expect(page.locator('.ms-message')).toHaveText('Great match!')
  await button(page, 'Back to levels').tap()
  await expect(button(page, 'Level 2')).toBeDisabled()
  await page.close()
})

test('Math Single keeps every line and accepts more pairs during a slow check', async ({
  page,
}) => {
  await page.goto(path)
  await button(page, 'Level 1').click()
  await expect(page.locator('.ms-left .ms-card')).toHaveCount(5)
  const questions = await page.locator('.ms-left .ms-card span').allTextContents()
  const keys = new Map(bank[0]!.map(([question, answer]) => [question!, answer!] as const))
  const pick = async (index: number, answer = index) => {
    await button(page, questions[index]!).click()
    await button(page, keys.get(questions[answer]!)!).click()
  }
  const matches = page.locator('.ms-lines g[data-state="paired"]')
  let reads = 0
  page.on('request', (request) => {
    if (request.url().endsWith('/learning-sessions/current')) reads++
  })
  let resume!: () => void
  const gate = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route(
    '**/learning-sessions/*/attempts',
    async (route) => {
      await gate
      await route.continue()
    },
    { times: 1 },
  )
  try {
    await pick(0)
    await expect(page.locator('.ms-lines g[data-state="pending"]')).toHaveCount(1, {
      timeout: 1500,
    })
    await pick(1)
    await expect(page.locator('.ms-card[data-state="pending"]')).toHaveCount(4)
    await button(page, questions[2]!).click()
  } finally {
    resume()
  }
  await expect(matches).toHaveCount(2)
  await expect(button(page, questions[2]!)).toHaveAttribute('aria-pressed', 'true')
  await button(page, keys.get(questions[3]!)!).click()
  await expect(page.locator('.ms-message')).toHaveText('Coba lagi, yuk!')
  await expect(matches).toHaveCount(2)
  await button(page, keys.get(questions[2]!)!).click()
  await expect(matches).toHaveCount(3)
  await page.setViewportSize({ width: 390, height: 844 })
  await pick(3)
  await expect(matches).toHaveCount(4)
  await expect(page.locator('.ms-lines g:first-child')).toHaveAttribute('data-left', 'q0')
  expect(reads).toBe(0)
})

test('two wrong answers persist through reload, show a hint and replace only that question', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path)
  await button(page, 'Level 1').click()
  const cards = page.locator('.ms-left .ms-card')
  await expect(cards).toHaveCount(5)
  const names = await cards.locator('span').allTextContents()
  const key = new Map(bank[0]!.map(([q, a]) => [q!, a!] as const))
  await cards.nth(0).click()
  await button(page, key.get(names[0]!)!).click()
  await expect(cards.nth(0)).toBeDisabled()
  const wrong = page
    .locator('.ms-right .ms-card:enabled')
    .filter({ hasNotText: new RegExp('^' + key.get(names[1]!) + '$') })
    .first()
  await cards.nth(1).click()
  await wrong.click()
  await expect(page.getByText('Coba lagi, yuk!')).toBeVisible()
  await page.reload()
  await expect(cards.nth(0)).toBeDisabled()
  await expect(cards.nth(1)).toHaveText(names[1]!)
  await cards.nth(1).click()
  await wrong.click()
  await expect(page.getByText(/Ada soal pengganti/)).toBeVisible()
  await expect(cards.nth(1)).not.toHaveText(names[1]!)
  const replacement = await cards.nth(1).locator('span').innerText()
  await expect(cards.nth(0)).toBeDisabled()
  await page.reload()
  await expect(cards.nth(1)).toHaveText(replacement)
  await expect(page.getByText(/Ada soal pengganti/)).toBeVisible()
  await expect(cards.nth(0)).toBeDisabled()
  const solutions = new Map([...bank[0]!, ...extras[0]!].map(([q, a]) => [q!, a!] as const))
  for (let i = 1; i < 5; i++) {
    const text = (await cards.nth(i).locator('span').textContent())!
    await cards.nth(i).click()
    await button(page, solutions.get(text)!).click()
    if (i < 4) await expect(cards.nth(i)).toBeDisabled()
  }
  await expect(page.locator('.ms-board')).toHaveAttribute('data-round', '2')
  await solve(page, 1)
  await expect(page.locator('.ms-board')).toHaveAttribute('data-level', '2')
  await button(page, 'Kembali ke level').click()
  await expect(page.locator('.rr-earned')).toHaveCount(0)
  await button(page, 'Level 1').click()
  await solve(page, 1)
  await expect(page.locator('.ms-board')).toHaveAttribute('data-round', '2')
  await solve(page, 1)
  await button(page, 'Peta level').click()
  await expect(page.locator('.rr-earned')).toHaveCount(1)
})
