import { useState, useEffect, useEffectEvent, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router'
import {
  SecondaryButton as Button,
  PrimaryButton,
  IconButton,
  TrailModel,
  TrailPath,
} from '@/components/ui'
import { learningClient, type Snapshot } from './learning'
import { initial, previewRoute, simulate, type Board, type Frame } from './robo'
import { RoboEditor } from './RoboEditor'
import { Star, LockKeyhole, Play } from 'lucide-react'
import levels from '../../../../config/robo-rules.json'

function LevelPath({
  best,
  lang,
  disabled,
  start,
}: {
  best: number
  lang: Props['lang']
  disabled: boolean
  start: (level: number) => void
}) {
  const en = lang === 'en'
  return (
    <div className="rr-path">
      <TrailPath className="rr-levels" completed={best}>
        {levels.map((level, i) => {
          const n = i + 1
          const done = n <= best
          const locked = n > best + 1
          return (
            <li key={n}>
              <button
                type="button"
                disabled={locked || disabled}
                aria-current={n === best + 1 ? 'step' : undefined}
                aria-label={String(n)}
                aria-description={
                  level.name[lang] +
                  (done
                    ? en
                      ? ' · Completed'
                      : ' · Selesai'
                    : locked
                      ? en
                        ? ' · Locked'
                        : ' · Terkunci'
                      : '')
                }
                onClick={() => start(n)}
              >
                <TrailModel kind="level" number={n}>
                  {done && (
                    <Star className="rr-earned" fill="var(--color-sun)" aria-hidden="true" />
                  )}
                  {!done && !locked && (
                    <Play className="rr-go" fill="currentColor" aria-hidden="true" />
                  )}
                  {locked && <LockKeyhole className="rr-locked" aria-hidden="true" />}
                </TrailModel>
                {level.name[lang]}
              </button>
            </li>
          )
        })}
      </TrailPath>
      {best > 0 && (
        <p>
          {en
            ? 'Select a starred level to practise without losing progress.'
            : 'Pilih level berbintang untuk berlatih tanpa mengubah progres.'}
        </p>
      )}
    </div>
  )
}

const release = 'robo-rules-1'
const reasons: Record<string, [string, string]> = {
  short: ['Tambah blok agar Lumi sampai ke bintang.', 'Add blocks to reach the star.'],
  edge: ['Lumi keluar papan. Cek jumlah langkahmu.', 'Off the board. Check your steps.'],
  blocked: [
    'Jalan tertutup. Cari belokan, dorong peti atau buka gerbang.',
    'Path blocked. Turn, push a crate or open a gate.',
  ],
  hole: ['Ada lubang! Dorong peti ke dalamnya dulu.', 'A pit! Push a crate into it first.'],
  moves: ['Langkah habis. Coba jalur yang lebih pendek.', 'Out of moves. Try a shorter path.'],
  limit: [
    'Terlalu banyak perintah. Kurangi pengulangan.',
    'Too many instructions. Try fewer repeats.',
  ],
  button: ['Berdirilah di atas tombol dulu.', 'Stand on a button first.'],
  push: ['Dorong peti ke petak kosong atau lubang.', 'Push a crate onto an empty tile or pit.'],
  invalid: [
    'Periksa isi Jika dan Ulangi. Maksimal dua tingkat pengulangan.',
    'Check If and Repeat contents. Nest repeats at most twice.',
  ],
}
type Props = {
  child: string
  demo: boolean
  lang: 'id' | 'en'
  scene: (x: Board | null) => void
  quiet: boolean
  frozen: boolean
  pauseScene: (v: boolean) => void
  leave: () => void
}
export default function RoboRules({
  child,
  demo,
  lang,
  scene,
  quiet,
  frozen,
  pauseScene,
  leave,
}: Props) {
  const [params, route] = useSearchParams(),
    client = useMemo(() => learningClient(child, demo), [child, demo])
  const [row, setRow] = useState<Snapshot | null>(null),
    [best, setBest] = useState(-1),
    [error, fail] = useState(false),
    [busy, wait] = useState(false),
    [retired, old] = useState(false)
  const [program, edit] = useState<string[]>([]),
    [trace, setTrace] = useState<Frame[]>([]),
    [index, seek] = useState(-1),
    [paused, pause] = useState(false),
    [hidden, setHidden] = useState(document.hidden),
    [invalid, warn] = useState(false),
    [hint, help] = useState(false)
  const emptyLoop = program.some((op, i) => op.startsWith('x') && program[i + 1] === 'end')
  const [won, win] = useState<Snapshot | null>(null)
  const en = lang === 'en',
    t = (id: string, eng: string) => (en ? eng : id)
  const play = params.has('play'),
    base = { world: 'coding-city', stage: 'robo-rules' }
  const q = play && row?.stageVersion === release ? row.challenge : null,
    arena = q?.arena
  const frame = trace[index],
    running = trace.length > 0 && !frame?.reason
  const celebration = t('Kita berhasil!', 'We did it!')
  const feedback = won
    ? celebration
    : frame?.reason && frame.reason !== 'win'
      ? ({
          short:
            frame.grid[frame.pos] === 'S'
              ? t(
                  'Tekan tombol dulu! Pilih «Jika di tombol → Aktifkan».',
                  'On the switch! Choose “If on button → Activate”.',
                )
              : frame.grid[frame.pos] === 's'
                ? t('Gerbang terbuka! Ayo maju.', 'Gate open! Let’s move.')
                : t('Hmm… kurang langkah, ya?', 'Hmm… a few more steps?'),
          edge: t('Ups, aku jatuh! Coba kurangi langkahku.', 'Oops, I fell! Try fewer steps.'),
          blocked: t('Jalanku tertutup. Coba belok?', 'My path is blocked. Shall we turn?'),
          hole: t('Bagaimana cara menyeberang?', 'How do I cross this gap?'),
          button: t('Di mana tombolnya?', 'Where is the switch?'),
          push: t('Ke mana petinya harus kudorong?', 'Which way should I push?'),
        }[frame.reason] ?? t('Hmm… coba cara lain, yuk!', 'Hmm… let’s try another way!'))
      : undefined
  const lock = useRef(false)
  useEffect(() => {
    let live = true
    client
      .overview()
      .then((data) => {
        if (live) {
          setBest(data.roboBest)
          old(!!data.retired)
          if (data.id) setRow(data as Snapshot)
        }
      })
      .catch(() => {
        if (live) fail(true)
      })
    return () => {
      live = false
      scene(null)
      pauseScene(false)
    }
  }, [client, scene, pauseScene])
  useEffect(() => {
    const guide = hint && arena && !feedback ? previewRoute(arena, program) : undefined
    scene(arena ? { arena, frame: frame ?? initial(arena), feedback, guide } : null)
  }, [scene, arena, frame, feedback, hint, program])
  useEffect(() => {
    pauseScene(paused || !!error)
  }, [paused, pauseScene, error])
  function reset() {
    setTrace([])
    seek(-1)
    pause(false)
    warn(false)
  }
  function fresh() {
    reset()
    edit([])
    help(false)
    win(null)
  }
  async function send(fn: () => Promise<Snapshot>) {
    if (lock.current) return
    lock.current = true
    wait(true)
    try {
      const next = await fn()
      setBest(next.stageVersion === release ? next.best : best)
      if (next.outcome === 'correct') {
        win(next)
      } else
        setRow((prev) =>
          prev?.challenge && next.challenge && prev.challenge.id === next.challenge.id
            ? { ...next, challenge: { ...next.challenge, arena: prev.challenge.arena } }
            : next,
        )
    } catch {
      fail(true)
    } finally {
      wait(false)
      lock.current = false
    }
  }
  function write(r: Snapshot | null, action: string, body: object) {
    return client.write(r, action, body, crypto.randomUUID())
  }
  async function start(n: number) {
    fresh()
    await send(async () => {
      if (!won && row && ['active', 'paused'].includes(row.status)) {
        if (row.stageVersion === release && row.challenge?.levelId === n) {
          return write(row, 'events', { kind: row.status === 'paused' ? 'resume' : 'heartbeat' })
        }
        await write(row, 'events', { kind: 'abandon' })
      }
      return write(null, '', {
        stageVersionId: release,
        ...(n <= best ? { practiceLevel: n } : {}),
      })
    })
    route({ ...base, play: 'visual' })
  }
  function back() {
    fresh()
    if (won) setRow(won.status === 'completed' ? null : won)
    route(base)
  }
  function step(single: boolean) {
    if (!q || !row || !arena || busy || frozen || row.status !== 'active') return
    try {
      const list = running ? trace : simulate(arena, program),
        i = running ? index + 1 : 0
      setTrace(list)
      seek(i)
      pause(single && !list[i]!.reason)
      if (list[i]!.reason)
        void send(() =>
          write(row, 'attempts', {
            challengeId: q.id,
            sequence: q.sequence,
            answer: { program },
          }),
        )
    } catch {
      warn(true)
    }
  }
  const advance = useEffectEvent(() => step(false))
  useEffect(() => {
    if (running && !paused && !busy && !frozen && !hidden) {
      const timer = setTimeout(advance, quiet ? 100 : 420)
      return () => clearTimeout(timer)
    }
  }, [running, index, paused, busy, frozen, quiet, hidden])
  const nextLevel = useEffectEvent(() => {
    if (!won || !q || document.hidden) return
    if (won.challenge) {
      setRow(won)
      fresh()
    } else if (q.levelId < levels.length) void start(q.levelId + 1)
  })
  useEffect(() => {
    if (!won || !q || frozen || paused || error || busy || hidden) return
    const timer = setTimeout(nextLevel, quiet ? 2000 : 3350)
    return () => clearTimeout(timer)
  }, [won, q, frozen, paused, error, busy, quiet, hidden])
  useEffect(() => {
    const visibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', visibility)
    return () => document.removeEventListener('visibilitychange', visibility)
  }, [])
  if (error)
    return (
      <>
        <p role="alert">
          {t(
            'Sesi berubah atau koneksi terputus. Muat ulang untuk melihat progres terakhir.',
            'Session changed or disconnected. Reload to see saved progress.',
          )}
        </p>
        <Button onClick={() => location.reload()}>{t('Muat ulang', 'Reload')}</Button>
        <Button onClick={leave}>Coding City</Button>
      </>
    )
  if (best < 0) return <p>RoboRules…</p>
  if (!q || !arena || !row)
    return (
      <>
        <h2>
          {t('Pilih level', 'Choose level')}{' '}
          <span className="rr-count">
            <Star aria-hidden="true" fill="var(--color-sun)" size={22} />
            {best}/{levels.length}
          </span>
        </h2>
        {retired && (
          <p>
            {t(
              'Paket untuk Robot telah pensiun. Riwayat tetap aman.',
              'Robot Delivery has retired. History is safe.',
            )}
          </p>
        )}
        {row && row.stageVersion !== release && (
          <p>
            {t(
              'Memilih level menutup sesi permainan lain. Progres tersimpan.',
              'Selecting a level closes the other game. Progress is saved.',
            )}
          </p>
        )}
        <LevelPath
          best={best}
          lang={lang}
          disabled={busy || frozen}
          start={(n) => void start(n)}
        />
      </>
    )
  const pose = frame ?? initial(arena),
    reason =
      !invalid && pose.reason === 'short' && pose.grid[pose.pos] === 'S'
        ? ['Tekan tombol dulu sebelum maju.', 'Press the switch before moving on.']
        : reasons[invalid ? 'invalid' : pose.reason]
  return (
    <>
      <div className="rr-title">
        <IconButton icon="back" disabled={busy} onClick={back} label={t('Kembali', 'Back')} />
        <h2>
          Level {q.levelId} · {arena.name[lang]}
        </h2>
        {!won && (
          <IconButton
            icon="hint"
            selected={hint}
            label={t('Bantuan', 'Hint')}
            disabled={busy || running || frozen || paused || row.status !== 'active'}
            onClick={() => {
              if (hint) {
                help(false)
                return
              }
              help(true)
              void send(() => write(row, 'hints', { challengeId: q.id }))
            }}
          />
        )}
      </div>
      {!won && !reason && !hint && <p>{arena.instruction[lang]}</p>}
      <strong aria-live="polite">
        {t('Langkah', 'Moves')} {pose.moves}/{arena.maxMoves}
      </strong>
      {won ? (
        <>
          {won.newStar && <p>★ RoboRules</p>}
          {q.levelId < levels.length && (
            <p>
              {t('Lanjut ke level', 'Next level')} {q.levelId + 1}…
            </p>
          )}
        </>
      ) : (
        <>
          {reason && <p role="status">{reason[en ? 1 : 0]}</p>}
          {hint && <p>{arena.tip[lang]}</p>}
          <RoboEditor
            key={q.id}
            arena={arena}
            en={en}
            program={program}
            change={(p) => {
              reset()
              edit(p)
            }}
            active={pose.index}
            locked={busy || running || paused || frozen}
          />
          <div className="aw-row rr-actions">
            <PrimaryButton
              icon="play"
              disabled={!program.length || emptyLoop || busy || running || frozen || paused}
              onClick={() => step(false)}
            >
              {t('Jalankan', 'Run')}
            </PrimaryButton>
            {program.length > 0 && (
              <Button
                disabled={emptyLoop || busy || frozen || (running && !paused)}
                onClick={() => step(true)}
              >
                {t('Satu Langkah', 'Step')}
              </Button>
            )}
            {(paused || row.status === 'paused') && (
              <Button
                disabled={busy || frozen}
                onClick={() => {
                  if (row.status === 'paused')
                    void send(() => write(row, 'events', { kind: 'resume' }))
                  pause(false)
                }}
              >
                {t('Lanjut', 'Resume')}
              </Button>
            )}
            {((frame && !running) || invalid) && (
              <IconButton icon="replay" label="Reset" disabled={busy} onClick={reset} />
            )}
          </div>
        </>
      )}
    </>
  )
}
