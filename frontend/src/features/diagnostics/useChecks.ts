import { useEffect, useState } from 'react'
import { api } from '@/services/api'
type Check = 'pending' | 'failed' | number
export function useChecks() {
  const [generation, setGeneration] = useState(0)
  const [backend, setBackend] = useState<Check>('pending')
  const [database, setDatabase] = useState<Check>('pending')
  const [checked, setChecked] = useState<Date>()
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    setBackend('pending')
    setDatabase('pending')
    async function run(check: () => Promise<number>, update: (n: Check) => void) {
      try {
        const ms = await check()
        if (!signal.aborted) update(ms)
      } catch {
        if (!signal.aborted) update('failed')
      }
    }
    // Hindari probe ganda saat React memeriksa setup/cleanup di development.
    queueMicrotask(async () => {
      if (signal.aborted) return
      await Promise.all([
        run(() => api.health(signal), setBackend),
        run(async () => (await api.status(signal)).connectMs, setDatabase),
      ])
      if (!signal.aborted) setChecked(new Date())
    })
    return () => controller.abort()
  }, [generation])
  return {
    backend,
    database,
    checked,
    busy: backend === 'pending' || database === 'pending',
    refresh: () => setGeneration((n) => n + 1),
  }
}
