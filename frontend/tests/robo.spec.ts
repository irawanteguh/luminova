import { test, expect, type Page } from '@playwright/test'
import levels from '../../config/robo-rules.json' with { type: 'json' }
import programs from '../../backend/app/Learning/robo-solutions.json' with { type: 'json' }
const path = '/dev/adventure/luna?world=coding-city'
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const dir = '../.local/phase11a/'
for (const mobile of [false, true])
  test('RoboRules journey ' + (mobile ? 'mobile' : 'desktop'), async ({ browser, baseURL }) => {
    test.setTimeout(170000)
    const context = await browser.newContext({
      baseURL,
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 950 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    const p = await context.newPage()
    p.on('pageerror', (err) => console.log(err.message.slice(0, 130)))
    await p.goto(path + '&stage=paket-untuk-robot&play=visual')
    await expect(p.getByText(/Paket untuk Robot sudah/)).toBeVisible()
    await button(p, 'Coding City').click()
    await expect(p.locator('.rr-soon')).toHaveCount(3)
    await button(p, 'RoboRules').click()
    await expect(button(p, '2')).toBeDisabled()
    if (mobile) await button(p, '1').tap()
    else await button(p, '1').press('Enter')
    await expect(p.locator('.rr-editor')).toBeVisible()
    const canvas = p.locator('.aw-canvas canvas')
    for (const [i, program] of programs.entries()) {
      if ([0, 4, 9, 11, 15, 19].includes(i)) {
        if (i) await p.reload()
        await expect(
          p.getByRole('heading', { name: new RegExp('^Level ' + (i + 1) + ' ·') }),
        ).toBeVisible()
        await expect(canvas).toHaveAttribute('data-adventure-scene', 'robo')
        await p.waitForTimeout(850)
        expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        )
        await p.screenshot({
          path: dir + (mobile ? 'mobile' : 'desktop') + '-' + (i + 1) + '.png',
          fullPage: true,
        })
      }
      if (i === 0) {
        for (let j = 0; j < 9; j++)
          if (mobile) await button(p, 'Maju').tap()
          else await button(p, 'Maju').press('Enter')
        await button(p, 'Satu Langkah').click()
        await expect(button(p, 'Maju')).toBeDisabled()
        await button(p, 'Lanjut').click()
        await expect(p.getByRole('heading', { name: /^Level 2 ·/ })).toBeVisible({
          timeout: 20000,
        })
        continue
      }
      if (i === 10 && !mobile) {
        await p.reload()
        await expect(p.getByRole('heading', { name: /^Level 11 ·/ })).toBeVisible()
        await p.getByLabel('Ulangi', { exact: true }).selectOption('9')
        await button(p, 'Ulangi').click()
        await button(p, 'Maju').click()
        await expect(p.locator('.rr-code button')).toHaveText(['Maju', '↻ Ulangi ×9'])
        await button(p, 'Jalankan').click()
        await expect(p.getByRole('heading', { name: /^Level 12 ·/ })).toBeVisible({
          timeout: 30000,
        })
        continue
      }
      if (i === 11 && !mobile) {
        await p.getByLabel('Ulangi', { exact: true }).selectOption('8')
        await button(p, 'Ulangi').click()
        await expect(button(p, 'Jalankan')).toBeDisabled()
        await expect(p.locator('.rr-code button')).toHaveText(['Tambah perintah · Ulangi ×8'])
        for (const op of ['Maju', 'Kanan', 'Maju', 'Kiri']) await button(p, op).click()
        await expect(p.locator('.rr-code button')).toHaveText([
          'Maju',
          'Kanan',
          'Maju',
          'Kiri',
          '↻ Ulangi ×8',
        ])
        await button(p, 'Jalankan').click()
        await expect(p.getByRole('heading', { name: /^Level 13 ·/ })).toBeVisible({
          timeout: 30000,
        })
        continue
      }
      if (i === 19 && !mobile) {
        for (const op of program) {
          if (op === 'end' || op === 'L' || op === 'R' || op === 'A' || op === 'P') continue
          const label: Record<string, string> = {
            B: 'Jika B biru → Kanan',
            O: 'Jika O oranye → Kiri',
            C: 'Jika peti di depan → Dorong',
            S: 'Jika di tombol → Aktifkan',
            M: 'Maju',
          }
          await button(p, label[op]!).click()
        }
        await button(p, 'Jalankan').click()
        await expect(p.getByText(/^Langkah 8\//)).toBeVisible()
        await p.locator('.aw-canvas').screenshot({ path: dir + 'push.png' })
        await expect(p.getByRole('status').filter({ hasText: 'Kita berhasil!' })).toBeVisible({
          timeout: 22000,
        })
        await expect(p.getByText('★ RoboRules', { exact: true })).toBeVisible()
        await p.locator('.aw-canvas').screenshot({ path: dir + 'goal.png' })
        continue
      }
      const result = await p.evaluate(async (program) => {
        const { learningClient } = (await import(
          '/src/features/adventure/learning.ts' as string
        )) as {
          learningClient: typeof import('../src/features/adventure/learning').learningClient
        }
        const c = learningClient('luna', true),
          row = await c.current(),
          q = row!.challenge!
        const out = await c.write(
          row,
          'attempts',
          { challengeId: q.id, sequence: q.sequence, answer: { program } },
          crypto.randomUUID(),
        )
        return [out.best, out.newStar]
      }, program)
      expect(result).toEqual([i + 1, i === 19])
    }
    await p.goto(path + '&stage=robo-rules')
    await expect(p.locator('.rr-earned')).toHaveCount(20)
    await expect(button(p, '1').locator('.rr-earned')).toHaveCount(1)
    await button(p, '1').click()
    await expect(p.locator('.rr-editor')).toBeVisible()
    await p.goto(path.replace('luna', 'sora') + '&stage=robo-rules')
    await expect(button(p, '2')).toBeDisabled()
    await context.close()
  })
test('Lumi falls beyond the star, recovers and celebrates the corrected route', async ({
  page: p,
}) => {
  test.setTimeout(45000)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto(path + '&stage=robo-rules')
  await button(p, '1').click()
  const canvas = p.locator('.aw-canvas canvas')
  for (let i = 0; i < 10; i++) await button(p, 'Maju').click()
  await button(p, 'Jalankan').click()
  await expect(canvas).toHaveAttribute('data-robo-action', 'Fall', { timeout: 10000 })
  await expect(p.locator('.rr-speech')).toBeVisible()
  await expect(p.locator('.rr-speech')).toContainText('jatuh')
  const speech = (await p.locator('.rr-speech').boundingBox())!
  const panel = (await p.locator('.rr-grid .aw-panel').boundingBox())!
  expect(speech.y + speech.height).toBeLessThan(panel.y)
  expect(speech.y).toBeGreaterThan(60)
  await button(p, 'Urungkan').click()
  await button(p, 'Jalankan').click()
  await expect(canvas).toHaveAttribute('data-robo-action', 'Cheer', { timeout: 10000 })
  await expect(p.locator('.rr-speech')).toBeVisible()
  await expect(p.getByText('Kita berhasil!', { exact: true })).toHaveCount(1)
  await expect(p.getByRole('status').filter({ hasText: 'Kita berhasil!' })).toBeVisible()
  await expect(p.getByRole('heading', { name: /^Level 2 ·/ })).toBeVisible({ timeout: 8000 })
  await expect(p.locator('.rr-speech')).toHaveCount(0)
})
test('RoboRules updates the session on selection without interrupting play', async ({
  page: p,
}) => {
  const events: string[] = []
  p.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/events')) events.push(r.postDataJSON().kind)
  })
  await p.goto(path + '&stage=robo-rules')
  await button(p, '1').click()
  await button(p, 'Maju').click()
  await p.waitForTimeout(11500)
  expect(events).toEqual([])
  await button(p, 'Maju').click()
  await button(p, 'Jalankan').click()
  await expect(p.locator('.rr-editor')).toBeVisible()
  await expect(button(p, 'Jeda')).toHaveCount(0)
  await expect(p.locator('.rr-speech')).toBeVisible()
  await p.locator('.rr-title').getByRole('button', { name: 'Kembali' }).click()
  await button(p, '1').click()
  await expect(button(p, 'Maju')).toBeEnabled()
  expect(events).toEqual(['heartbeat'])
})
test('RoboRules fallback and reset', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await p.goto(path + '&stage=robo-rules')
  await button(p, '1').press('Enter')
  await expect(p.getByRole('gridcell')).toHaveCount(100)
  await button(p, 'Maju').press('Enter')
  await button(p, 'Jalankan').press('Enter')
  await expect(p.getByText(/Tambah blok agar/)).toBeVisible()
  await button(p, 'Reset').click()
  await expect(p.locator('.rr-code [data-command-index="0"]')).toBeVisible()
  await button(p, 'Urungkan').click()
  await expect(button(p, 'Jalankan')).toBeDisabled()
})

