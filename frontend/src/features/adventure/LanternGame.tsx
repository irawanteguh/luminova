import { useState, useEffect, useRef, useMemo, useEffectEvent } from 'react'
import { useSearchParams } from 'react-router'
import { PrimaryButton, SecondaryButton } from '@/components/ui'
import { useScene } from '@/engine/animation/experience'
import { learningClient, lights, type GardenPlay, type Snapshot, type Tone } from './learning'
import { PuzzlePanel, lessons } from './PuzzlePanel'
import { catalog, type Language, type Stage } from './catalog'
import './lantern.css'

type Props = {
  child: string
  demo: boolean
  lang: Language
  stage: Stage
  mode: string
  resultId: string | null
  sound: boolean
  narration: boolean
  reduced: boolean
  modal: boolean
  scene: (value: GardenPlay | null) => void
  pauseScene: (value: boolean) => void
  leave: () => void
}
export default function LanternGame({
  child,
  demo,
  lang,
  stage,
  mode,
  resultId,
  sound,
  narration,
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
  const [selected, select] = useState('')
  const [feedback, show] = useState('')
  const [lit, light] = useState<Snapshot['challenge']>(null)
  const [busy, wait] = useState(false)
  const [error, fail] = useState('')
  const [celebrating, celebrate] = useState(false)
  const [direct, toggle] = useState(false)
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
  const kind = (stage.id === 'kebun-lentera' ? undefined : stage.version.split('-')[0]) as
    import('./learning').PuzzleKind | undefined
  const lesson = kind ? lessons[kind][lang] : null
  const title = lesson
    ? stage.title[lang]
    : text(
        'Halo, teman kecil! Yuk, bantu Lumi menyalakan lentera ajaib!',
        'Hello, friend! Help Lumi light the magic lanterns!',
      )
  const instruction = text(
    'Pilih cahaya yang sama dengan lentera.',
    'Choose the light that matches the lantern.',
  )
  const names = lesson
    ? lesson.names
    : lang === 'id'
      ? ['Temukan Cahaya', 'Pasangkan Cahaya', 'Lentera Ajaib']
      : ['Find the Light', 'Match the Light', 'Magic Lantern']
  const hint =
    q?.hint === 'compare'
      ? text(
          'Lihat tudung lentera, lalu lihat tiap cahaya.',
          'Look at the lantern shade, then each light.',
        )
      : q?.hint === 'example'
        ? text('Contoh lain, ungu bertemu ungu.', 'Another example, purple goes with purple.')
        : instruction
  const message =
    feedback === 'correct'
      ? text('Hebat! Kedua cahaya ini sama!', 'Great! The lights match!')
      : feedback === 'retry'
        ? text('Hampir berhasil! Yuk, kita coba lagi.', 'So close! Let’s try again.')
        : hint
  function location(id?: string) {
    route(
      { world: stage.world, stage: stage.id, play: mode, ...(id ? { result: id } : {}) },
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
        select('')
        light(null)
      } else await send('', { stageVersionId: stage.version, taskMode: mode }, null)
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
          select('')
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
        if (next.outcome === 'retry') select('')
      } else if (op === 'hints') show('')
      else if (!op) {
        show('')
        light(null)
        select('')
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
  function submit(id = selected) {
    if (
      !q ||
      paused ||
      intro ||
      busy ||
      error ||
      lit ||
      !q.options.some((option) => option.id === id)
    )
      return
    select(id)
    void send('attempts', { challengeId: q.id, sequence: q.sequence, answer: { optionId: id } })
  }
  function choose(id: string) {
    if (!q || intro || busy || paused || lit || error) return
    lastInput.current = Date.now()
    if (direct || selected === id) submit(id)
    else {
      select(id)
      show('')
      play('select')
    }
  }
  const pick = useEffectEvent((id: string) => choose(id))
  const place = useEffectEvent(() => submit())
  useEffect(() => {
    if (!row || error || paused || other) {
      scene(null)
      return
    }
    scene({
      kind,
      cue: lit?.cue ?? q?.cue,
      target: lit?.target ?? q?.target ?? 'sun',
      options: intro ? [] : (lit?.options ?? q?.options ?? []),
      selected,
      result: done ? 'completed' : feedback || (kind && q?.hint ? 'hint' : ''),
      choose: (id) => pick(id),
      submit: () => place(),
    })
  }, [row, scene, q, intro, selected, lit, done, feedback, error, paused, kind, other])
  function describe(tone: Tone) {
    const value = lights[tone]
    return value[lang === 'id' ? 1 : 2] + (q?.taskMode === 'symbol' ? ' ' + value[3] : '')
  }
  function speak() {
    const voice = window.speechSynthesis
      .getVoices()
      .find((v) => v.localService && v.lang.startsWith(lang))
    if (!voice) return
    window.speechSynthesis.cancel()
    const line = new SpeechSynthesisUtterance(intro ? title : message)
    line.voice = voice
    window.speechSynthesis.speak(line)
  }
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
      <div className="lv-stack lantern-summary">
        {heading(
          celebrating
            ? text('Bintang untukmu!', 'A star for you!')
            : text('Selamat dari Lumi!', 'Lumi says well done!'),
        )}
        {row.star && (
          <div
            className={celebrating ? 'lantern-star shine' : 'lantern-star'}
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
              {row.checkpoint}{' '}
              {lesson
                ? text('level selesai', 'levels completed')
                : text('lentera menyala', 'lanterns lit')}
            </p>
            {names.map((n) => (
              <strong key={n} className="lantern-level">
                {lesson ? '✓' : <span aria-hidden="true" />} {n}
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
    <div className="lv-stack lantern-play">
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
      {heading(intro ? title : names[(lit?.levelId ?? q.levelId) - 1]!)}
      {lesson && kind ? (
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
      ) : intro ? (
        <>
          <p>
            {text(
              'Lihat, hijau menuju hijau. Sekarang giliranmu!',
              'Watch green go to green. Now your turn!',
            )}
          </p>
          <div className="lantern-example" data-still={reduced}>
            ● → ◉
          </div>
          <PrimaryButton icon="play" disabled={busy} onClick={() => introduce(false)}>
            {text('Giliranku', 'My turn')}
          </PrimaryButton>
        </>
      ) : (
        <>
          <p role="status">{message}</p>
          {lit ? (
            <PrimaryButton
              icon="play"
              onClick={() => {
                select('')
                light(null)
                show('')
              }}
            >
              {text('Level berikutnya', 'Next level')}
            </PrimaryButton>
          ) : (
            <>
              {q.hint === 'example' && (
                <div className="lantern-example violet" data-still={reduced}>
                  ● → ◉
                </div>
              )}
              <button
                className="lantern-target"
                data-hint={q.hint}
                disabled={!selected || busy}
                onClick={() => submit()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  submit(e.dataTransfer.getData('text/plain'))
                }}
              >
                <span style={{ background: lights[q.target!][0] }}>
                  {q.taskMode === 'symbol' ? lights[q.target!][3] : ''}
                </span>
                {text('Lentera', 'Lantern')} {describe(q.target!)}
              </button>
              <div className="lantern-orbs" data-retry={feedback === 'retry' && !reduced}>
                {q.options.map((o) => (
                  <button
                    key={o.id}
                    draggable
                    disabled={busy}
                    aria-pressed={selected === o.id}
                    onDragStart={(e) => {
                      select(o.id)
                      e.dataTransfer.setData('text/plain', o.id)
                    }}
                    onPointerDown={(e) => {
                      if (e.pointerType === 'touch')
                        e.currentTarget.setPointerCapture(e.pointerId)
                    }}
                    onPointerUp={(e) => {
                      if (
                        e.pointerType === 'touch' &&
                        document
                          .elementFromPoint(e.clientX, e.clientY)
                          ?.closest('.lantern-target')
                      )
                        submit(o.id)
                    }}
                    onClick={() => choose(o.id)}
                  >
                    <span style={{ backgroundColor: lights[o.ref as Tone][0] }}>
                      {q.taskMode === 'symbol' ? lights[o.ref as Tone][3] : ''}
                    </span>
                    {describe(o.ref as Tone)}
                  </button>
                ))}
              </div>
              <p>
                {selected
                  ? text('Ketuk lentera untuk menyalakannya.', 'Tap the lantern to light it.')
                  : text('Ketuk atau geser cahaya.', 'Tap or drag a light.')}
              </p>
              <div className="aw-row">
                <SecondaryButton
                  disabled={busy}
                  onClick={() => void send('hints', { challengeId: q.id })}
                >
                  {text('Bantuan', 'Hint')}
                </SecondaryButton>
                <SecondaryButton selected={direct} onClick={() => toggle(!direct)}>
                  {text('Sekali ketuk', 'One tap')}
                </SecondaryButton>
              </div>
            </>
          )}
        </>
      )}
      {!lesson &&
        sound &&
        narration &&
        window.speechSynthesis
          ?.getVoices()
          .some((v) => v.localService && v.lang.startsWith(lang)) && (
          <SecondaryButton icon="audio" onClick={speak}>
            {text('Dengarkan', 'Listen')}
          </SecondaryButton>
        )}
    </div>
  )
}
