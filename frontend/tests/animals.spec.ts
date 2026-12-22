import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const favorites: Record<string, string> = {
  rabbit: 'Wortel',
  monkey: 'Pisang',
  squirrel: 'Kacang',
  cat: 'Ikan',
  dog: 'Biskuit tulang',
}
const direct = '/dev/adventure/luna?world=animals&stage=animal-picnic'

test('Animals opens from Preschool, restores rounds, and unlocks level 2', async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/dev/adventure/luna?group=preschool&focus=animals')
  await page.locator('.aw-island').last().press('Enter')
  await page.getByRole('button', { name: /Piknik Hewan.*Pratinjau/ }).click()
  await expect(page.locator('.ap-levels button')).toHaveCount(20)
  await expect(page.getByRole('button', { name: 'Level 2', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Level 1', exact: true }).press('Enter')
  const game = page.locator('.ap-game')
  await expect(game).toHaveAttribute('data-round', '1')
  await expect(page.locator('.ap-plate')).toHaveCount(4)
  const canvas = page.locator('.ap-game canvas[data-picnic=ready]')
  await expect(canvas).toBeVisible()
  await page.screenshot({ path: info.outputPath('picnic-rabbit.png') })
  await expect(canvas).toHaveAttribute('data-metrics', /"calls":[1-9]/)
  await info.attach('picnic-frame', {
    body: (await canvas.getAttribute('data-metrics'))!,
    contentType: 'application/json',
  })
  // Dragging onto grass must not trigger the single-guest tap shortcut.
  const carrot = page.locator('.ap-plate[data-food=carrot]')
  const bowl = page.locator('.ap-bowl')
  await carrot.dragTo(page.locator('.ap-game'), { targetPosition: { x: 80, y: 420 } })
  await expect(carrot).toHaveAttribute('data-lifted', 'false')
  await expect(game).toHaveAttribute('data-round', '1')
  await page.getByRole('button', { name: 'Keju', exact: true }).dragTo(bowl)
  await expect(page.getByRole('status').filter({ hasText: 'Coba yang sesuai' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('animals-desktop.png') })
  const axe = await new AxeBuilder({ page }).include('.ap-grid').analyze()
  expect(axe.violations.map((v) => v.id)).toEqual([])
  for (let i = 1; i <= 5; i++) {
    await expect(game).toHaveAttribute('data-round', String(i))
    const animal = (await page.locator('.ap-bowl').getAttribute('data-animal'))!
    const food = page.getByRole('button', { name: favorites[animal]!, exact: true })
    if (i === 1) {
      const from = (await food.boundingBox())!,
        to = (await bowl.boundingBox())!
      await page.mouse.move(from.x + from.width / 2, from.y + from.height * 0.42)
      await page.mouse.down()
      await page.mouse.move(from.x + from.width / 2, from.y - 20, { steps: 3 })
      // Losing capture partway through a drag must not lose the eventual drop.
      await food.evaluate((el) => {
        if (el.hasPointerCapture(1)) el.releasePointerCapture(1)
      })
      await page.mouse.move(to.x + to.width / 2, to.y + to.height * 0.35, { steps: 8 })
      await expect(bowl).toHaveAttribute('data-over', 'true')
      await expect(carrot).toHaveAttribute('data-lifted', 'true')
      await page.screenshot({ path: info.outputPath('picnic-drag.png') })
      // Chrome on macOS may send a last move without the button flag.
      await bowl.evaluate((el) => {
        const rect = el.getBoundingClientRect()
        el.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
            buttons: 0,
            clientX: rect.left + rect.width / 2,
            clientY: rect.top + rect.height * 0.35,
          }),
        )
      })
      await expect(bowl).toHaveAttribute('data-over', 'true')
      await page.mouse.up()
    } else await food.press('Enter')
    if (i === 2) {
      await expect(game).toHaveAttribute('data-round', '3')
      await page.reload()
      await expect(game).toHaveAttribute('data-round', '3')
    }
  }
  await expect(game).toHaveAttribute('data-level', '2')
  await page.getByRole('button', { name: 'Peta level', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Level 2', exact: true })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Level 3', exact: true })).toBeDisabled()
})

