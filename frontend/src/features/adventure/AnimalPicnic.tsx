import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react'
import { PawPrint, Star, Hand, Check } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { IconButton, PrimaryButton, SecondaryButton } from '@/components/ui'
import { useScene } from '@/engine/animation/experience'
import { AnimalArt, FoodArt } from './AnimalArt'
import { learningClient, type Snapshot } from './learning'
import type { Language } from './catalog'
import './animals.css'

const PicnicScene = lazy(() => import('./PicnicCanvas'))
const release = 'animals-1'
const routeBase = { world: 'animals', stage: 'animal-picnic' }
const favorites: Record<string, string> = {
  rabbit: 'carrot',
  monkey: 'banana',
  squirrel: 'nut',
  cat: 'fish',
  dog: 'biscuit',
}
const names: Record<string, [string, string]> = {
  rabbit: ['Kelinci', 'Rabbit'],
  monkey: ['Monyet', 'Monkey'],
  squirrel: ['Tupai', 'Squirrel'],
  cat: ['Kucing', 'Cat'],
  dog: ['Anjing', 'Dog'],
  carrot: ['Wortel', 'Carrot'],
  banana: ['Pisang', 'Banana'],
  nut: ['Kacang', 'Nut'],
  fish: ['Ikan', 'Fish'],
  biscuit: ['Biskuit tulang', 'Bone-shaped biscuit'],
  cheese: ['Keju', 'Cheese'],
  apple: ['Apel', 'Apple'],
  leaf: ['Daun', 'Leaf'],
  seed: ['Biji', 'Seed'],
  stone: ['Kerikil', 'Pebble'],
  radish: ['Lobak', 'Radish'],
  pear: ['Pir', 'Pear'],
}
const phases = [
  [1, 5, 'Kenali makanan', 'Meet the foods'],
  [6, 10, 'Potongan makanan', 'Food pieces'],
  [11, 14, 'Cari yang mirip', 'Look closely'],
  [15, 17, 'Piknik berdua', 'Picnic for two'],
  [18, 20, 'Pesta piknik', 'Picnic party'],
] as const

