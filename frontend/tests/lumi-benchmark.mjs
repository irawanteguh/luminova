import { chromium } from '@playwright/test'
import { readFileSync, mkdirSync, existsSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import { portNumber } from '../src/app/environment.ts'
if (existsSync('frontend/.env')) process.loadEnvFile('frontend/.env')
const viewport = { width: 1440, height: 900 },
  dir = '.local/phase04'
mkdirSync(dir, { recursive: true })
const manifest = JSON.parse(readFileSync('asset-pipeline/exports/lumi/manifest.json', 'utf8'))
const browser = await chromium.launch({ channel: 'chrome' })
const result = {
  hardware: os.cpus()[0].model,
  cores: os.cpus().length,
  ram: os.totalmem(),
  os:
    os.platform() === 'darwin'
      ? 'macOS ' + execFileSync('sw_vers', ['-productVersion'], { encoding: 'utf8' }).trim()
      : os.version(),
  chrome: browser.version(),
  viewport,
  deviceScaleFactor: 1,
  motion: manifest.motion.bytes,
  runs: [],
  switches: {},
  errors: [],
}
try {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
  })
  page.setDefaultTimeout(14000)
  page.on('pageerror', (e) => result.errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') result.errors.push(msg.text().slice(0, 140))
  })
  const click = (name) => page.getByRole('button', { name, exact: true }).first().click()
  const ready = () => page.waitForSelector('main[data-busy=false] canvas[data-present]')
  const metric = async (key) =>
    JSON.parse(await page.locator('canvas').getAttribute('data-' + key))
  await page.goto(
    'http://127.0.0.1:' + portNumber(process.env.FRONTEND_PORT, 5173) + '/dev/character-studio',
  )
  await ready()
  result.firstLoad = await metric('assembly')
  for (const quality of ['Otomatis', 'Rendah', 'Sedang', 'Tinggi', 'Duo']) {
    if (quality !== 'Otomatis') {
      await click('Pengaturan')
      if (quality === 'Duo') await page.getByRole('switch', { name: 'Dua karakter' }).click()
      else await page.getByRole('combobox', { name: 'Kualitas grafis' }).selectOption(quality)
      await click('Tutup')
      await page.waitForSelector('dialog', { state: 'detached' })
    }
    await ready()
    if (quality === 'Duo') await page.waitForSelector('canvas[data-present=duo]')
    await page.waitForTimeout(1800)
    const sample = await page.evaluate(async () => {
      const el = document.querySelector('canvas')
      const frames = []
      let last = '',
        start = performance.now()
      while (performance.now() - start < 6000) {
        await new Promise((ok) => requestAnimationFrame(ok))
        const raw = el.dataset.metrics
        if (raw && last !== raw) {
          const m = JSON.parse(raw)
          if (m.frames > 0) frames.push(m)
          last = raw
        }
      }
      return {
        duration: performance.now() - start,
        frames,
        assembly: JSON.parse(el.dataset.assembly),
      }
    })
    if (sample.frames.length < 4) throw Error('Sampel tidak lengkap')
    const total = sample.frames.reduce((n, m) => n + m.frames, 0)
    sample.fps = total / sample.frames.reduce((n, m) => n + m.frames / m.fps, 0)
    sample.quality = quality
    result.runs.push(sample)
    console.log(
      quality,
      sample.fps.toFixed(2),
      sample.frames.at(-1).level,
      sample.frames.at(-1).calls,
    )
  }
  await click('Pengaturan')
  await page.getByRole('switch', { name: 'Dua karakter' }).click()
  await click('Tutup')
  await page.waitForSelector('canvas[data-present=studio]')
  await page.waitForTimeout(1500)
  result.before = await metric('metrics')
  for (const [title, choices] of [
    ['Rambut', ['Keriting kapas', 'Jambul angin']],
    ['Busana', ['Pelukis pelangi', 'Penjelajah bintang']],
    ['Aksesori', ['Kacamata', 'Kacamata']],
  ]) {
    await click(title)
    const swaps = []
    for (let n = 0; n < 12; n++) {
      const selector = page.getByRole('button', { name: choices[n % 2], exact: true })
      await selector.scrollIntoViewIfNeeded()
      const sample = await selector.evaluate(async (button) => {
        const el = document.querySelector('canvas'),
          id = el.dataset.lumi,
          at = performance.now()
        button.click()
        do {
          await new Promise((ok) => requestAnimationFrame(ok))
          if (performance.now() - at > 7500) throw Error('Pergantian terhenti')
        } while (el.dataset.lumi === id)
        await new Promise((ok) => requestAnimationFrame(ok))
        return { paint: performance.now() - at, ...JSON.parse(el.dataset.assembly) }
      })
      swaps.push(sample)
    }
    result.switches[title] = swaps
  }
  await page.waitForTimeout(2300)
  result.after = await metric('metrics')
  const target = await page.locator('canvas').elementHandle()
  await page.evaluate(() => {
    history.pushState({}, '', '/dev/design-system')
    dispatchEvent(new PopStateEvent('popstate'))
  })
  await page.waitForSelector('main.lm', { state: 'detached' })
  await page.waitForTimeout(800)
  result.cacheAfterRelease = await target.getAttribute('data-released')
  console.log('Cache akhir', result.cacheAfterRelease, 'error', result.errors.length)
  if (result.cacheAfterRelease !== '0' || result.errors.length) process.exitCode = 1
} finally {
  writeFileSync(dir + '/benchmark.json', JSON.stringify(result, null, 2) + '\n')
  await browser.close()
}
