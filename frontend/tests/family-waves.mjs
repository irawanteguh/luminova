import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
const dir = '.local/waves/'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 1520, height: 930 },
    reducedMotion: 'no-preference',
  })
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      return get.call(
        this,
        type,
        type === 'webgl2' ? { ...options, preserveDrawingBuffer: true } : options,
      )
    }
  })
  page.setDefaultTimeout(14000)
  await page.goto('http://127.0.0.1:5173/')
  await page.waitForSelector('canvas[data-place=island]')
  await page
    .locator('#lumi')
    .evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
  for (const [i, look] of ['0-0-1', '2-1-2', '4-2-4'].entries()) {
    await page
      .locator('.la-preset')
      .nth(i)
      .evaluate((el) => el.click())
    const canvas = page.locator('canvas[data-place="portrait"][data-costume="' + look + '"]')
    await canvas.waitFor()
    await page.waitForTimeout(1200)
    await page
      .locator('#lumi .la-controls button')
      .nth(1)
      .evaluate((el) => el.click())
    await page.waitForSelector('canvas[data-clip=Wave]')
    const frames = await canvas.evaluate(async (source) => {
      const buffer = document.createElement('canvas')
      buffer.width = buffer.height = 384
      const ctx = buffer.getContext('2d'),
        list = []
      const size = Math.min(source.width, source.height)
      const start = performance.now()
      for (let j = 0; j < 40; j++) {
        await new Promise((done) =>
          setTimeout(done, Math.max(0, start + j * 65 - performance.now())),
        )
        ctx.clearRect(0, 0, 384, 384)
        ctx.drawImage(
          source,
          (source.width - size) / 2,
          (source.height - size) / 2,
          size,
          size,
          0,
          0,
          384,
          384,
        )
        list.push(buffer.toDataURL().split(',')[1])
      }
      return list
    })
    const paths = frames.map((data, n) => {
      const path = dir + i + '-' + n + '.png'
      writeFileSync(path, Buffer.from(data, 'base64'))
      return path
    })
    execFileSync('/opt/homebrew/bin/img2webp', [
      '-loop',
      '1',
      '-min_size',
      '-lossy',
      '-q',
      '82',
      '-d',
      '65',
      ...paths,
      '-o',
      'frontend/public/adventure/wave-' + i + '.webp',
    ])
    execFileSync('/opt/homebrew/bin/cwebp', [
      '-quiet',
      '-q',
      '90',
      paths[0],
      '-o',
      'frontend/public/adventure/hello-' + i + '.webp',
    ])
  }
} finally {
  await browser.close()
}