for (const width of [390, 1280]) {
  test('Coding City carousel ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto(path)
    const row = page.locator('.aw-track')
    const games = row.locator('[data-game]')
    await expect(games).toHaveCount(4)
    await expect(row.locator('button:disabled')).toHaveCount(3)
    await expect(row).toHaveCSS('scrollbar-width', 'none')
    const centered = async (index: number) => {
      await expect
        .poll(() =>
          games.nth(index).evaluate((el) => {
            const card = el.getBoundingClientRect()
            return Math.abs(card.x + card.width / 2 - window.innerWidth / 2)
          }),
        )
        .toBeLessThan(1.5)
    }
    await centered(1)
    await button(page, 'Game sebelumnya').click()
    await centered(0)
    for (let i = 1; i <= 3; i++) {
      await button(page, 'Game berikutnya').click()
      await centered(i)
    }
    await button(page, 'Kembali ke peta').click()
    await expect(button(page, 'Coding City Portal tersedia')).toBeFocused()
    await button(page, 'Coding City Portal tersedia').click()
    await centered(1)
    await button(page, 'RoboRules').click()
    await expect(button(page, '1')).toBeEnabled()
  })
}

test('level models keep earned, playable and locked states without hover', async ({ page }) => {
  await page.route('**/learning-sessions/current', (route) =>
    route.fulfill({ json: { data: { roboBest: 4 } } }),
  )
  await page.goto(path + '&stage=robo-rules')
  const stops = page.locator('.rr-levels')
  await expect(stops.locator('.rr-earned')).toHaveCount(4)
  await expect(button(page, '5')).toHaveAttribute('aria-current', 'step')
  await expect(stops.locator('.rr-locked')).toHaveCount(15)
  await expect(button(page, '6')).toBeDisabled()
  await expect
    .poll(() =>
      stops
        .locator('img')
        .evaluateAll(
          (images) =>
            images.filter((i) => i instanceof HTMLImageElement && i.naturalWidth > 0).length,
        ),
    )
    .toBe(20)
  const first = button(page, '1')
  const before = await first.screenshot()
  await first.hover()
  expect((await first.screenshot()).equals(before)).toBe(true)
  await first.focus()
  await page.keyboard.press('Tab')
  await expect(button(page, '2')).toBeFocused()
  await expect(button(page, '2')).not.toHaveCSS('outline-style', 'none')
})

