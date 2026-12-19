import { apiPath } from '@/app/environment'

export const lights = {
  rose: ['#ed3664', 'Merah', 'Red', '♥'],
  sky: ['#2872eb', 'Biru', 'Blue', '◆'],
  sun: ['#ffca28', 'Kuning', 'Yellow', '★'],
} as const
export type Tone = keyof typeof lights
export type Challenge = {
  id: string
  levelId: number
  target: Tone
  options: { id: string; ref: Tone }[]
  hint: 'repeat' | 'compare' | 'example' | null
  sequence: number
  taskMode: 'symbol' | 'color'
}
export type Snapshot = {
  id: string
  version: number
  stageVersion: string
  checkpoint: number
  status: 'active' | 'paused' | 'completed' | 'expired' | 'abandoned'
  outcome: 'correct' | 'retry' | 'hint' | null
  star: boolean
  newStar: boolean
  challenge: Challenge | null
  replayed?: boolean
  taskMode: 'symbol' | 'color'
}
export type GardenPlay = {
  target: Tone
  options: Challenge['options']
  selected: string
  result: string
  choose: (id: string) => void
  submit: () => void
}
export function learningClient(child: string, demo: boolean) {
  const api = apiPath(import.meta.env.VITE_API_BASE)
  const base = api + (demo ? '/dev' : '') + '/children/' + child + '/learning-sessions'
  async function read(path: string) {
    const response = await fetch(path, { cache: 'no-store', redirect: 'error' })
    if (!response.ok) throw Error(String(response.status))
    return (await response.json()).data
  }
  return {
    async current(id = 'current'): Promise<Snapshot | null> {
      const data = await read(base + '/' + id)
      return data.id ? data : null
    },
    async write(
      row: Snapshot | null,
      operation: string,
      body: object,
      key: string,
    ): Promise<Snapshot> {
      const { csrf } = await read(demo ? base + '/current' : api + '/session')
      const response = await fetch(base + (row ? '/' + row.id + '/' + operation : ''), {
        method: 'POST',
        cache: 'no-store',
        redirect: 'error',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrf,
          'Idempotency-Key': key,
          ...(row ? { 'If-Match': '"' + row.version + '"' } : {}),
        },
        body: JSON.stringify(body),
      })
      if (!response.ok) throw Error(String(response.status))
      return (await response.json()).data
    },
  }
}
