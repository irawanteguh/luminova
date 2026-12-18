import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:net'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import test from 'node:test'

test('Build produksi tidak memuat diagnostik dan aset uji', () => {
  const files = readdirSync('frontend/dist', { recursive: true })
  assert.ok(files.includes('index.html'))
  for (const file of files) {
    assert.doesNotMatch(file, /\.(glb|map)$|gerbang.*\.webp$|\.env/)
    if (!/\.(html|css|js)$/.test(file)) continue
    const text = readFileSync('frontend/dist/' + file, 'utf8')
    assert.equal(
      /__lumi|character-studio|character-studies|character-animation|asset-gallery|character-cinematic|hero-v1|The First Spark|__spark|3d-playground|\/dev\/cinematic|rapier3d|Creative Studio|Pratinjau internal|gerbang\.webp|\/dev\/\*|\/dev\/design-system|\/dev\/motion|\/dev\/compositions|diagnostik sistem|__smoke|bintang\.glb|\/diagnostics|\/api\/v1\/status/i.test(text),
      false,
      file,
    )
  }
})

test('HTTP mode production hanya menyediakan health tanpa diagnostik', async () => {
  const ip = '127.0.0.1'
  const check = createServer().listen(0, ip)
  await once(check, 'listening')
  const address = ip + ':' + check.address().port
  await new Promise((done) => check.close(done))
  const server = spawn(
    '/opt/homebrew/opt/php@8.4/bin/php',
    ['-d', 'expose_php=0', '-S', address, '-t', 'public', 'public/index.php'],
    { cwd: 'backend', env: { ...process.env, CI_ENVIRONMENT: 'production' }, stdio: 'ignore' },
  )
  try {
    const url = 'http://' + address + '/api/v1/'
    let health
    for (let n = 0; n < 40 && !health; n++) {
      assert.equal(server.exitCode, null)
      try {
        health = await fetch(url + 'health')
      } catch {
        await wait(50)
      }
    }
    assert.equal(health?.status, 200)
    assert.deepEqual((await health.json()).data, { status: 'ok' })
    const diagnostic = await fetch(url + 'status')
    assert.equal(diagnostic.status, 404)
    assert.equal((await diagnostic.json()).error.code, 'NOT_FOUND')
  } finally {
    server.kill('SIGTERM')
  }
})
