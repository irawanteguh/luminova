import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:net'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import test from 'node:test'

test('Hanya aset karakter publik yang lolos ke build', () => {
  const base = 'frontend/dist/adventure/rig/'
  const pack = JSON.parse(readFileSync(base + 'cast.json', 'utf8'))
  const names = [
    'base-0',
    'hair-0',
    'hair-2',
    'hair-4',
    'outfit-0',
    'outfit-1',
    'outfit-2',
    'shoes-0',
    'shoes-2',
    'trim-0',
    'trim-2',
    'trim-3',
  ]
  assert.deepEqual(pack.assets.map((a) => a.id).sort(), names)
  assert.equal(pack.skeleton, 'hero-v1')
  assert.deepEqual(Object.keys(pack.motion.clips).sort(), [
    'Cheer',
    'Idle',
    'Outfit',
    'Thinking',
    'Wave',
  ])
  const files = new Map([
    ['spark.glb', pack.star],
    ['welcome.glb', pack.motion],
  ])
  for (const part of pack.assets) {
    for (const level of ['low', 'medium', 'high'])
      files.set(part.id + '-' + level + '.glb', part.lod[level])
  }
  assert.deepEqual(readdirSync(base).sort(), ['cast.json', ...files.keys()].sort())
  for (const [name, entry] of files) {
    assert.equal(entry.file, name)
    const bytes = readFileSync(base + name)
    assert.equal(bytes.length, entry.bytes)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256)
  }
})

test('Halaman awal memprioritaskan font lokal dan gambar sambutan', () => {
  const html = readFileSync('frontend/dist/index.html', 'utf8')
  assert.match(html.slice(0, 1024), /<meta charset="UTF-8"/)
  assert.equal(html.match(/as="font"/g)?.length, 2)
  assert.match(html, /fetchpriority="high"[^>]+arrival-sm\.webp/)
  assert.match(html, /property="og:image" content="\/adventure\/social\.jpg"/)
  assert.match(readFileSync('frontend/dist/robots.txt', 'utf8'), /Disallow: \/dev\//)
})
test('Build produksi tidak memuat diagnostik dan aset uji', () => {
  const files = readdirSync('frontend/dist', { recursive: true })
  assert.ok(files.includes('index.html'))
  for (const file of files) {
    if (file.startsWith('adventure/rig/')) continue
    assert.doesNotMatch(file, /\.(glb|map)$|gerbang.*\.webp$|\.env/)
    if (!/\.(html|css|js)$/.test(file)) continue
    const text = readFileSync('frontend/dist/' + file, 'utf8')
    assert.equal(
      /__lumi|character-studio|character-studies|character-animation|asset-gallery|character-cinematic|The First Spark|__spark|3d-playground|\/dev\/cinematic|rapier3d|Creative Studio|Pratinjau internal|gerbang\.webp|\/dev\/\*|\/dev\/design-system|\/dev\/motion|\/dev\/compositions|diagnostik sistem|__smoke|bintang\.glb|\/diagnostics|\/api\/v1\/status/i.test(
        text,
      ),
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
    const session = await fetch(url + 'session')
    assert.deepEqual((await session.json()).data, { mode: 'unavailable' })
    assert.match(session.headers.get('cache-control'), /no-store/)
    const local = await fetch(url + 'auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://' + address },
      body: '{}',
    })
    assert.equal(local.status, 403)
    const diagnostic = await fetch(url + 'status')
    assert.equal(diagnostic.status, 404)
    assert.equal((await diagnostic.json()).error.code, 'NOT_FOUND')
  } finally {
    server.kill('SIGTERM')
  }
})