export default function AnimalPicnic({
  child,
  demo,
  lang,
  frozen,
  quiet,
  leave,
}: {
  child: string
  demo: boolean
  lang: Language
  frozen: boolean
  quiet: boolean
  leave: () => void
}) {
  const client = useMemo(() => learningClient(child, demo), [child, demo])
  const [params, route] = useSearchParams()
  const { play } = useScene()
  const [row, setRow] = useState<Snapshot | null>(null)
  const [best, setBest] = useState(0)
  const [waiting, wait] = useState(true)
  const [error, fail] = useState(false)
  const [reload, retry] = useState(0)
  const [chosen, choose] = useState('')
  const [target, setTarget] = useState('')
  const [fed, feed] = useState<Record<string, string>>({})
  const [feedback, show] = useState<'retry' | 'fed' | ''>('')
  const [finished, finish] = useState(false)
  const [next, setNext] = useState<Snapshot | null>(null)
  const [ghost, moveGhost] = useState<{
    food: string
    x: number
    y: number
    over: string
  } | null>(null)
  const finger = useRef<{
    id: number
    food: string
    x: number
    y: number
    moved: boolean
  } | null>(null)
  const ignoreClick = useRef(false)
  const locked = useRef(false)
  const alive = useRef(false)
  const langIndex = lang === 'en' ? 1 : 0
  const text = (id: string, en: string) => (langIndex ? en : id)
  const playing = params.has('play')
  const q = row?.stageVersion === release ? row.challenge : null
  const animals = q?.animals ?? []
  const completed = Math.floor(best / 5)
  const blocked = frozen || waiting || !!next || finished

  const cancelDrag = useCallback(() => {
    finger.current = null
    moveGhost(null)
  }, [])

  function bowlAt(x: number, y: number) {
    return (
      document.elementFromPoint(x, y)?.closest<HTMLButtonElement>('.ap-bowl:enabled')?.dataset
        .animal ?? ''
    )
  }

  useEffect(() => {
    if (frozen || !playing) cancelDrag()
  }, [cancelDrag, frozen, playing])

  const resetBoard = useCallback(() => {
    cancelDrag()
    choose('')
    setTarget('')
    feed({})
    show('')
    finish(false)
    setNext(null)
  }, [cancelDrag])

  useEffect(() => {
    let live = true
    alive.current = true
    client
      .overview()
      .then((data) => {
        if (!live) return
        setBest(data.animalRounds)
        setRow(data.id ? (data as Snapshot) : null)
      })
      .catch(() => {
        if (live) fail(true)
      })
      .finally(() => {
        if (live) wait(false)
      })
    return () => {
      live = false
      alive.current = false
    }
  }, [client, reload])

  useEffect(() => {
    if (!next || frozen) return
    const timer = setTimeout(
      () => {
        setRow(next)
        resetBoard()
      },
      quiet ? 150 : 700,
    )
    return () => clearTimeout(timer)
  }, [next, quiet, frozen, resetBoard])

  async function send(operation: () => Promise<Snapshot>, apply: (result: Snapshot) => void) {
    if (locked.current || frozen) return
    locked.current = true
    wait(true)
    try {
      const result = await operation()
      if (!alive.current) return
      setBest(result.best)
      apply(result)
    } catch {
      if (alive.current) fail(true)
    } finally {
      locked.current = false
      if (alive.current) wait(false)
    }
  }

  function start(level: number) {
    void send(
      async () => {
        if (row && ['active', 'paused'].includes(row.status)) {
          if (q?.levelId === level)
            return row.status === 'paused'
              ? client.write(row, 'events', { kind: 'resume' }, crypto.randomUUID())
              : row
          await client.write(row, 'events', { kind: 'abandon' }, crypto.randomUUID())
        }
        return client.write(
          null,
          '',
          {
            stageVersionId: release,
            ...(level <= completed ? { practiceLevel: level } : {}),
          },
          crypto.randomUUID(),
        )
      },
      (result) => {
        resetBoard()
        setRow(result)
        route({ ...routeBase, play: 'visual' })
      },
    )
  }

  function map() {
    if (next) setRow(next)
    resetBoard()
    route(routeBase)
  }

  function serve(animal: string, food: string) {
    if (
      blocked ||
      locked.current ||
      !row ||
      !q ||
      !animals.includes(animal) ||
      !q.options.some((o) => o.id === food) ||
      fed[animal] ||
      Object.values(fed).includes(food)
    )
      return
    choose('')
    setTarget('')
    if (favorites[animal] !== food) {
      show('retry')
      play('encourage')
      return
    }
    const servings = { ...fed, [animal]: food }
    feed(servings)
    show('fed')
    play('correct')
    if (Object.keys(servings).length !== animals.length) return
    void send(
      () =>
        client.write(
          row,
          'attempts',
          {
            challengeId: q.id,
            sequence: q.sequence,
            answer: { servings },
          },
          crypto.randomUUID(),
        ),
      (result) => {
        if (result.outcome !== 'correct') {
          setRow(result)
          resetBoard()
          show('retry')
        } else if (result.status === 'completed') {
          setRow(result)
          finish(true)
          play('reward')
        } else setNext(result)
      },
    )
  }

  // Chrome can release pointer capture before the mouse button is released.
  // Follow only the initiating pointer through its actual up/cancel event.
  const trackDrag = useEffectEvent((event: PointerEvent) => {
    const f = finger.current
    if (f?.id !== event.pointerId) return
    // Native macOS drags can report buttons=0 on the last move before pointerup.
    if (event.type === 'pointercancel') {
      cancelDrag()
      return
    }
    const { clientX: x, clientY: y } = event
    const moved = f.moved || Math.hypot(x - f.x, y - f.y) > 5
    if (event.type === 'pointerup') {
      cancelDrag()
      if (!moved) return
      ignoreClick.current = true
      const animal = bowlAt(x, y)
      if (animal) serve(animal, f.food)
    } else if (moved) {
      f.moved = true
      moveGhost({ food: f.food, x, y, over: bowlAt(x, y) })
    }
  })
  useEffect(() => {
    if (!playing || frozen) return
    const events = ['pointermove', 'pointerup', 'pointercancel'] as const
    const pointer = (e: PointerEvent) => trackDrag(e)
    for (const name of events) window.addEventListener(name, pointer, true)
    window.addEventListener('blur', cancelDrag)
    return () => {
      for (const name of events) window.removeEventListener(name, pointer, true)
      window.removeEventListener('blur', cancelDrag)
    }
  }, [playing, frozen, cancelDrag])

  function pick(food: string) {
    if (target || animals.length === 1) serve(target || animals[0]!, food)
    else {
      choose(chosen === food ? '' : food)
      show('')
    }
  }

  if (error)
    return (
      <section className="ap-map">
        <p role="alert">
          {text(
            'Koneksi terputus. Progres ronde yang sudah selesai tersimpan.',
            'Connection interrupted. Completed rounds are saved.',
          )}
        </p>
        <PrimaryButton
          onClick={() => {
            resetBoard()
            fail(false)
            wait(true)
            retry((n) => n + 1)
          }}
        >
          {text('Coba lagi', 'Try again')}
        </PrimaryButton>
      </section>
    )

  if (waiting && !q)
    return <p role="status">{text('Memuat Piknik Hewan…', 'Loading Animal Picnic…')}</p>
  if ((!playing || !q) && !finished)
    return (
      <section className="ap-map">
        <h2>{text('Pilih level piknik', 'Choose a picnic level')}</h2>
        {row && row.stageVersion !== release && (
          <p>
            {text(
              'Memulai piknik menutup permainan lain. Progresnya tetap tersimpan.',
              'Starting the picnic closes the other game. Saved progress is kept.',
            )}
          </p>
        )}
        {phases.map(([first, last, id, en]) => (
          <section key={first} className="ap-phase">
            <h3>{text(id, en)}</h3>
            <div className="ap-levels">
              {Array.from({ length: last - first + 1 }, (_, i) => first + i).map((level) => (
                <button
                  type="button"
                  key={level}
                  aria-label={'Level ' + level}
                  aria-current={level === completed + 1 ? 'step' : undefined}
                  disabled={blocked || level > completed + 1}
                  onClick={() => start(level)}
                >
                  {level <= completed ? (
                    <Star aria-hidden="true" fill="currentColor" />
                  ) : (
                    <PawPrint aria-hidden="true" />
                  )}
                  <span>{level}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
        <SecondaryButton onClick={leave}>
          {text('Kembali ke Animals', 'Back to Animals')}
        </SecondaryButton>
      </section>
    )

  if (playing && row?.status === 'paused' && q)
    return (
      <section className="ap-map">
        <PrimaryButton disabled={blocked} onClick={() => start(q.levelId)}>
          {text('Lanjut piknik', 'Resume picnic')}
        </PrimaryButton>
        <SecondaryButton onClick={map}>{text('Peta level', 'Level map')}</SecondaryButton>
      </section>
    )
  if (finished)
    return (
      <section className="ap-map ap-finish">
        <PawPrint size={62} aria-hidden="true" />
        <h2>{text('Piknik selesai!', 'Picnic complete!')}</h2>
        <PrimaryButton onClick={map}>{text('Peta level', 'Level map')}</PrimaryButton>
      </section>
    )

  return (
    <section
      className="ap-game"
      data-level={q!.levelId}
      data-round={q!.round}
      data-clue={q!.animalClue}
      data-quiet={quiet}
      data-count={animals.length}
      data-dragging={!!ghost}
    >
      <Suspense fallback={null}>
        <PicnicScene
          layout={animals.join('-') + ':' + q!.options.map((o) => o.id).join('-')}
          active={!quiet && !frozen}
          fed={fed}
          target={target}
          chosen={chosen}
          ghost={ghost}
        />
      </Suspense>
      <header className="ap-hud">
        <div className="ap-tools">
          <IconButton
            icon="back"
            label={text('Peta level', 'Level map')}
            disabled={waiting}
            onClick={map}
          />
          <div
            className="ap-progress"
            role="img"
            aria-label={text('Ronde', 'Round') + ' ' + q!.round + '/5'}
          >
            {Array.from({ length: 5 }, (_, i) => (
              <PawPrint
                key={i}
                data-done={i < (q!.round ?? 1) - 1 + Number(!!next)}
                data-current={i === (q!.round ?? 1) - 1 && !next}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
        <h2 className="ap-sign">
          <span className="ap-title">
            {Array.from(text('Piknik Hewan', 'Animal Picnic')).map((c, i) => (
              <span key={i}>{c}</span>
            ))}
          </span>
          <span className="ap-round">
            Level {q!.levelId} · {text('Ronde', 'Round')} {q!.round}/5
          </span>
        </h2>
      </header>
      <p className="ap-message" role="status" data-feedback={feedback}>
        {feedback === 'fed' ? <Check aria-hidden="true" /> : <Hand aria-hidden="true" />}
        {feedback === 'retry'
          ? text('Coba yang sesuai dengan gambar, yuk!', 'Try the food that matches the picture!')
          : next
            ? text('Hebat, semua sudah makan!', 'Great! Everyone has been fed!')
            : feedback === 'fed'
              ? text('Enak!', 'Yummy!')
              : chosen
                ? text('Ketuk mangkuknya!', 'Tap the bowl!')
                : text('Seret makanan ke mangkuk!', 'Drag food to the bowl!')}
      </p>
      <div className="ap-table-top" aria-hidden="true" />
      <div className="ap-table" data-count={animals.length}>
        {animals.map((animal) => {
          const favorite = favorites[animal]!
          const happy = !!fed[animal]
          return (
            <div className="ap-seat" key={animal} data-fed={happy}>
              <div
                className="ap-thought"
                role="img"
                aria-label={
                  text('Petunjuk untuk ', 'Clue for ') +
                  names[animal]![langIndex] +
                  ': ' +
                  names[favorite]![langIndex]
                }
              >
                <FoodArt
                  food={favorite}
                  mode={
                    q!.animalClue === 'piece'
                      ? 'piece'
                      : q!.animalClue === 'silhouette'
                        ? 'silhouette'
                        : 'whole'
                  }
                />
                {q!.animalClue === 'group' && (
                  <span className="ap-shadow-clue">
                    <AnimalArt animal={animal} happy={false} />
                  </span>
                )}
              </div>
              <div className="ap-pet">
                <AnimalArt animal={animal} happy={happy} />
              </div>
              <button
                type="button"
                className="ap-bowl"
                data-animal={animal}
                aria-label={text('Mangkuk ', 'Bowl for ') + names[animal]![langIndex]}
                aria-pressed={target === animal}
                disabled={blocked || happy}
                data-over={ghost?.over === animal}
                onClick={() =>
                  chosen ? serve(animal, chosen) : setTarget(target === animal ? '' : animal)
                }
              >
                {happy && (
                  <>
                    <FoodArt food={favorite} />
                    <Check className="ap-check" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          )
        })}
      </div>
      <div
        className="ap-plates"
        role="group"
        aria-label={text('Pilihan makanan', 'Food choices')}
      >
        <div className="ap-tray" aria-hidden="true" />
        {q!.options.map(({ id: food }) => (
          <button
            type="button"
            key={food}
            className="ap-plate"
            aria-pressed={chosen === food}
            disabled={blocked || Object.values(fed).includes(food)}
            data-lifted={ghost?.food === food || Object.values(fed).includes(food)}
            data-food={food}
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              if (blocked || e.button !== 0 || !e.isPrimary || finger.current) return
              ignoreClick.current = false
              finger.current = { id: e.pointerId, food, x: e.clientX, y: e.clientY, moved: false }
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onClick={(e) => {
              if (e.detail === 0 || !ignoreClick.current) pick(food)
            }}
          >
            <span className="ap-saucer" data-food={food}>
              <FoodArt food={food} />
            </span>
            <strong>{names[food]![langIndex]}</strong>
          </button>
        ))}
      </div>
      {ghost && (
        <div className="ap-ghost" aria-hidden="true" style={{ left: ghost.x, top: ghost.y }}>
          <FoodArt food={ghost.food} />
        </div>
      )}
    </section>
  )
}