test('all 20 RoboRules levels follow a continuous winding path', async ({ page }) => {
  await page.goto(path + '&stage=robo-rules')
  const discs = page.locator('.rr-disc')
  await expect(discs).toHaveCount(20)
  for (const width of [1280, 721, 390, 320]) {
    await page.setViewportSize({ width, height: 800 })
    const columns = width > 720 ? 5 : 2
    const points = await discs.evaluateAll((items) =>
      items.map((item) => {
        const { x, y } = item.getBoundingClientRect()
        return { x, y }
      }),
    )
    for (let i = 1; i < points.length; i++) {
      const current = points[i]!,
        previous = points[i - 1]!
      if (i % columns === 0) {
        expect(current.y).toBeGreaterThan(previous.y)
        expect(current.x).toBeCloseTo(previous.x, 0)
      } else {
        expect(current.y).toBeCloseTo(previous.y, 0)
        expect(Math.sign(current.x - previous.x)).toBe(Math.floor(i / columns) % 2 ? -1 : 1)
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
  }
})

test('mobile program follows the latest command and keeps Lumi visible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(path + '&stage=robo-rules')
  await button(page, '1').click()
  for (let i = 0; i < 9; i++) await button(page, 'Maju').click()
  await expect(page.locator('.rr-editor legend')).toContainText('· 9')
  await expect(page.locator('.rr-code [data-command-index="8"]')).toBeInViewport({ ratio: 0.95 })
  await expect(button(page, 'Jalankan')).toBeInViewport({ ratio: 0.95 })
  await expect(page.locator('.aw-canvas canvas')).toHaveAttribute('data-adventure-scene', 'robo')
  await button(page, 'Urungkan').click()
  await expect(page.locator('.rr-editor legend')).toContainText('· 8')
})

test('Lumi walks, turns to ask for help and clears the speech on reset', async ({ page }) => {
  await page.goto(path + '&stage=robo-rules')
  await button(page, '1').click()
  const canvas = page.locator('.aw-canvas canvas')
  await expect(canvas).toHaveAttribute('data-adventure-scene', 'robo')
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 })
    await expect
      .poll(async () => Math.round((await canvas.boundingBox())?.width ?? 0))
      .toBe(width)
    await expect.poll(async () => Math.round((await canvas.boundingBox())?.height ?? 0)).toBe(800)
    await button(page, 'Maju').click()
    await button(page, 'Jalankan').click()
    await expect(canvas).toHaveAttribute('data-robo-action', 'Walk')
    const bubble = page.locator('.rr-speech')
    await expect(bubble).toBeVisible()
    await expect(bubble).toContainText('kurang langkah')
    await expect(canvas).toHaveAttribute('data-robo-action', 'Thinking')
    const rect = (await bubble.boundingBox())!
    const panel = (await page.locator('.rr-grid .aw-panel').boundingBox())!
    expect(rect.x).toBeGreaterThan(0)
    expect(rect.y).toBeGreaterThan(60)
    expect(rect.x + rect.width <= panel.x || rect.y + rect.height <= panel.y).toBe(true)
    await button(page, 'Reset').click()
    await expect(bubble).toHaveCount(0)
    await expect(canvas).toHaveAttribute('data-robo-action', 'Idle')
  }
})

