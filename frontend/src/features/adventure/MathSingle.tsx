import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Check } from 'lucide-react'
import { IconButton, PrimaryButton, SecondaryButton } from '@/components/ui'
import { useScene } from '@/engine/animation/experience'
import {
  LearningThrottle,
  learningClient,
  type MathCard,
  type MathReaction,
  type Snapshot,
} from './learning'
import { MathSingleMap } from './MathSingleMap'
import levels from '../../../../config/math-single.json'
import type { Language } from './catalog'
import './mathSingle.css'

const release = 'math-single-1'
const base = { world: 'math-mountain', stage: 'math-single' }
type Props = {
  child: string
  demo: boolean
  lang: Language
  quiet: boolean
  frozen: boolean
  narrate: boolean
  onReaction: (reaction: MathReaction) => void
}

function lessonHint(level: number, en: boolean) {
  if (level === 3)
    return en ? 'Count the tens, then add the ones.' : 'Hitung puluhan, lalu tambahkan satuan.'
  if (level === 14 || level === 15)
    return en
      ? 'Compare two neighbors to find the pattern.'
      : 'Bandingkan dua angka berdekatan untuk menemukan polanya.'
  if (level >= 7 && level <= 9)
    return en
      ? 'Draw equal groups and count them.'
      : 'Gambar kelompok sama banyak, lalu hitung semuanya.'
  if (level >= 10 && level <= 12)
    return en
      ? 'Split the total into equal groups.'
      : 'Bagi jumlahnya menjadi kelompok sama banyak.'
  if (level >= 13 && level <= 18 && level !== 16)
    return en ? 'Multiply or divide first.' : 'Kerjakan perkalian atau pembagian dulu.'
  if (level >= 19)
    return en ? 'Find the value before comparing.' : 'Hitung nilainya dulu, lalu bandingkan.'
  return en
    ? 'Try counting forward or backward on a number line.'
    : 'Coba hitung maju atau mundur pada garis bilangan.'
}

