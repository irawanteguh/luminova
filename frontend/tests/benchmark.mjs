import { chromium } from '@playwright/test'
import {
  mkdirSync,
  writeFileSync,
  readdirSync,
  readFileSync,
  statSync,
  existsSync,
} from 'node:fs'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { portNumber } from '../src/app/environment.ts'

if (existsSync('frontend/.env')) process.loadEnvFile('frontend/.env')
const root = 'http://127.0.0.1:' + portNumber(process.env.FRONTEND_PORT, 5173)
const output = '.local/phase01'
mkdirSync(output, { recursive: true })
const files = readdirSync('frontend/dist', { recursive: true }).filter((f) =>
  statSync('frontend/dist/' + f).isFile(),
)
const bundle = files.map((file) => {
  const raw = readFileSync('frontend/dist/' + file)
  return {
    file,
    bytes: raw.length,
    gzip: /\.(html|js|css|svg)$/.test(file) ? gzipSync(raw).length : raw.length,
  }
})
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const result = {
  browser: browser.version(),
  viewport: { width: 1440, height: 950 },
  quality: 'Sedang',
  bundle,
  runs: [],
  consoleErrors: 0,
  clockWarnings: 0,
}
try {
  for (let run = 1; run <= 3; run++) {
    const page = await browser.newPage({
      viewport: result.viewport,
      deviceScaleFactor: 1,
      reducedMotion: 'no-preference',
    })
    page.on('console', (m) => {
      if (m.type() === 'error') result.consoleErrors++
      if (m.type() === 'warning' && m.text().includes('THREE.Clock')) result.clockWarnings++
    })
    page.on('pageerror', () => result.consoleErrors++)
    await page.addInitScript(() => {
      const listener = new MutationObserver(() => {
        if (document.querySelector('.refresh')) {
          requestAnimationFrame(() => performance.mark('ui-visible'))
          listener.disconnect()
        }
      })
      listener.observe(document, { subtree: true, childList: true })
      document.addEventListener('animationstart', (event) => {
        if (event.animationName === 'enter') performance.mark('enter-start')
      })
    })
    const response = page.waitForResponse((r) => r.url().endsWith('/api/v1/status') && r.ok())
    await page.goto(root + '/diagnostics')
    await page.locator('canvas[data-clip="Melayang"]').waitFor()
    await page.getByRole('button', { name: 'Periksa ulang' }).waitFor()
    const status = await (await response).json()
    await page.waitForFunction(
      () => document.querySelectorAll('.check-value:not(.pending,.failed)').length === 4,
    )
    await page.evaluate(() => document.fonts.ready)
    const summary = await page.evaluate(() => {
      const canvas = document.querySelector('canvas')
      const gl = canvas.getContext('webgl2')
      const gpu = gl.getExtension('WEBGL_debug_renderer_info')
      const health = performance
        .getEntriesByType('resource')
        .find(
          (r) =>
            r.name.endsWith('/api/v1/health') &&
            r.responseStatus === 200 &&
            r.decodedBodySize > 0,
        )
      return {
        uiMs: Math.round(performance.getEntriesByName('ui-visible')[0].startTime),
        uiTransition: performance.getEntriesByName('enter-start').length > 0,
        healthMs: Math.round(health.duration),
        glbMs: Number(document.querySelector('.sky').dataset.assetMs),
        glbBytes: performance
          .getEntriesByType('resource')
          .find((r) => r.name.endsWith('/bintang.glb') && r.decodedBodySize > 0)?.decodedBodySize,
        dpr: window.devicePixelRatio,
        gpu: gpu ? gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL) : 'unavailable',
      }
    })
    assert.equal(summary.uiTransition, true)
    assert.ok(summary.glbBytes > 0)
    await page.waitForTimeout(1500)
    const fps = await page.locator('canvas').evaluate(async (canvas) => {
      let frames = 0
      const watch = new MutationObserver(() => frames++)
      watch.observe(canvas, { attributes: true, attributeFilter: ['data-clip-time'] })
      const start = performance.now()
      await new Promise((done) => setTimeout(done, 5000))
      watch.disconnect()
      return Number(((frames * 1000) / (performance.now() - start)).toFixed(1))
    })
    result.runs.push({ ...summary, ...status.data.database, fps })
    if (run === 3) {
      for (const [name, width, height] of [
        ['desktop', 1440, 950],
        ['tablet', 768, 1024],
        ['mobile', 390, 844],
      ]) {
        await page.setViewportSize({ width, height })
        await page.waitForTimeout(700)
        await page.screenshot({ path: output + '/' + name + '.png', fullPage: true })
      }
    }
    await page.close()
  }
  console.log(JSON.stringify(result, null, 2))
  writeFileSync(output + '/baseline.json', JSON.stringify(result, null, 2) + '\n')
  assert.equal(result.consoleErrors, 0)
} finally {
  await browser.close()
}
