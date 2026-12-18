import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import os from 'node:os'
import assert from 'node:assert/strict'
const dir = '.local/phase05'
mkdirSync(dir, { recursive: true })
const files = readdirSync('frontend/dist/assets')
const html = readFileSync('frontend/dist/index.html', 'utf8')
const bundles = files.map((file) => {
  const raw = readFileSync('frontend/dist/assets/' + file)
  return {
    file,
    initial: html.includes(file),
    bytes: raw.length,
    gzip: file.endsWith('.woff2') ? raw.length : gzipSync(raw).length,
  }
})
const port = 4197
const server = await preview({
  root: 'frontend',
  preview: { host: '127.0.0.1', port, strictPort: true },
})
const desktop = { width: 1440, height: 900 },
  phone = { width: 390, height: 844 }
const scenarios = [
  ['desktop', desktop],
  ['tablet', { width: 768, height: 1024 }, 2],
  ['mobile', phone, 3],
  ['low', phone, 2, 'Rendah'],
  ['medium', desktop, 1, 'Sedang'],
  ['high', desktop, 1, 'Tinggi'],
  ['reduced', desktop],
  ['static', phone, 2],
  ['N1', phone, 2],
  ['CPU4', phone, 2],
]
const browser = await chromium.launch({ channel: 'chrome' })
const report = {
  hardware: os.cpus()[0].model,
  cores: os.cpus().length,
  ram: os.totalmem(),
  os:
    os.platform() === 'darwin'
      ? 'macOS ' + execFileSync('sw_vers', ['-productVersion'], { encoding: 'utf8' }).trim()
      : os.version(),
  chrome: browser.version(),
  bundles,
  runs: [],
  cycles: [],
  errors: [],
}
const save = () => writeFileSync(dir + '/benchmark.json', JSON.stringify(report, null, 2))
try {
  for (const [name, viewport, dpr = 1, quality = 'Otomatis'] of scenarios) {
    const page = await browser.newPage({
      viewport,
      deviceScaleFactor: dpr,
      hasTouch: dpr > 1,
      isMobile: dpr > 1,
      reducedMotion: name === 'reduced' ? 'reduce' : 'no-preference',
    })
    page.on('pageerror', (e) => report.errors.push([name, e.message]))
    page.on('console', (m) => {
      if (m.type() === 'error') report.errors.push([name, m.text().slice(0, 160)])
    })
    page.on('request', (req) => {
      if (!['127.0.0.1', ''].includes(new URL(req.url()).hostname) || req.url().includes('/api/'))
        report.errors.push([name, 'Permintaan di luar kontrak'])
    })
    const cdp = await page.context().newCDPSession(page)
    if (name === 'N1') {
      await cdp.send('Network.enable')
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 100,
        downloadThroughput: 1250000,
        uploadThroughput: 250000,
      })
    }
    if (name === 'CPU4') await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.addInitScript(
      ({ name, quality }) => {
        if (name === 'static') HTMLCanvasElement.prototype.getContext = () => null
        localStorage.setItem('luminova:graphics', quality)
        const data = (window.stats = {
          lcp: null,
          cls: 0,
          events: [],
          frames: [],
          levels: [],
          longTasks: [],
        })
        let start = 0,
          last = 0,
          cls = 0
        function observe(type, cb) {
          new PerformanceObserver((batch) => batch.getEntries().forEach(cb)).observe({
            type,
            buffered: true,
            ...(type === 'event' ? { durationThreshold: 16 } : {}),
          })
        }
        observe('largest-contentful-paint', (e) => {
          data.lcp = e.startTime
          data.lcpElement = e.element?.className
        })
        observe('longtask', (e) => data.longTasks.push(e.duration))
        observe('layout-shift', (e) => {
          if (e.hadRecentInput) return
          if (e.startTime - last > 1000 || e.startTime - start > 5000 || !start) {
            cls = 0
            start = e.startTime
          }
          last = e.startTime
          cls += e.value
          data.cls = Math.max(cls, data.cls)
        })
        observe('event', (e) => {
          if (e.interactionId) data.events.push([e.name, e.duration, e.interactionId])
        })
        new MutationObserver((records) => {
          const host = document.querySelector('.la')
          if (!host) return
          if (!data.ui && document.querySelector('#welcome button')) data.ui = performance.now()
          if (host.dataset.stage === 'live' && !data.live) data.live = performance.now()
          if (host.dataset.stage === 'fallback' && !data.fallback)
            data.fallback = performance.now()
          const level = host.dataset.mode
          if (data.levels.at(-1) !== level) data.levels.push(level)
          for (const record of records)
            if (record.attributeName === 'data-metrics')
              data.frames.push({
                at: performance.now(),
                ...JSON.parse(record.target.dataset.metrics),
              })
        }).observe(document, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-metrics', 'data-mode', 'data-stage'],
        })
      },
      { name, quality },
    )
    await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => window.stats.live || window.stats.fallback)
    await page.waitForTimeout(['static', 'reduced'].includes(name) ? 1050 : 7400)
    const loading = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0]
      const resources = performance
        .getEntriesByType('resource')
        .filter((e) => e.name.startsWith(location.origin))
        .map((e) => ({
          path: new URL(e.name).pathname,
          bytes: e.transferSize,
          body: e.decodedBodySize,
          end: e.responseEnd,
        }))
      const canvas = document.querySelector('canvas')
      const gl = canvas?.getContext('webgl2')
      const info = gl?.getExtension('WEBGL_debug_renderer_info')
      return {
        ttfb: nav.responseStart,
        html: nav.transferSize,
        fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
        resources,
        transfer: nav.transferSize + resources.reduce((s, r) => s + r.bytes, 0),
        gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null,
        at: performance.now(),
      }
    })
    for (let i = 0; i < 4; i++) await page.locator('header .la-lang').click()
    await page.waitForTimeout(300)
    const stats = await page.evaluate(() => window.stats)
    const samples = stats.frames.filter(
      (f) => f.frames && f.at > stats.live + 1500 && f.at < loading.at,
    )
    const fps = samples.length
      ? samples.reduce((s, f) => s + f.frames, 0) /
        samples.reduce((s, f) => s + f.frames / f.fps, 0)
      : null
    const run = { name, viewport, dpr, quality, ...loading, ...stats, fps }
    report.runs.push(run)
    console.log(
      name,
      stats.levels,
      Math.round(run.ui),
      Math.round(run.live || 0),
      fps?.toFixed(1),
      samples.at(-1)?.calls,
      samples.at(-1)?.triangles,
    )
    save()
    assert.equal(Boolean(stats.fallback), name === 'static')
    if (name === 'reduced') {
      for (let i = 0; i < 10; i++) {
        const canvas = await page.locator('canvas[data-place=island]').elementHandle()
        const before = JSON.parse(await canvas.getAttribute('data-metrics'))
        await canvas.evaluate((c) =>
          c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(),
        )
        await page.waitForSelector('.la[data-stage=fallback]')
        await page.waitForFunction(
          (el) => el.dataset.released === '0' && !!el.dataset.disposed,
          canvas,
        )
        const disposed = JSON.parse(await canvas.getAttribute('data-disposed'))
        report.cycles.push({
          geometries: before.geometries,
          textures: before.textures,
          disposed,
          leases: Number(await canvas.getAttribute('data-released')),
          remaining: await page.locator('canvas').count(),
        })
        await canvas.dispose()
        await page.getByRole('button', { name: 'Coba 3D lagi' }).click()
        await page.waitForSelector('.la[data-stage=live] canvas[data-metrics]')
      }
      save()
    }
    await page.close()
  }
  assert.deepEqual(report.errors, [])
} finally {
  save()
  await browser.close()
  await server.close()
}
