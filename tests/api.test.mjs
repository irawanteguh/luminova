import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { portNumber } from '../frontend/src/app/environment.ts'

if (existsSync('frontend/.env')) process.loadEnvFile('frontend/.env')
const origins = [
  portNumber(process.env.BACKEND_PORT, 8080),
  portNumber(process.env.FRONTEND_PORT, 5173),
]
for (const port of origins) {
  const get = async (path, expected) => {
    const r = await fetch('http://127.0.0.1:' + port + '/api/v1/' + path, {
      headers: { Origin: 'https://example.invalid' },
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    })
    assert.equal(r.status, expected)
    assert.match(r.headers.get('content-type'), /application\/json/)
    assert.match(r.headers.get('cache-control'), /no-store/)
    assert.equal(r.headers.get('access-control-allow-origin'), null)
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff')
    const body = await r.json()
    assert.match((body.meta ?? body.error).requestId, /^[a-f0-9]{24}$/)
    assert.doesNotMatch(
      JSON.stringify(body),
      /hostname|password|username|stack|trace|\/opt\/|\.php|\b\d{1,3}(?:\.\d{1,3}){3}\b/i,
    )
    return body
  }
  test('Health dan headers pada ' + port, async () =>
    assert.deepEqual((await get('health', 200)).data, { status: 'ok' }),
  )
  test('MariaDB read-only pada ' + port, async () => {
    const { database } = (await get('status', 200)).data
    assert.equal(database.connected, true)
    assert.ok(database.connectMs >= 0 && database.queryMs >= 0)
    assert.deepEqual(Object.keys(database).sort(), ['connectMs', 'connected', 'queryMs'])
  })
  test('404 dan input tak dikenal pada ' + port, async () => {
    assert.equal((await get('tidak-ada', 404)).error.code, 'NOT_FOUND')
    assert.equal((await get('health?extra=1', 400)).error.code, 'INVALID_REQUEST')
  })
}
