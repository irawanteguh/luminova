import { useState, useEffect, useRef, useMemo, useEffectEvent } from 'react'
import { useSearchParams } from 'react-router'
import { PrimaryButton, SecondaryButton } from '@/components/ui'
import { useScene } from '@/engine/animation/experience'
import { learningClient, type GardenPlay, type Snapshot } from './learning'
import { PuzzlePanel, lessons } from './PuzzlePanel'
import { catalog, type Language, type Stage } from './catalog'

type Props = {
  child: string
  demo: boolean
  lang: Language
  stage: Stage
  resultId: string | null
  sound: boolean
  reduced: boolean
  modal: boolean
  scene: (value: GardenPlay | null) => void
  pauseScene: (value: boolean) => void
  leave: () => void
}
export default function PuzzleGame({
  child,
  demo,
  lang,
  stage,
  resultId,
  sound,
  reduced,
  modal,
  scene,
  pauseScene,
  leave,
}: Props) {
  const client = useMemo(() => learningClient(child, demo), [child, demo])
  const [, route] = useSearchParams()
  const { play } = useScene()
  const [row, setRow] = useState<Snapshot | null>(null)
  const [intro, introduce] = useState(true)
  const [feedback, show] = useState('')
  const [lit, light] = useState<Snapshot['challenge']>(null)
  const [busy, wait] = useState(false)
  const [error, fail] = useState('')
  const [celebrating, celebrate] = useState(false)
  const focus = useRef<HTMLHeadingElement>(null)
  const pending = useRef(false)
  const mounted = useRef(false)
  const again = useRef<null | (() => void)>(null)
  const lastInput = useRef(0)
  const text = (id: string, en: string) => (lang === 'id' ? id : en)
  const q = row?.challenge
  const paused = row?.status === 'paused'
  const done = row?.status === 'completed'
  const other = catalog.stages.find(
    (s) => s.version === row?.stageVersion && s.version !== stage.version,
  )
  const kind = stage.version.split('-')[0] as import('./learning').PuzzleKind
  const { names } = lessons[kind][lang]
  function location(id?: string) {
    route(
      { world: stage.world, stage: stage.id, play: 'visual', ...(id ? { result: id } : {}) },
      { replace: true },
    )
  }
  function accept(next: Snapshot) {
    if (next.stageVersion !== stage.version || ['abandoned', 'expired'].includes(next.status))
      throw Error('410')
    setRow(next)
    if (next.status === 'completed') location(next.id)
  }
  async function load(reconcile?: string) {
    try {
      const current = await client.current(reconcile ?? resultId ?? 'current')
      if (!mounted.current) return
      lastInput.current = Date.now()
      if (current) {
        if (
          current.stageVersion !== stage.version &&
          !resultId &&
          catalog.stages.some((s) => s.version === current.stageVersion)
        ) {
          setRow(current)
          return
        }
        accept(current)
        introduce(false)
        show('')
        light(null)
      } else await send('', { stageVersionId: stage.version, taskMode: 'visual' }, null)
    } catch (e) {
      if (mounted.current) {
        fail(e instanceof Error ? e.message : 'network')
        again.current = () => {
          fail('')
          void load()
        }
      }
    }
  }
  async function send(
    op: string,
    body: object,
    source = row,
    key = crypto.randomUUID(),
    action = '',
  ) {
    if (pending.current) return
    pending.current = true
    wait(true)
    fail('')
    if ((body as { kind?: string }).kind !== 'heartbeat') lastInput.current = Date.now()
    try {
      const next = await client.write(source, op, body, key)
      if (!mounted.current) return
      if (next.status === 'abandoned') {
        if (action === 'switch') {
          setRow(null)
          window.setTimeout(() => {
            if (mounted.current) void load()
          }, 0)
        } else if (action === 'restart') {
          location()
          setRow(null)
          introduce(true)
          show('')
          light(null)
          setTimeout(() => {
            if (mounted.current)
              void send(
                '',
                { stageVersionId: stage.version, taskMode: next.taskMode, restart: true },
                null,
              )
          }, 0)
        } else leave()
        return
      }
      accept(next)
      if (op === 'attempts' && next.outcome) {
        show(next.outcome)
        if (next.outcome === 'correct') light(source?.challenge ?? null)
        if (!next.replayed) {
          play(next.newStar ? 'reward' : next.outcome === 'correct' ? 'correct' : 'encourage')
          celebrate(next.newStar && !reduced)
        }
      } else if (op === 'hints') show('')
      else if (!op) {
        show('')
        light(null)
        introduce(true)
        celebrate(false)
      }
    } catch (e) {
      if (!mounted.current) return
      const code = e instanceof Error ? e.message : 'network'
      fail(code)
      again.current = ['409', '412', '403', '410', '404'].includes(code)
        ? () => {
            fail('')
            void load(source?.id)
          }
        : () => void send(op, body, source, key, action)
    } finally {
      pending.current = false
      if (mounted.current) wait(false)
    }
  }
  useEffect(() => {
    if (!celebrating) return
    const timer = window.setTimeout(() => celebrate(false), 2400)
    return () => window.clearTimeout(timer)
  }, [celebrating])
  const boot = useEffectEvent(() => void load())
  useEffect(() => {
    mounted.current = true
    const start = window.setTimeout(() => boot(), 0)
    return () => {
      mounted.current = false
      window.clearTimeout(start)
      scene(null)
      pauseScene(false)
      window.speechSynthesis?.cancel()
    }
  }, [client, scene, pauseScene])
  const event = (kind: string, action = '') =>
    void send('events', { kind }, row, undefined, action)
  const pulse = useEffectEvent((stop: boolean) => {
    if (other || row?.status !== 'active' || error || pending.current) return
    if (stop || Date.now() - lastInput.current > 60000) event('pause')
    else event('heartbeat')
  })
  useEffect(() => {
    function hidden() {
      if (document.hidden) pulse(true)
    }
    document.addEventListener('visibilitychange', hidden)
    const timer = window.setInterval(() => pulse(document.hidden), 9000)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [])
  useEffect(() => {
    if (modal || document.hidden) pulse(true)
  }, [modal, row])
  useEffect(() => {
    pauseScene(paused || !!error)
    if (paused || !sound) window.speechSynthesis?.cancel()
  }, [paused, error, sound, pauseScene])
  useEffect(() => {
    focus.current?.focus({ preventScroll: true })
  }, [q?.id, paused, intro, done, feedback, celebrating, error])
  useEffect(() => {
    if (!row || error || paused || other) {
      scene(null)
      return
    }
    scene({
      kind,
      cue: lit?.cue ?? q?.cue,
      result: done ? 'completed' : feedback || (q?.hint ? 'hint' : ''),
    })
  }, [row, scene, q, lit, done, feedback, error, paused, kind, other])
  const back = (
    <SecondaryButton icon="back" onClick={leave}>
      {text('Kembali ke peta', 'Back to map')}
    </SecondaryButton>
  )
  const heading = (value: string) => (
    <h2 ref={focus} tabIndex={-1}>
      {value}
    </h2>
  )
  if (error)
    return (
      <>
        {heading(
          ['410', '404'].includes(error)
            ? text('Sesi atau versi ini telah berakhir.', 'This session or version ended.')
            : text('Permainan perlu disambungkan kembali.', 'Reconnect to the game.'),
        )}
        <PrimaryButton onClick={() => again.current?.()}>
          {text('Coba lagi', 'Retry')}
        </PrimaryButton>
        {back}
      </>
    )
  if (!row) return <p role="status">{text('Menyiapkan permainan…', 'Preparing the game…')}</p>
  if (other)
    return (
      <>
        {heading(text('Permainan masih terbuka', 'Game in progress'))}
        <p>{other.title[lang]}</p>
        <PrimaryButton
          onClick={() => route({ world: other.world, stage: other.id, play: row.taskMode })}
        >
          {text('Kembali bermain', 'Continue playing')}
        </PrimaryButton>
        <SecondaryButton disabled={busy} onClick={() => event('abandon', 'switch')}>
          {text('Simpan progres dan pindah', 'Keep progress and switch')}
        </SecondaryButton>
        {back}
      </>
    )
  if (done)
    return (
      <div className="lv-stack puzzle-summary">
        {heading(
          celebrating
            ? text('Bintang untukmu!', 'A star for you!')
            : text('Selamat dari Lumi!', 'Lumi says well done!'),
        )}
        {row.star && (
          <div
            className={celebrating ? 'puzzle-star shine' : 'puzzle-star'}
            aria-label={text('Satu bintang', 'One star')}
          >
            ★
          </div>
        )}
        {celebrating ? (
          <PrimaryButton onClick={() => celebrate(false)}>
            {text('Lewati perayaan', 'Skip celebration')}
          </PrimaryButton>
        ) : (
          <>
            <p>
              {row.checkpoint} {text('level selesai', 'levels completed')}
            </p>
            {names.map((n) => (
              <strong key={n} className="puzzle-level">
                ✓ {n}
              </strong>
            ))}
            <PrimaryButton
              disabled={busy}
              icon="play"
              onClick={() => {
                location()
                void send('', { stageVersionId: stage.version, taskMode: row.taskMode }, null)
              }}
            >
              {text('Main lagi', 'Play again')}
            </PrimaryButton>
            {back}
          </>
        )}
      </div>
    )
  if (paused)
    return (
      <>
        {heading(text('Saatnya jeda', 'Taking a break'))}
        <PrimaryButton icon="play" disabled={busy} onClick={() => event('resume')}>
          {text('Lanjut bermain', 'Resume play')}
        </PrimaryButton>
        <SecondaryButton disabled={busy} onClick={() => event('abandon', 'restart')}>
          {text('Mulai ulang', 'Restart')}
        </SecondaryButton>
        <SecondaryButton disabled={busy} onClick={() => event('abandon')}>
          {text('Keluar ke peta', 'Exit to map')}
        </SecondaryButton>
      </>
    )
  if (!q) return back
  return (
    <div className="lv-stack puzzle-play">
      <div className="aw-row">
        <strong>
          Level {lit?.levelId ?? q.levelId} / {names.length}
        </strong>
        <progress
          value={row.checkpoint}
          max={names.length}
          aria-label={text('Progres', 'Progress')}
        />
        <SecondaryButton icon="pause" disabled={busy} onClick={() => event('pause')}>
          {text('Jeda', 'Pause')}
        </SecondaryButton>
      </div>
      {heading(intro ? stage.title[lang] : names[(lit?.levelId ?? q.levelId) - 1]!)}
      <PuzzlePanel
        key={q.id}
        question={q}
        kind={kind}
        lang={lang}
        busy={busy}
        intro={intro}
        start={() => introduce(false)}
        feedback={feedback}
        next={() => {
          light(null)
          show('')
        }}
        hint={() => void send('hints', { challengeId: q.id })}
        answer={(pieces) =>
          void send('attempts', { challengeId: q.id, sequence: q.sequence, answer: { pieces } })
        }
        interact={() => {
          lastInput.current = Date.now()
          play('select')
          show('')
        }}
      />
    </div>
  )
}
