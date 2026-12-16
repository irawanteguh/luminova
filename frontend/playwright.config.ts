import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
import { portNumber } from './src/app/environment.ts'
if (existsSync('.env')) process.loadEnvFile('.env')
export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 45000,
  expect: { timeout: 12500 },
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:' + portNumber(process.env.FRONTEND_PORT, 5173),
    browserName: 'chromium',
    channel: 'chrome',
    viewport: { width: 1440, height: 950 },
    trace: 'retain-on-failure',
  },
})
