import { type ReactNode, useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Check, Ellipsis, Flag, Swords, Timer, Trophy, UsersRound, Star } from 'lucide-react'
import { GhostButton, PrimaryButton, SecondaryButton, Skeleton, Modal } from '@/components/ui'
import { useScene } from '@/engine/animation/experience'
import type { Lumi } from '@/engine/character/config'
import { MathSingleMap } from './MathSingleMap'
import { battleRequest, fits, type BattleData, type Battle, type Pairs } from './battleRules'
import levels from '../../../../config/math-single.json'
import type { Language } from './catalog'
import type { MathCard } from './learning'
import { BattleArena } from './BattleArena'
import './mathBattle.css'

type Props = {
  host: string
  avatar: Lumi
  lang: Language
  quiet: boolean
  frozen: boolean
  controls: (close: () => void) => ReactNode
}
type Side = { selected: string; sets: Pairs[]; feedback: 'ready' | 'retry' | 'match' }
const empty = (): Side => ({ selected: '', sets: [], feedback: 'ready' })
const count = (side: Side) => side.sets.reduce((sum, set) => sum + Object.keys(set).length, 0)
const base = { world: 'math-mountain', stage: 'math-battle' }

export default function MathBattle({ host, avatar, lang, quiet, frozen, controls }: Props) {
  const [params, route] = useSearchParams()
  const [data, load] = useState<BattleData | null>(null)
  const [level, chooseLevel] = useState(0)
  const [opponent, chooseOpponent] = useState('')
  const [rounds, chooseRounds] = useState(3)
  const [questions, chooseQuestions] = useState(5)
  const [timed, setTimed] = useState(false)
  const [faceToFace, setFaceToFace] = useState(() =>
    params.has('seats')
      ? params.get('seats') === 'face'
      : window.matchMedia('(any-pointer: coarse), (max-width: 64rem)').matches,
  )
  const [busy, wait] = useState(false)
  const [error, fail] = useState(false)
  const [panel, setPanel] = useState<'menu' | 'leave' | null>(null)
  const closePanel = () => setPanel(null)
  const [expiry, setExpiry] = useState(0)
  const [seconds, tick] = useState(0)
  const [footerHeight, setFooterHeight] = useState(0)
  const measureFooter = useCallback((element: HTMLDivElement | null) => {
    if (!element) return
    const observer = new ResizeObserver(() => setFooterHeight(element.offsetHeight))
    observer.observe(element, { box: 'border-box' })
    return () => observer.disconnect()
  }, [])
  const [sides, render] = useState([empty(), empty()])
  const latest = useRef(sides)
  const locked = useRef(false)
  const lastServerContact = useRef(0)
  const playCsrf = useRef<string | undefined>(undefined)
  const keepAlive = useRef<Promise<BattleData | null> | null>(null)
  const touchedCards = useRef(new WeakSet<HTMLButtonElement>())
  const abort = useRef<AbortController | null>(null)
  const { play } = useScene()
  const playing = params.has('play')
  const game = playing ? data?.game : null
  const facing = playing && params.has('seats') ? params.get('seats') === 'face' : faceToFace
  const t = (id: string, en: string) => (lang === 'en' ? en : id)
  function accept(result: BattleData) {
    lastServerContact.current = Date.now()
    playCsrf.current = result.csrf
    const time = result.game?.deadline
    const left = time ? Math.max(0, time - result.now) : 0
    setExpiry(time ? Date.now() + left * 1000 : 0)
    tick(left)
    load(result)
  }
  useEffect(() => {
    const ctrl = new AbortController()
    abort.current = ctrl
    battleRequest(host, ctrl.signal)
      .then((res) => {
        if (ctrl.signal.aborted) return
        accept(res)
        chooseOpponent(res.profiles.find((p) => p.id !== host)?.id ?? '')
      })
      .catch(() => {
        if (!ctrl.signal.aborted) fail(true)
      })
    return () => ctrl.abort()
  }, [host])
  useEffect(() => {
    if (playing && data && !game) route(base, { replace: true })
  }, [playing, game, data, route])
  async function submit(action: 'start' | 'finish' | 'leave' | 'next', options: object = {}) {
    const signal = abort.current?.signal
    if (locked.current || !signal || !data) return
    locked.current = true
    wait(true)
    const body =
      action === 'start'
        ? { action, level, rounds, questions, timed, opponent, ...options }
        : { action, id: game?.id, round: game?.round, ...options }
    try {
      await keepAlive.current
      if (signal.aborted) return
      const result = await battleRequest(host, signal, {
        csrf: playCsrf.current ?? data.csrf,
        body,
      })
      if (signal.aborted) return
      accept(result)
      if (action === 'finish') {
        closePanel()
        play('reward')
      } else {
        latest.current = [empty(), empty()]
        render(latest.current)
        if (action === 'start')
          route({ ...base, play: 'battle', seats: facing ? 'face' : 'side' })
        if (action === 'leave') {
          chooseLevel(0)
          closePanel()
          route(base, { replace: true })
        }
      }
    } catch {
      if (!signal.aborted) fail(true)
    } finally {
      locked.current = false
      if (!signal.aborted) wait(false)
    }
  }
  const finish = () => void submit('finish', { answers: latest.current.map((s) => s.sets) })
  const clock = useEffectEvent(() => {
    const left = Math.max(0, Math.ceil((expiry - Date.now()) / 1000))
    tick(left)
    if (left === 0 && !error) finish()
  })
  useEffect(() => {
    if (!expiry || game?.status !== 'playing' || error) return
    const timer = window.setInterval(clock, 200)
    return () => window.clearInterval(timer)
  }, [expiry, game?.status, error])
  function choose(index: number, renderedBatch: number, id: string) {
    if (
      frozen ||
      panel ||
      locked.current ||
      game?.status !== 'playing' ||
      (expiry && Date.now() >= expiry)
    )
      return
    const side = latest.current[index]!
    const batch = Math.floor(count(side) / 5)
    if (batch !== renderedBatch) return
    const deck = game.decks[batch]
    const pairs = side.sets[batch] ?? {}
    if (!deck || pairs[id] || Object.values(pairs).includes(id)) return
    const signal = abort.current?.signal
    // Refresh the browser session during play without restoring or resetting either board.
    if (signal && !keepAlive.current && Date.now() - lastServerContact.current >= 60_000) {
      lastServerContact.current = Date.now()
      keepAlive.current = battleRequest(host, signal)
        .then((result) => {
          if (!signal.aborted) playCsrf.current = result.csrf
          return result
        })
        .catch(() => null)
        .finally(() => {
          keepAlive.current = null
        })
    }
    const updated = { ...side }
    if (!side.selected || side.selected[0] === id[0]) {
      updated.selected = side.selected === id ? '' : id
      updated.feedback = 'ready'
      play('select')
    } else {
      const left = id[0] === 'q' ? id : side.selected,
        right = id[0] === 'a' ? id : side.selected
      const question = deck.questions.find((c) => c.id === left)
      const answer = deck.answers.find((c) => c.id === right)
      if (!question || !answer) return
      if (fits(question.text.id, answer.text.id)) {
        updated.sets = [...side.sets.slice(0, batch), { ...pairs, [left]: right }]
        updated.selected = ''
        updated.feedback = 'match'
        play('correct')
      } else {
        updated.selected = left
        updated.feedback = 'retry'
        play('encourage')
      }
    }
    latest.current = latest.current.map((s, i) => (i === index ? updated : s))
    render(latest.current)
    if (count(updated) === game.questions) finish()
  }
  if (error)
    return (
      <div className="mb-notice">
        <p role="alert">
          {t(
            'Sesi berubah atau koneksi terputus. Muat ulang untuk memeriksa ronde.',
            'Session changed or disconnected. Reload to check the round.',
          )}
        </p>
        <PrimaryButton onClick={() => location.reload()}>
          {t('Muat ulang', 'Reload')}
        </PrimaryButton>
      </div>
    )
  if (!data) return <Skeleton label="Battle" />
  const rivals = data.profiles.filter((p) => p.id !== host)
  const name = (id: string) => data.profiles.find((p) => p.id === id)?.alias ?? ''
  if (!rivals.length)
    return (
      <div className="mb-notice">
        <UsersRound size={52} />
        <h2>{t('Battle perlu 2 profil anak', 'Battle needs two child profiles')}</h2>
        <p>
          {t(
            'Baru ada 1 profil. Tambahkan satu profil lagi di Ruang Keluarga untuk bermain berdua.',
            'There is only one profile. Add another profile in Family Space to play together.',
          )}
        </p>
        <a href="/keluarga">{t('Ke Ruang Keluarga', 'Go to Family Space')}</a>
      </div>
    )
  if (!game) {
    if (!level)
      return (
        <MathSingleMap
          lang={lang}
          rounds={0}
          busy={busy || frozen}
          battle
          start={(n) => {
            chooseLevel(n)
            window.scrollTo(0, 0)
          }}
        />
      )
    const options = (
      label: string,
      values: number[],
      value: number,
      choose: (v: number) => void,
    ) => (
      <fieldset>
        <legend>{label}</legend>
        <div className="mb-options">
          {values.map((v) => (
            <button key={v} aria-pressed={v === value} onClick={() => choose(v)}>
              {v}
            </button>
          ))}
        </div>
      </fieldset>
    )
    return (
      <div className="mb-setup">
        <h2>
          Level {level} · {levels[level - 1]!.name[lang]}
        </h2>
        <div className="mb-versus">
          <strong>{name(host)}</strong>
          <b>VS</b>
          <strong>{name(opponent)}</strong>
        </div>
        {rivals.length > 1 && (
          <fieldset>
            <legend>{t('Pilih lawan', 'Choose an opponent')}</legend>
            <div className="mb-options">
              {rivals.map((p, i) => (
                <button
                  key={p.id}
                  aria-pressed={opponent === p.id}
                  onClick={() => chooseOpponent(p.id)}
                >
                  {i + 1} · {p.alias}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <div className="mb-rules">
          {options(t('Jumlah ronde', 'Rounds'), [3, 5, 7], rounds, chooseRounds)}
          {options(
            t('Soal per ronde', 'Questions per round'),
            [5, 10, 15],
            questions,
            chooseQuestions,
          )}
        </div>
        <fieldset className="mb-seats">
          <legend>{t('Posisi pemain', 'Seating')}</legend>
          <div className="mb-options">
            {[true, false].map((face) => (
              <button
                key={String(face)}
                aria-pressed={faceToFace === face}
                onClick={() => setFaceToFace(face)}
              >
                {face ? t('Berhadapan', 'Face to face') : t('Berdampingan', 'Side by side')}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="mb-timer">
          <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
          <Timer aria-hidden="true" /> {t('Gunakan timer', 'Enable timer')} · {questions / 5}
          {t(' menit per ronde', ' min per round')}
        </label>
        <p>
          {timed
            ? t(
                'Yang lebih dulu selesai menang. Saat waktu habis, jawaban benar terbanyak menang.',
                'Finish first to win. When time runs out, the most matches win.',
              )
            : t(
                'Main berdua di satu layar. Yang selesai lebih dulu menang ronde ini.',
                'Play together on one screen. Finish first to win the round.',
              )}
        </p>
        <div className="mb-actions">
          <SecondaryButton disabled={busy} onClick={() => chooseLevel(0)}>
            {t('Ganti level', 'Change level')}
          </SecondaryButton>
          <PrimaryButton
            disabled={busy || frozen || !opponent}
            onClick={() => void submit('start')}
          >
            <Swords />
            {t('Mulai Battle', 'Start Battle')}
          </PrimaryButton>
        </div>
      </div>
    )
  }
  const names = [name(host), name(game.opponent)]
  const live = game.status === 'playing'
  const final = game.status === 'done'
  const winner = !final
    ? null
    : game.wins[0] === game.wins[1]
      ? 'tie'
      : game.wins[0] > game.wins[1]
        ? 0
        : 1
  const scores = live ? sides.map(count) : game.scores
  const wonBy = (totals: number[]) =>
    totals[0] === totals[1]
      ? t('Seri!', 'A tie!')
      : names[totals[0]! > totals[1]! ? 0 : 1] + t(' menang!', ' wins!')
  const feedback = (side: Side) =>
    side.feedback === 'retry'
      ? t('Coba lagi!', 'Try again!')
      : side.feedback === 'match'
        ? t('Cocok!', 'Match!')
        : side.selected
          ? side.selected.startsWith('q')
            ? t('Pilih jawaban', 'Pick an answer')
            : t('Pilih soal', 'Pick a question')
          : t('Cari pasangan', 'Find a match')
  const roundStatus = (
    <div className="mb-round">
      {facing ? `Lv. ${game.level} · ` : <Flag size={16} />}
      {t('Ronde', 'Round')} {game.round}/{game.rounds}
      {game.timed && live && (
        <strong>
          <Timer size={17} />
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
        </strong>
      )}
    </div>
  )
  const result = (index = 0) =>
    final ? (
      <div className="mb-finale" ref={index === 0 ? measureFooter : undefined}>
        <GhostButton icon="stage" disabled={busy} onClick={() => void submit('leave')}>
          {t('Peta level', 'Level map')}
        </GhostButton>
        <GhostButton
          icon="replay"
          disabled={busy || frozen}
          onClick={() =>
            void submit('start', {
              level: game.level,
              opponent: game.opponent,
              rounds: game.rounds,
              questions: game.questions,
              timed: game.timed,
            })
          }
        >
          {t('Main kembali', 'Play again')}
        </GhostButton>
      </div>
    ) : (
      <div className="mb-results" role={index === 0 ? 'status' : undefined}>
        <Trophy size={56} fill="#ffcf3b" />
        <h2>{wonBy(game.scores)}</h2>
        <p>
          {t('Ronde', 'Round')} {game.round} · {game.scores.join(' – ')}{' '}
          {t('jawaban benar', 'correct answers')}
        </p>
        <div className="mb-versus">
          <strong>
            {names[0]} · {game.wins[0]}
          </strong>
          <b>VS</b>
          <strong>
            {names[1]} · {game.wins[1]}
          </strong>
        </div>
        <p>{t('Ronde dimenangkan', 'Rounds won')}</p>
        <div className="mb-actions">
          <SecondaryButton disabled={busy} onClick={() => void submit('leave')}>
            {t('Peta level', 'Level map')}
          </SecondaryButton>
          <PrimaryButton disabled={busy || frozen} onClick={() => void submit('next')}>
            {t('Ronde berikutnya', 'Next round')}
          </PrimaryButton>
        </div>
      </div>
    )
  function board(b: Battle, index: number) {
    const side = sides[index]!
    const batch = Math.min(b.decks.length - 1, Math.floor(count(side) / 5))
    const deck = b.decks[batch]
    const pairs = side.sets[batch] ?? {}
    if (!deck) return null
    const column = (cards: MathCard[]) => (
      <div className="mb-column">
        {cards.map(({ id, text }) => {
          const paired = !!pairs[id] || Object.values(pairs).includes(id)
          return (
            <button
              key={id}
              data-long={text[lang].length > 14}
              data-wide={text[lang].length > 7}
              data-paired={paired}
              aria-pressed={side.selected === id}
              disabled={paired || busy || frozen || !!panel}
              onPointerDown={(event) => {
                const button = event.currentTarget
                if (event.pointerType !== 'touch') {
                  touchedCards.current.delete(button)
                  return
                }
                event.preventDefault()
                touchedCards.current.add(button)
                choose(index, batch, id)
              }}
              onClick={(event) => {
                // Some browsers send a compatibility click after the touch pointer event.
                const click = event.nativeEvent as PointerEvent & {
                  sourceCapabilities?: { firesTouchEvents?: boolean }
                }
                if (
                  event.detail === 0 ||
                  (click.pointerType !== 'touch' &&
                    !click.sourceCapabilities?.firesTouchEvents &&
                    !touchedCards.current.has(event.currentTarget))
                )
                  choose(index, batch, id)
              }}
            >
              <span>{text[lang]}</span>
              {paired && <Check aria-hidden="true" />}
            </button>
          )
        })}
      </div>
    )
    return (
      <section key={index} className="mb-team" data-team={index} aria-label={names[index]}>
        <div className="mb-banner">
          <span>{names[index]}</span>
          <strong>
            <Trophy size={19} />
            {b.wins[index]}
          </strong>
          {facing && roundStatus}
        </div>
        <div className="mb-cards" key={batch}>
          {column(deck.questions)}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {Object.entries(pairs).map(([left, right]) => {
              const from = 10 + 20 * deck.questions.findIndex((c) => c.id === left)
              const to = 10 + 20 * deck.answers.findIndex((c) => c.id === right)
              return <path key={left} d={`M0 ${from} C45 ${from} 55 ${to} 100 ${to}`} />
            })}
          </svg>
          {column(deck.answers)}
        </div>
        <div className="mb-progress">
          <b aria-live="polite">{feedback(side)}</b>
          <progress value={scores[index]} max={b.questions} aria-label={names[index]} />
          <strong>
            {scores[index]}/{b.questions}
          </strong>
        </div>
      </section>
    )
  }
  return (
    <div className="mb-game" data-still={quiet} data-facing={facing} data-final={final}>
      <BattleArena
        winner={winner}
        footerHeight={footerHeight}
        facing={facing}
        avatar={avatar}
        opponent={game.opponent}
        quiet={quiet || frozen || !!panel}
        scores={scores}
      />
      {final ? (
        <p className="mb-summary" role="status">
          {wonBy(game.wins)} {names[0]} · {game.wins[0]}, {names[1]} · {game.wins[1]}
        </p>
      ) : (
        <div className="mb-tools">
          <GhostButton
            aria-label={t('Menu Battle', 'Battle menu')}
            aria-haspopup="dialog"
            disabled={busy}
            onClick={() => setPanel('menu')}
          >
            <Ellipsis size={25} aria-hidden="true" />
          </GhostButton>
        </div>
      )}
      {!facing && !final && (
        <div className="mb-title">
          <h2>
            Battle · Level {game.level} · {levels[game.level - 1]!.name[lang]}
          </h2>
          {roundStatus}
        </div>
      )}
      {!final && (
        <div className="mb-vs" aria-hidden="true">
          VS
        </div>
      )}
      {live ? (
        <>
          {board(game, 0)}
          {board(game, 1)}
          {!facing && (
            <div className="mb-race" aria-hidden="true">
              <Star fill="#ffce40" />
              {scores.map((score, i) => (
                <div key={i}>
                  <i style={{ height: (score / game.questions) * 100 + '%' }} />
                </div>
              ))}
            </div>
          )}
        </>
      ) : facing ? (
        names.map((name, index) => (
          <section className="mb-team" key={index} data-team={index} aria-label={name}>
            {result(index)}
          </section>
        ))
      ) : (
        result()
      )}
      {panel === 'menu' && (
        <Modal open title={t('Menu Battle', 'Battle menu')} onClose={closePanel}>
          <div className="mb-options-menu">
            {controls(closePanel)}
            <SecondaryButton
              icon="back"
              disabled={busy}
              onClick={() => (live ? setPanel('leave') : void submit('leave'))}
            >
              {t('Kembali ke level', 'Back to levels')}
            </SecondaryButton>
          </div>
          {game.timed && live && (
            <p>{t('Waktu ronde tetap berjalan.', 'The round timer keeps running.')}</p>
          )}
        </Modal>
      )}
      {panel === 'leave' && (
        <Modal open title={t('Keluar dari Battle?', 'Leave Battle?')} onClose={closePanel}>
          <p>{t('Pertandingan ini akan berakhir.', 'This match will end.')}</p>
          <div className="mb-actions">
            <SecondaryButton onClick={closePanel}>
              {t('Lanjut bermain', 'Resume')}
            </SecondaryButton>
            <PrimaryButton disabled={busy} onClick={() => void submit('leave')}>
              {t('Keluar', 'Leave')}
            </PrimaryButton>
          </div>
        </Modal>
      )}
    </div>
  )
}