test('all RoboRules close-ups face Lumi at eye level', async ({ page }) => {
  await page.goto(path)
  const failures = await page.evaluate(
    async ({ levels, programs }) => {
      const { roboScene } = (await import(
        '/src/features/adventure/roboScene.ts' as string
      )) as typeof import('../src/features/adventure/roboScene')
      const { initial, simulate } = (await import(
        '/src/features/adventure/robo.ts' as string
      )) as typeof import('../src/features/adventure/robo')
      const area = { width: 800, height: 640, left: 0, top: 0 }
      const failures: string[] = []
      for (const [i, arena] of levels.entries()) {
        const board = roboScene(arena)
        const direction = board.camera.position.clone()
        const forward = direction.clone()
        const solved = simulate(arena, programs[i]!).at(-1)!
        for (const reason of ['win', 'short', 'edge', 'hole']) {
          const start = initial(arena)
          board.update(start, area, area, 0, 0, false)
          const frame = reason === 'win' ? solved : { ...start, index: 0, reason }
          board.update(frame, area, area, 0, 0, false)
          board.update(frame, area, area, 2, 2, false)
          board.camera.getWorldDirection(direction)
          board.pawn.getWorldDirection(forward)
          if (Math.abs(direction.y) > 1e-6 || direction.dot(forward) > -0.9999)
            failures.push(i + 1 + ' ' + reason)
        }
        board.dispose()
      }
      return failures
    },
    { levels, programs },
  )
  expect(failures).toEqual([])
})

test('level 8 switch supports Lumi, opens the gate and resets', async ({ page }) => {
  await page.goto(path)
  const states = await page.evaluate(
    async ({ arena, program }) => {
      const { roboScene } = (await import(
        '/src/features/adventure/roboScene.ts' as string
      )) as typeof import('../src/features/adventure/roboScene')
      const { initial, simulate, previewRoute } = (await import(
        '/src/features/adventure/robo.ts' as string
      )) as typeof import('../src/features/adventure/robo')
      const board = roboScene(arena)
      const area = { width: 800, height: 640, left: 0, top: 0 }
      const trace = simulate(arena, program)
      const pad = board.scene.getObjectByName('switch-24')!
      const start = initial(arena)
      const guide = previewRoute(arena, program.slice(0, 10))
      board.update(start, area, area, 0, 0, true, previewRoute(arena, program.slice(0, 7)))
      if (pad.scale.y !== 1) throw new Error('Switch pressed before activation')
      board.update(start, area, area, 0.02, 0.02, false, guide)
      if (!(pad.scale.y < 1 && pad.scale.y > 0.25)) throw new Error('Missing press animation')
      board.update(start, area, area, 1, 0, true, guide)
      if (Number(pad.scale.y) !== 0.25 || start.grid[24] !== 'S')
        throw new Error('Invalid preview')
      board.update(start, area, area, 2, 0, true)
      if (pad.scale.y !== 1) throw new Error('Switch stayed down without help')
      board.update(trace[6]!, area, area, 3, 0, true, guide)
      if (pad.scale.y !== 1) throw new Error('Preview pressed the switch early during play')
      const blocked = simulate(arena, 'M M M M R M M M'.split(' ')).at(-1)!
      const motion = board.update(blocked, area, area, 0, 0, true)
      if (!motion.portrait || !motion.puzzled || blocked.pos !== 24)
        throw new Error('Expected a puzzled close-up on the unpressed switch')
      const samples = []
      for (const frame of [initial(arena), ...trace, initial(arena)]) {
        board.update(frame, area, area, 0, 0, true)
        if (frame.pos === 24 || frame.pos === 54 || frame.index < 0)
          samples.push([
            frame.pos,
            frame.grid[54],
            Math.round(board.pawn.parent!.position.y * 1000),
          ])
      }
      board.dispose()
      return samples
    },
    { arena: levels[7]!, program: programs[7]! },
  )
  expect(states).toEqual([
    [0, 'D', 0],
    [24, 'D', 130],
    [24, 'D', 130],
    [24, 'd', 33],
    [54, 'd', 0],
    [54, 'd', 0],
    [0, 'D', 0],
  ])
})

