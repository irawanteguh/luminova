import { apiPath } from '@/app/environment'
import type { MathCard } from './learning'
export type Roster = { id: string; alias: string }[]
export type Deck = { questions: MathCard[]; answers: MathCard[] }
export type Pairs = Record<string, string>
export type Battle = {
  id: string
  host: string
  opponent: string
  round: number
  rounds: number
  questions: number
  level: number
  status: 'playing' | 'round' | 'done'
  timed: boolean
  deadline: number | null
  wins: [number, number]
  scores: [number, number]
  decks: Deck[]
}
export type BattleData = { profiles: Roster; game: Battle | null; now: number; csrf: string }
export async function battleRequest(
  host: string,
  signal: AbortSignal,
  data?: { csrf: string; body: object },
): Promise<BattleData> {
  const response = await fetch(
    apiPath(import.meta.env.VITE_API_BASE) + '/dev/children/' + host + '/math-battle',
    {
      method: data ? 'POST' : 'GET',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
      headers: data
        ? { 'Content-Type': 'application/json', 'X-CSRF-Token': data.csrf }
        : undefined,
      body: data ? JSON.stringify(data.body) : undefined,
    },
  )
  if (!response.ok) throw Error(String(response.status))
  return (await response.json()).data
}

// Immediate feedback only. The server checks the actual card IDs again before awarding a round.
function value(text: string) {
  const [a = NaN, b = NaN, c = NaN] = text.match(/\d+/g)?.map(Number) ?? []
  if (text.includes('puluhan')) return 10 * a + b
  if (text.startsWith('Selisih ')) return Math.abs(a - b)
  if (text.includes('…')) return b - a === c - b ? c + c - b : (c * b) / a
  const [one, two] = text.match(/[+−×÷]/g) ?? []
  function op(x: number, sign: string | undefined, y: number) {
    switch (sign) {
      case '+':
        return x + y
      case '−':
        return x - y
      case '×':
        return x * y
      case '÷':
        return x / y
      default:
        return x
    }
  }
  if ((two === '×' || two === '÷') && (one === '+' || one === '−'))
    return op(a, one, op(b, two, c))
  return op(op(a, one, b), two, c)
}
export function fits(question: string, answer: string) {
  const actual = value(question),
    expected = value(answer)
  if (answer.startsWith('lebih besar')) return actual > expected
  if (answer.startsWith('lebih kecil')) return actual < expected
  return actual === expected
}
