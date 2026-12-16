import { defineConfig } from '@playwright/test'
import base from './playwright.config'
export default defineConfig({
  ...base,
  testMatch: '**/*.visual.ts',
  snapshotPathTemplate: '{testDir}/visual/{arg}{ext}',
  updateSnapshots: 'none',
  use: {
    ...base.use,
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
  },
  expect: {
    ...base.expect,
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixelRatio: 0.001,
      threshold: 0.12,
    },
  },
})