export default function MathSingle({
  child,
  demo,
  lang,
  quiet,
  frozen,
  narrate,
  onReaction,
}: Props) {
  const [params, route] = useSearchParams()
  const playing = params.has('play')
  const client = useMemo(() => learningClient(child, demo), [child, demo])
  const { play } = useScene()
  const [row, setRow] = useState<Snapshot | null>(null)
  const [rounds, save] = useState(-1)
  const [busy, wait] = useState(false)
  const [error, fail] = useState(false)
  const [throttled, setThrottled] = useState(false)
  const [selected, select] = useState('')
  const [stars, setStars] = useState<number[]>([])
  const [pairs, match] = useState<Record<string, string>>({})
  const [pending, queue] = useState<[string, string][]>([])
  const checking = pending[0]
  const [reaction, show] = useState<MathReaction>('idle')
  const [won, win] = useState<Snapshot | null>(null)
  const lock = useRef(false)
  const alive = useRef(false)
  const en = lang === 'en'
  const t = (id: string, eng: string) => (en ? eng : id)
  const q = row?.stageVersion === release ? row.challenge : null
  const disabled = busy || frozen || !!won
  const number = q?.levelId ?? 1
  const lesson = levels[number - 1]!
  const count = Object.keys(pairs).length
  useEffect(() => {
    let active = true
    alive.current = true
    client
      .overview()
      .then((data) => {
        if (!active) return
        save(data.mathRounds)
        setStars(data.mathStars ?? [])
        match(data.challenge?.matched ?? {})
        if (data.id) setRow(data as Snapshot)
      })
      .catch(() => {
        if (active) fail(true)
      })
    return () => {
      active = false
      alive.current = false
    }
  }, [client])
  useEffect(() => {
    if (playing && rounds >= 0 && !q && !busy && !error) route(base, { replace: true })
  }, [playing, rounds, q, busy, error, route])
  useEffect(() => {
    onReaction(playing ? reaction : 'idle')
  }, [reaction, playing, onReaction])
  useEffect(() => {
    if (playing && narrate && !frozen) return () => window.speechSynthesis?.cancel()
  }, [playing, narrate, frozen, lang, q?.id])
  function readCard(text: string) {
    if (!narrate) return
    const speech = window.speechSynthesis
    const voice = speech?.getVoices().find((v) => v.localService && v.lang.startsWith(lang))
    if (!voice) return
    const line = new SpeechSynthesisUtterance(
      text
        .replaceAll('+', t('tambah', 'plus'))
        .replaceAll('−', t('kurang', 'minus'))
        .replaceAll('×', t('kali', 'times'))
        .replaceAll('÷', t('dibagi', 'divided by'))
        .replaceAll('…', t('lalu berapa?', 'what comes next?')),
    )
    line.voice = voice
    speech.cancel()
    speech.speak(line)
  }
  function reset() {
    select('')
    match({})
    queue([])
    show('idle')
    win(null)
  }
  function back() {
    if (won) setRow(won)
    reset()
    route(base)
  }
  async function send(operation: () => Promise<Snapshot>, apply: (next: Snapshot) => void) {
    if (lock.current || frozen) return
    lock.current = true
    wait(true)
    try {
      const next = await operation()
      if (alive.current) {
        if (next.stageVersion === release) {
          save(next.best)
          setStars(next.mathStars ?? [])
        }
        apply(next)
      }
    } catch {
      if (alive.current) fail(true)
    } finally {
      lock.current = false
      if (alive.current) wait(false)
    }
  }
  function start(n: number) {
    void send(
      async () => {
        const current = won ?? row
        if (current && (current.status === 'active' || current.status === 'paused')) {
          if (current.stageVersion === release && current.challenge?.levelId === n) {
            return client.write(
              current,
              'events',
              { kind: current.status === 'paused' ? 'resume' : 'heartbeat' },
              crypto.randomUUID(),
            )
          }
          await client.write(current, 'events', { kind: 'abandon' }, crypto.randomUUID())
        }
        return client.write(
          null,
          '',
          {
            stageVersionId: release,
            ...(n <= Math.floor(rounds / 2) ? { practiceLevel: n } : {}),
          },
          crypto.randomUUID(),
        )
      },
      (next) => {
        if (next.challenge?.levelId !== n) {
          fail(true)
          return
        }
        if (won || row?.id !== next.id) reset()
        match(next.challenge?.matched ?? {})
        setRow(next)
        route({ ...base, play: 'visual' })
      },
    )
  }
  const finished = won?.status === 'completed'
  useEffect(() => {
    if (!won || frozen || !playing || finished) return
    const timer = setTimeout(
      () => {
        setRow(won)
        reset()
      },
      quiet ? 450 : q?.round === 1 ? 650 : 1050,
    )
    return () => clearTimeout(timer)
  }, [won, playing, frozen, finished, q?.round, quiet])
  function choose(id: string, text: string) {
    if (
      !row ||
      !q ||
      frozen ||
      won ||
      row.status !== 'active' ||
      pending.some((pair) => pair.includes(id)) ||
      pairs[id] ||
      Object.values(pairs).includes(id)
    )
      return
    if (!selected || selected[0] === id[0]) {
      select(id === selected ? '' : id)
      show(id === selected ? 'idle' : 'select')
      if (id !== selected) readCard(text)
      play('select')
      return
    }
    const left = id.startsWith('q') ? id : selected,
      right = id.startsWith('a') ? id : selected
    select('')
    queue((list) => [...list, [left, right]])
  }

  // Each write uses the revision returned by the previous one. Keep unconfirmed
  // lines separate so a rejected answer can never invalidate another pair.
  const settle = useEffectEvent(
    (next: Snapshot, proposed: Record<string, string>, left: string) => {
      queue((list) => list.slice(1))
      const movedOn = !!selected || pending.length > 1
      if (next.outcome === 'correct') {
        match(proposed)
        win(next)
        show('correct')
        play(next.mathStars?.some((level) => !stars.includes(level)) ? 'reward' : 'correct')
      } else if (next.outcome === 'matched') {
        setRow(next)
        match(proposed)
        if (!movedOn) {
          show('matched')
          play('correct')
        }
      } else if (next.outcome === 'replaced') {
        setRow(next)
        match(next.challenge?.matched ?? {})
        queue([])
        select('')
        show('retry')
        play('encourage')
      } else if (next.outcome === 'retry') {
        setRow(next)
        if (!movedOn) {
          select(left)
          show('retry')
        }
        play('encourage')
      } else fail(true)
    },
  )
  const verify = useEffectEvent(([left, right]: [string, string]) => {
    if (!row || !q) return
    const proposed = { ...pairs, [left]: right }
    const key = crypto.randomUUID()
    const attempt = { challengeId: q.id, sequence: q.sequence, answer: { pairs: proposed } }
    void send(
      async () => {
        // Reuse the same version and idempotency key, including after a short rate limit.
        for (let retry = 0; ; retry++) {
          try {
            return await client.write(row, 'attempts', attempt, key)
          } catch (error) {
            if (
              !(error instanceof LearningThrottle) ||
              retry >= 2 ||
              !(error.seconds > 0 && error.seconds <= 5) ||
              !alive.current
            )
              throw error
            setThrottled(true)
            await new Promise((resolve) => setTimeout(resolve, error.seconds * 1000))
            if (!alive.current) throw error
            setThrottled(false)
          }
        }
      },
      (next) => settle(next, proposed, left),
    )
  })
  useEffect(() => {
    if (checking && playing && !disabled && !error) verify(checking)
  }, [checking, playing, disabled, error])

  if (error)
    return (
      <div className="ms-notice">
        <p role="alert">
          {t(
            'Sesi berubah atau koneksi terputus. Muat ulang untuk melanjutkan babak tersimpan.',
            'Session changed or disconnected. Reload to resume the saved round.',
          )}
        </p>
        <SecondaryButton onClick={() => location.reload()}>
          {t('Muat ulang', 'Reload')}
        </SecondaryButton>
      </div>
    )
  if (rounds < 0) return <p role="status">{t('Memuat level…', 'Loading levels…')}</p>
  if (!playing)
    return (
      <>
        {row?.challenge && row.stageVersion !== release && (
          <p>
            {t(
              'Memulai level akan menutup permainan lain. Progres yang tersimpan tetap aman.',
              'Starting a level closes the other game. Saved progress is kept.',
            )}
          </p>
        )}
        <MathSingleMap
          lang={lang}
          rounds={rounds}
          stars={stars}
          busy={busy || frozen}
          start={start}
        />
      </>
    )
  if (!row || !q?.questions || !q.answers) return null
  if (row.status === 'paused')
    return (
      <div className="ms-notice">
        <PrimaryButton onClick={() => start(number)} disabled={disabled}>
          {t('Lanjut bermain', 'Resume')}
        </PrimaryButton>
      </div>
    )
  const total = (q.round === 2 ? 5 : 0) + count
  const lines = [...Object.entries(pairs), ...pending]
  const { questions, answers } = q
  const message = {
    idle: t('Cari pasangannya!', 'Find a match!'),
    select: selected.startsWith('q')
      ? t('Pilih jawabannya!', 'Pick the answer!')
      : t('Pilih soalnya!', 'Pick the question!'),
    retry: t('Coba lagi, yuk!', 'Try again!'),
    matched: t('Tepat sekali!', 'Great match!'),
    correct:
      q.round === 1
        ? t('Hebat! Babak 2, yuk!', 'Great! On to round 2!')
        : t('Kita berhasil!', 'We did it!'),
  }[reaction]
  function deck(cards: MathCard[], side: 'left' | 'right') {
    return (
      <div
        className={'ms-deck ms-' + side}
        role="group"
        aria-label={side === 'left' ? t('Soal', 'Questions') : t('Jawaban', 'Answers')}
      >
        {cards.map(({ id, text }) => {
          const paired = !!pairs[id] || Object.values(pairs).includes(id)
          const queued = pending.some((pair) => pair.includes(id))
          const chosen = id === selected
          return (
            <button
              type="button"
              className="ms-card"
              key={id}
              data-id={id}
              data-state={paired ? 'paired' : queued ? 'pending' : chosen ? 'chosen' : 'ready'}
              data-wide={text[lang].length > 7}
              data-long={text[lang].length > 14}
              disabled={paired || queued || frozen || !!won}
              aria-pressed={chosen}
              aria-busy={queued}
              onClick={() => choose(id, text[lang])}
            >
              <span>{text[lang]}</span>
              {paired && <Check aria-label={t('Cocok', 'Matched')} />}
            </button>
          )
        })}
      </div>
    )
  }
  return (
    <div
      className="ms-board"
      data-reaction={reaction}
      data-still={quiet}
      data-level={number}
      data-round={q.round}
    >
      <IconButton
        icon="back"
        disabled={busy || !!checking}
        label={t('Kembali ke level', 'Back to levels')}
        onClick={back}
      />
      <div className="ms-heading">
        <h2>
          Level {number} · {lesson.name[lang]}
        </h2>
        <div className="ms-score">
          <strong>
            {t('Soal', 'Question')} {Math.min(10, total + 1)}/10
          </strong>
          <span aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} data-lit={i < total} />
            ))}
          </span>
        </div>
      </div>
      <div className="ms-summary">
        {t('Babak', 'Round')} <strong>{q.round}/2</strong>
        <small>
          {count}/5 {t('pasangan', 'pairs')}
        </small>
      </div>
      <div className="ms-message" role="status">
        {throttled && !selected
          ? t('Sebentar, ya…', 'One moment…')
          : checking && !selected
            ? t('Mencocokkan…', 'Checking…')
            : message}
      </div>
      {q.replacementHint && (
        <p className="ms-message" role="status">
          {t('Ada soal pengganti. ', 'Here is a new question. ') + lessonHint(number, en)}
        </p>
      )}
      <div className="ms-anchor" aria-hidden="true" />
      <div className="ms-table">
        {deck(q.questions, 'left')}
        {lines.length > 0 && (
          <svg
            className="ms-lines"
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {lines.map(([left, right], i) => {
              const order = questions.findIndex((card) => card.id === left)
              const from = 10 + 20 * order
              const to = 10 + 20 * answers.findIndex((card) => card.id === right)
              const bend = 34 + order * 8
              const line = `M0 ${from} C${bend - 6} ${from} ${bend + 6} ${to} 100 ${to}`
              return (
                <g key={left} data-left={left} data-state={i < count ? 'paired' : 'pending'}>
                  <path className="ms-thread" d={line} />
                  <path className="ms-core" d={line} />
                  {i === count - 1 && <path className="ms-flow" d={line} />}
                </g>
              )
            })}
          </svg>
        )}
        {deck(q.answers, 'right')}
      </div>
      {finished && (
        <div className="ms-finish">
          <PrimaryButton onClick={back}>{t('Peta level', 'Level map')}</PrimaryButton>
        </div>
      )}
    </div>
  )
}