test('help lowers only linked gates on every switch level', async ({ page }) => {
  await page.goto(path)
  await page.evaluate(
    async ({ levels, programs }) => {
      const { roboScene } = (await import(
        '/src/features/adventure/roboScene.ts' as string
      )) as typeof import('../src/features/adventure/roboScene')
      const { initial, previewRoute } = (await import(
        '/src/features/adventure/robo.ts' as string
      )) as typeof import('../src/features/adventure/robo')
      const area = { width: 800, height: 640, left: 0, top: 0 }
      for (const [i, arena] of levels.entries()) {
        if (!arena.links.length) continue
        const board = roboScene(arena)
        const start = initial(arena)
        const program = programs[i]!
        const first = previewRoute(arena, program.slice(0, program.indexOf('A') + 2))
        const gates = arena.links.map((link) => board.scene.getObjectByName('gate-' + link.gate)!)
        board.update(start, area, area, 0, 0, true)
        board.update(start, area, area, 0.02, 0.02, false, first)
        if (!(gates[0]!.scale.y > 0 && gates[0]!.scale.y < 1))
          throw new Error('Missing gate animation')
        board.update(start, area, area, 1, 0, true, first)
        if (gates.some((gate, j) => gate.visible !== j > 0))
          throw new Error('Wrong gate on level ' + (i + 1))
        board.update(start, area, area, 2, 0, true, previewRoute(arena, program))
        if (gates.some((gate) => gate.visible)) throw new Error('Gate still closed')
        board.update(start, area, area, 3, 0, true)
        if (gates.some((gate) => !gate.visible || gate.scale.y !== 1))
          throw new Error('Gate not restored')
        board.dispose()
      }
    },
    { levels, programs },
  )
})

test('RoboRules direct play never renders the old garden while the arena loads or advances', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path + '&stage=robo-rules')
  await button(page, '1').click()
  await expect(page.locator('.rr-editor')).toBeVisible()
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(
    '**/learning-sessions/current',
    async (route) => {
      await gate
      await route.continue()
    },
    { times: 1 },
  )
  await page.reload({ waitUntil: 'domcontentloaded' })
  try {
    await expect(page.getByText('Memuat arena RoboRules…')).toBeVisible()
    await expect(page.locator('.rr-grid')).toHaveCount(1)
    await expect(
      page.locator('.rr-grid .aw-stage img, .rr-grid canvas, .aw-islands'),
    ).toHaveCount(0)
  } finally {
    release()
  }
  const canvas = page.locator('.aw-canvas canvas')
  await expect(canvas).toHaveAttribute('data-adventure-scene', 'robo')
  await page.evaluate(() => {
    document.body.dataset.oldRoboView = '0'
    const observer = new MutationObserver(() => {
      if (
        document.querySelector(
          '.rr-grid [data-adventure-scene="garden"], .rr-grid [data-adventure-scene="map"], .rr-grid .aw-stage img',
        )
      )
        document.body.dataset.oldRoboView = '1'
    })
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-adventure-scene'],
    })
  })
  for (let i = 0; i < 9; i++) await button(page, 'Maju').click()
  await button(page, 'Jalankan').click()
  await expect(page.getByRole('heading', { name: /^Level 2 ·/ })).toBeVisible({ timeout: 20000 })
  await expect(canvas).toHaveAttribute('data-adventure-scene', 'robo')
  await expect(page.locator('body')).toHaveAttribute('data-old-robo-view', '0')
})
