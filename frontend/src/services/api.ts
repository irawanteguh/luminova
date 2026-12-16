import { apiPath } from '@/app/environment'
const base = apiPath(import.meta.env.VITE_API_BASE)
type Status = { connected: true; connectMs: number; queryMs: number }

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
async function get(path: 'health' | 'status', signal: AbortSignal) {
  const start = performance.now()
  const response = await fetch(base + '/' + path, {
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.any([signal, AbortSignal.timeout(14000)]),
  })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  const json: unknown = await response.json()
  if (
    !record(json) ||
    !record(json.data) ||
    !record(json.meta) ||
    typeof json.meta.requestId !== 'string'
  )
    throw new Error('Respons tidak valid')
  return { data: json.data, ms: Math.round(performance.now() - start) }
}
export const api = {
  async health(signal: AbortSignal) {
    const response = await get('health', signal)
    if (response.data.status !== 'ok') throw new Error('API belum siap')
    return response.ms
  },
  async status(signal: AbortSignal): Promise<Status> {
    const db = (await get('status', signal)).data.database
    if (
      !record(db) ||
      db.connected !== true ||
      typeof db.connectMs !== 'number' ||
      typeof db.queryMs !== 'number'
    )
      throw new Error('Database belum siap')
    return { connected: true, connectMs: db.connectMs, queryMs: db.queryMs }
  },
}
