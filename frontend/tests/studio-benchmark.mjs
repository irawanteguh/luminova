import { chromium } from '@playwright/test'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { gzipSync } from 'node:zlib'
import { portNumber } from '../src/app/environment.ts'
if (existsSync('frontend/.env')) process.loadEnvFile('frontend/.env')
const baseURL = 'http://127.0.0.1:' + portNumber(process.env.FRONTEND_PORT, 5173)
const output = '.local/phase02'
mkdirSync(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const results = {
  browser: browser.version(),
  consoleErrors: 0,
  poster: statSync('frontend/src/studio/gerbang.webp').size,
  dist: [],
  runs: [],
}
for (const file of readdirSync('frontend/dist', { recursive: true })) {
  const name = 'frontend/dist/' + file
  if (!statSync(name).isFile()) continue
  const bytes = readFileSync(name)
  results.dist.push([
    file,
    bytes.length,
    file.endsWith('woff2') ? bytes.length : gzipSync(bytes).length,
  ])
}
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ])
    for (let i = 0; i < 3; i++) {
      const page = await browser.newPage({
        baseURL,
        viewport: { width, height },
        deviceScaleFactor: 1,
        reducedMotion: 'no-preference',
      })
      page.on('pageerror', () => results.consoleErrors++)
      page.on('console', (m) => {
        if (m.type() === 'error') results.consoleErrors++
      })
      await page.goto('/dev/design-system', { waitUntil: 'commit' })
      await page.locator('#palette button').first().waitFor()
      const ready = await page.evaluate(async () => {
        await document.fonts.ready
        await document.images[0].decode()
        return new Promise((ok) => requestAnimationFrame(() => ok(Math.round(performance.now()))))
      })
      await page.waitForTimeout(520)
      const interactions = []
      for (let j = 0; j < 20; j++) {
        const button = page
          .getByRole('button', { name: j % 2 ? 'Fondasi' : 'Komponen', exact: true })
          .first()
        await button.evaluate((el) => {
          el.addEventListener(
            'click',
            (e) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(
                  () => (el.dataset.response = String(performance.now() - e.timeStamp)),
                ),
              ),
            { once: true },
          )
          delete el.dataset.response
        })
        await button.click()
        await button.evaluate(
          (el) =>
            new Promise((ok) => {
              function tick() {
                if (el.dataset.response) ok()
                else requestAnimationFrame(tick)
              }
              tick()
            }),
        )
        interactions.push(Number(await button.getAttribute('data-response')))
      }
      await page.getByRole('link', { name: 'Lab Gerak' }).click()
      await page.getByLabel('Demo gerak').selectOption('Ledakan hadiah')
      const lab = page.locator('.lab-stage')
      await lab.scrollIntoViewIfNeeded()
      await page.waitForFunction(
        () => document.querySelector('.lab-stage')?.dataset.playing === 'true',
      )
      await page.waitForTimeout(1500)
      const frames = await lab.evaluate(
        (el) =>
          new Promise((done, reject) => {
            const dt = []
            let last,
              start,
              changed = 0,
              prev = ''
            function tick(t) {
              if (document.hidden || el.dataset.playing !== 'true') {
                reject(new Error('Panggung tidak aktif'))
                return
              }
              if (last) dt.push(t - last)
              else start = t
              last = t
              const pose = el.querySelector('[data-prize]').style.transform
              if (prev !== pose) changed++
              prev = pose
              if (t - start < 5000) {
                requestAnimationFrame(tick)
                return
              }
              if (changed < 10) {
                reject(new Error('Animasi tidak berjalan'))
                return
              }
              const sorted = [...dt].sort((a, b) => a - b)
              const percentile = (p) => +sorted[Math.ceil(sorted.length * p) - 1].toFixed(2)
              done({
                count: dt.length,
                changed,
                fps: +((dt.length * 1000) / (t - start)).toFixed(2),
                p50: percentile(0.5),
                p95: percentile(0.95),
                p99: percentile(0.99),
                over33: dt.filter((n) => n > 33.34).length,
              })
            }
            requestAnimationFrame(tick)
          }),
      )
      const p95input = +interactions.sort((a, b) => a - b)[18].toFixed(1)
      const row = {
        width,
        height,
        quality: await page.locator('.lv-screen').getAttribute('data-quality'),
        ready,
        p95input,
        ...frames,
      }
      results.runs.push(row)
      console.log(JSON.stringify(row))
      await page.close()
    }
} finally {
  await browser.close()
  writeFileSync(output + '/benchmark.json', JSON.stringify(results, null, 2) + '\n')
}
if (results.consoleErrors) throw new Error('Periksa galat browser')
