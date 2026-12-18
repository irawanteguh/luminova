import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { portNumber } from '../src/app/environment.ts'
if (existsSync('frontend/.env')) process.loadEnvFile('frontend/.env')
const dir = '.local/phase05/',
  to = 'frontend/public/adventure/'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 1520, height: 930 },
    reducedMotion: 'reduce',
    deviceScaleFactor: 1.25,
  })
  page.on('pageerror', (e) => console.error(e.message))
  page.setDefaultTimeout(17500)
  await page.goto('http://127.0.0.1:' + portNumber(process.env.FRONTEND_PORT, 5173))
  await page.waitForSelector('.la[data-stage=live] canvas[data-place=island]')
  await page.evaluate(() => document.fonts.ready)
  const clear = await page.addStyleTag({
    content:
      'html,body,#root,.lv,.la,main,section{background:none!important}body *{visibility:hidden!important} canvas{visibility:visible!important} .la-slot{mask-image:none!important}',
  })
  const capture = async (name, place, look) => {
    const canvas = page.locator('canvas[data-place="' + place + '"][data-costume="' + look + '"]')
    await canvas.waitFor({ state: 'visible' })
    await page.waitForTimeout(350)
    await canvas.screenshot({
      path: dir + name + '.png',
      omitBackground: true,
      animations: 'disabled',
    })
    execFileSync('/opt/homebrew/bin/cwebp', [
      '-q',
      '90',
      '-quiet',
      dir + name + '.png',
      '-o',
      to + name + '.webp',
    ])
    if (name !== 'gate')
      execFileSync('/opt/homebrew/bin/cwebp', [
        '-q',
        '86',
        '-quiet',
        '-resize',
        name === 'arrival' ? '800' : '384',
        '0',
        dir + name + '.png',
        '-o',
        to + name + '-sm.webp',
      ])
    console.log(name, await canvas.boundingBox())
  }
  await capture('arrival', 'island', '0-0-1')
  await page.locator('#adventure').evaluate((e) => e.scrollIntoView({ block: 'center' }))
  await capture('gate', 'gate', '0-0-1')
  await page.locator('#lumi').evaluate((e) => e.scrollIntoView({ block: 'center' }))
  for (const [i, look] of ['0-0-1', '2-1-2', '4-2-4'].entries()) {
    await page
      .locator('.la-preset')
      .nth(i)
      .evaluate((e) => e.click())
    await capture('portrait-' + i, 'portrait', look)
  }
  await clear.evaluate((e) => e.remove())
  const social = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: 'reduce',
  })
  await social.goto(page.url())
  await social.waitForSelector('canvas[data-place=island]')
  await social.addStyleTag({
    content:
      '.la .la-nav{position:absolute;left:6%;transform:none;background:none;box-shadow:none;backdrop-filter:none;border:none;padding:0}.la .la-nav nav,.la .la-tools,.la-scroll,.la-status,.la-actions{display:none!important}.la .la-hero,.la #welcome{min-height:630px}.la .la-copy{padding-left:1.8%}.la .la-nav .la-word{font-size:2.5rem}',
  })
  await social.evaluate(() => document.fonts.ready)
  await social.waitForTimeout(420)
  await social.screenshot({ path: to + 'social.jpg', type: 'jpeg', quality: 91 })
} finally {
  await browser.close()
}