test('Animals phase sizes and silhouettes fit mobile and work by touch', async ({
  browser,
  baseURL,
}, info) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    for (const [level, clue, animals, plates] of [
      [1, 'whole', ['rabbit'], ['carrot', 'banana', 'biscuit', 'cheese']],
      [6, 'piece', ['monkey'], ['banana', 'nut', 'fish', 'cheese']],
      [11, 'similar', ['squirrel'], ['nut', 'stone', 'seed', 'leaf']],
      [15, 'group', ['rabbit', 'monkey'], ['banana', 'nut', 'fish', 'cheese', 'carrot']],
      [
        18,
        'silhouette',
        ['cat', 'dog', 'rabbit'],
        ['fish', 'biscuit', 'carrot', 'banana', 'nut', 'cheese'],
      ],
    ] as const) {
      await page.unroute('**/learning-sessions/current')
      await page.route('**/learning-sessions/current', (r) =>
        r.fulfill({
          json: {
            data: {
              id: 'fixture',
              stageVersion: 'animals-1',
              status: 'active',
              animalRounds: (level - 1) * 5,
              challenge: {
                levelId: level,
                round: 1,
                animalClue: clue,
                animals,
                options: plates.map((id) => ({ id, ref: id })),
              },
            },
          },
        }),
      )
      await page.goto(direct + '&play=visual')
      await expect(page.locator('.ap-game')).toHaveAttribute('data-clue', clue)
      await expect(page.locator('.ap-seat')).toHaveCount(animals.length)
      await expect(page.locator('.ap-plate')).toHaveCount(plates.length)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      await expect(page.locator('canvas[data-picnic=ready]')).toBeVisible()
      await page.screenshot({ path: info.outputPath('touch-' + level + '.png') })
      if (level === 18) {
        await expect(page.locator('.ap-thought g[filter]')).toHaveCount(3)
        await page.screenshot({ path: info.outputPath('animals-mobile.png') })
        const mobileCanvas = page.locator('canvas[data-picnic=ready]')
        const meshBudget = JSON.parse((await mobileCanvas.getAttribute('data-metrics'))!)
        expect(meshBudget.calls).toBeLessThanOrEqual(80)
        expect(meshBudget.triangles).toBeLessThanOrEqual(100000)
        await info.attach('picnic-mobile', {
          body: (await mobileCanvas.getAttribute('data-metrics'))!,
          contentType: 'application/json',
        })
        await page.setViewportSize({ width: 1366, height: 768 })
        await expect(page.locator('canvas[data-picnic=ready]')).toHaveCSS('width', '1366px')
        await page.screenshot({ path: info.outputPath('picnic-party.png') })
        await page.setViewportSize({ width: 390, height: 844 })
        await expect(page.locator('canvas[data-picnic=ready]')).toHaveCSS('width', '390px')
        const cdp = await context.newCDPSession(page)
        const fish = page.locator('.ap-plate[data-food=fish]')
        const start = (await fish.boundingBox())!
        const touch = async (
          type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
          x?: number,
          y?: number,
        ) => {
          await cdp.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: x === undefined ? [] : [{ x, y: y! }],
          })
        }
        for (const [animal, release] of [
          ['dog', 'touchEnd'],
          ['cat', 'touchCancel'],
          ['cat', 'touchEnd'],
        ] as const) {
          const destination = page.locator('.ap-bowl[data-animal=' + animal + ']')
          const to = (await destination.boundingBox())!
          await touch('touchStart', start.x + start.width / 2, start.y + start.height * 0.4)
          await touch('touchMove', to.x + to.width / 2, to.y + to.height * 0.42)
          await expect(destination).toHaveAttribute('data-over', 'true')
          await touch(release)
          if (release === 'touchCancel' || animal === 'dog') {
            await expect(fish).toBeEnabled()
            await expect(page.locator('.ap-seat[data-fed=true]')).toHaveCount(0)
          }
        }
        await cdp.detach()
        await expect(page.locator('.ap-seat[data-fed=true]')).toHaveCount(1)
        await expect(page.getByRole('button', { name: 'Ikan', exact: true })).toBeDisabled()
        await page.getByRole('button', { name: 'Wortel', exact: true }).tap()
        await page.getByRole('button', { name: 'Mangkuk Kelinci' }).tap()
        await expect(page.locator('.ap-seat[data-fed=true]')).toHaveCount(2)
        await page.setViewportSize({ width: 1024, height: 768 })
        await expect(page.locator('canvas[data-picnic=ready]')).toHaveCSS('width', '1024px')
        await page.screenshot({ path: info.outputPath('picnic-tablet.png') })
      }
    }
  } finally {
    await context.close()
  }
})

test('Picnic remains playable when 3D is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto(direct)
  await page.getByRole('button', { name: 'Level 1', exact: true }).click()
  await expect(page.locator('.ap-pet .ap-animal-art')).toBeVisible()
  await expect(page.locator('.ap-game canvas')).toHaveCount(0)
  const animal = (await page.locator('.ap-bowl').getAttribute('data-animal'))!
  await page
    .getByRole('button', { name: favorites[animal]!, exact: true })
    .dragTo(page.locator('.ap-bowl'))
  await expect(page.locator('.ap-game')).toHaveAttribute('data-round', '2')
})

test('Picnic animates on a landscape phone and stops for reduced motion', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 812, height: 375 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(direct)
  await page.getByRole('button', { name: 'Level 1', exact: true }).click()
  const game = page.locator('.ap-game')
  await expect(game).toHaveAttribute('data-quiet', 'false')
  const canvas = game.locator('canvas[data-picnic=ready]')
  await expect(canvas).toHaveAttribute('data-metrics', /"frames":[1-9]/)
  const frame = (await canvas.getAttribute('data-metrics'))!
  await info.attach('picnic-animation', { body: frame, contentType: 'application/json' })
  await page.screenshot({ path: info.outputPath('picnic-landscape.png') })
  const items = page.locator('.ap-bowl,.ap-plate,.ap-tools button,.aw-hud button')
  for (const box of await items.all()) await expect(box).toBeInViewport({ ratio: 0.98 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(game).toHaveAttribute('data-quiet', 'true')
  await expect(canvas).toHaveAttribute('data-metrics', /"frames":0/)
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(canvas).toHaveCSS('width', '320px')
  await page.screenshot({ path: info.outputPath('picnic-small.png') })
  await page.locator('.ap-plate[data-food=carrot]').dragTo(page.locator('.ap-bowl'))
  await expect(game).toHaveAttribute('data-round', '2')
})
