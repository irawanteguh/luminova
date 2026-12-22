import { Bot, Leaf, Zap, Scale, Gamepad2, LockKeyhole, UserRound, Swords } from 'lucide-react'
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { Experience, configure, useExperience, useScene } from '@/engine/animation/experience'
import {
  BackButton,
  GlassPanel,
  IconButton,
  Modal,
  PrimaryButton,
  SecondaryButton,
  Skeleton,
} from '@/components/ui'
import { adventureRequest, useAdventure } from './useAdventure'
import {
  catalog,
  islandList,
  preschool,
  readStages,
  type Island,
  type Stage,
  type StageList,
} from './catalog'
import './adventure.css'

import type { GardenPlay, MathReaction } from './learning'
import type { Board } from './robo'
import './robo.css'
const oldStages = new Map([
  ['kebun-lentera', 'color-kingdom'],
  ['dermaga-buah', 'number-island'],
  ['pohon-berbisik', 'alphabet-forest'],
])
const gameIcons: Record<string, typeof Bot> = {
  'math-single': UserRound,
  'math-battle': Swords,
  'robo-rules': Bot,
  'eco-pipeline': Leaf,
  'laser-bounce': Zap,
  'scale-balance': Scale,
}
const MathBattle = lazy(() => import('./MathBattle.tsx'))
const MathSingle = lazy(() => import('./MathSingle'))
const RoboRules = lazy(() => import('./RoboRules'))
const PuzzleGame = lazy(() => import('./PuzzleGame'))
const AnimalPicnic = lazy(() => import('./AnimalPicnic'))
const Scene = lazy(() => import('./AdventureScene'))

export default function AdventurePage() {
  const { pathname } = useLocation()
  const demo = import.meta.env.DEV && pathname.startsWith('/dev/adventure')
  return (
    <Experience>
      <Adventure key={pathname} demo={demo} />
    </Experience>
  )
}

function Adventure({ demo }: { demo: boolean }) {
  const [params, route] = useSearchParams()
  const navigate = useNavigate()
  const [board, setBoard] = useState<Board | null>(null)
  const retired = params.get('stage') === 'paket-untuk-robot'
  const [reaction, react] = useState<MathReaction>('idle')
  const [game, setGame] = useState<GardenPlay | null>(null)
  const [gamePaused, setGamePaused] = useState(false)
  const lastWorld = useRef<string | undefined>(undefined)
  const jump = useRef(0)
  const [selected, select] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const [paused, pause] = useState(false)
  const [modal, show] = useState<'settings' | 'parents' | null>(null)
  const [language, setLanguage] = useState<'id' | 'en' | null>(null)
  const [reduced, limitMotion] = useState(false)
  const [mute, setMute] = useState(false)
  const [stages, setStages] = useState<Stage[] | null>(null)
  const [stageError, stageFailed] = useState('')
  const [revision, reload] = useState(0)
  const { full, play } = useScene()
  const { pathname } = useLocation()
  const trial = demo ? pathname.split('/')[3] : undefined
  const { state, problem, suspended, retry } = useAdventure(
    demo,
    paused || gamePaused || !!modal,
    trial,
  )
  const lang = language ?? state?.child.settings.language ?? 'id'
  const text = (id: string, en: string) => (lang === 'en' ? en : id)
  const heading = useRef<HTMLHeadingElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const requested = params.get('world') ?? ''
  const legacy =
    preschool.members.includes(requested) && requested !== 'animals'
      ? requested
      : oldStages.get(params.get('stage') ?? '')
  const inPreschool = !!legacy || params.get('group') === preschool.id
  const focusIsland = inPreschool ? (legacy ?? params.get('focus')) : null
  const islands = useMemo(
    () => islandList(state?.worlds ?? catalog.worlds, inPreschool),
    [state?.worlds, inPreschool],
  )
  useEffect(() => {
    if (legacy) route({ group: preschool.id, focus: legacy }, { replace: true })
  }, [legacy, route])
  const world = !inPreschool
    ? state?.worlds.find((item) => item.id === requested && item.status === 'available')
    : undefined
  const stage =
    world &&
    stages?.find(
      (item) =>
        item.world === world.id &&
        (demo || item.id !== 'math-battle') &&
        item.id === params.get('stage') &&
        item.status === 'preview',
    )
  const quiet = reduced || !full || !!state?.child.settings.reducedMotion
  const sound =
    !!state?.child.settings.sound &&
    !!state?.child.settings.effects &&
    !mute &&
    !paused &&
    !gamePaused
  const id = state?.child.id
  const worldId = world?.id
  const menuReady =
    world && !stage && !retired && !stageError && stages?.every((item) => item.world === worldId)
  const playing = !!stage && params.has('play')
  const roboPlaying =
    !inPreschool &&
    requested === 'coding-city' &&
    params.get('stage') === 'robo-rules' &&
    params.has('play')
  const animalPicnic = stage?.id === 'animal-picnic'
  const loadingPicnic =
    worldId === 'animals' && params.get('stage') === 'animal-picnic' && stages === null
  const mathSingle = stage?.id === 'math-single'
  const mathBattle = stage?.id === 'math-battle'
  const mathPlaying = mathSingle && playing
  const mathMenu = menuReady && worldId === 'math-mountain'
  const games =
    menuReady && stages?.length
      ? mathMenu
        ? stages.filter(
            (item) => item.id !== 'jembatan-bentuk' && (demo || item.id !== 'math-battle'),
          )
        : [...stages].sort(
            (a, b) => Number(b.id === 'eco-pipeline') - Number(a.id === 'eco-pipeline'),
          )
      : null
  const single = games?.length === 1
  const carousel = !world || !!games
  // Keep the island in place while the server confirms which activities are available.
  const immersive =
    !roboPlaying &&
    (carousel || (!!world && !params.has('stage') && stages === null && !stageError))
  const destination = world ?? islands[selected] ?? islands[0]
  const mapId = inPreschool ? preschool.id : worldId
  const startGame = games?.findIndex((item) => item.status === 'preview')
  const returnFocus = useRef(false)

  useEffect(() => {
    const prior = useExperience.getState().sound
    configure({ sound })
    return () => configure({ sound: prior })
  }, [sound])
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    void Promise.resolve().then(async () => {
      if (signal.aborted) return
      setStages(null)
      stageFailed('')
      if (!id || !worldId) return
      try {
        const response = demo
          ? {
              version: catalog.version,
              stages: catalog.stages.filter((item) => item.world === worldId),
            }
          : await adventureRequest<StageList>(
              '/children/' + id + '/worlds/' + worldId + '/stages',
              signal,
            )
        if (!signal.aborted) setStages(readStages(response, worldId))
      } catch (error) {
        if (!signal.aborted)
          stageFailed(
            error instanceof Error && error.message === 'manifest' ? 'manifest' : 'network',
          )
      }
    })
    return () => controller.abort()
  }, [worldId, id, demo, revision])
  const stageId = stage?.id
  const levelMap =
    (mathSingle || mathBattle || animalPicnic || stageId === 'robo-rules') && !playing
  useEffect(() => {
    if (!worldId && (lastWorld.current || focusIsland)) {
      const index = islands.findIndex((item) => item.id === (focusIsland || lastWorld.current))
      if (index >= 0) cards.current[index]?.focus({ preventScroll: true })
      else heading.current?.focus()
    } else if (returnFocus.current) heading.current?.focus()
    lastWorld.current = mapId
    returnFocus.current = false
  }, [mapId, worldId, stageId, islands, focusIsland, id])

  useLayoutEffect(() => {
    const row = track.current
    const first = cards.current[0]
    if (!row || !first) return
    const previous = islands.findIndex((item) => item.id === (focusIsland || lastWorld.current))
    let center =
      row.dataset.center !== undefined
        ? Number(row.dataset.center)
        : Math.max(0, startGame ?? previous)
    const align = () => {
      row.scrollTo({ left: first.getBoundingClientRect().width * center, behavior: 'instant' })
    }
    const scroll = () => {
      const position = row.scrollLeft / first.getBoundingClientRect().width
      center = Math.max(0, Math.min(row.children.length - 1, Math.round(position)))
      row.dataset.center = String(center)
      select(center)
      const distance = Math.min(0.5, Math.abs(position - center))
      jump.current = distance < 0.01 ? 0 : 4 * distance * (1 - distance)
    }
    align()
    scroll()
    const observer = new ResizeObserver(align)
    observer.observe(first)
    observer.observe(row)
    row.addEventListener('scroll', scroll)
    return () => {
      observer.disconnect()
      row.removeEventListener('scroll', scroll)
      jump.current = 0
    }
  }, [mapId, id, problem, islands, focusIsland, quiet, paused, startGame])

  const swipe = useRef<number | null>(null)
  function slide(direction: number) {
    const row = track.current
    const width = cards.current[0]?.getBoundingClientRect().width
    if (!row || !width) return
    row.scrollTo({
      left: (Math.round(row.scrollLeft / width) + direction) * width,
      behavior: quiet || paused ? 'instant' : 'smooth',
    })
  }
  function go(item?: Island, task?: Stage) {
    if ((item && item.status !== 'available') || (task && task.status !== 'preview')) return
    returnFocus.current = true
    play('navigate')
    if (!item) route({})
    else if ('members' in item) route({ group: item.id })
    else route(task ? { world: item.id, stage: task.id } : { world: item.id })
  }
  function leaveWorld() {
    if (worldId === 'animals') {
      returnFocus.current = true
      play('navigate')
      route({ group: preschool.id, focus: worldId })
    } else go()
  }

  const failure = {
    restricted: text(
      'Aktifkan profil anak di ruang keluarga setelah verifikasi wali.',
      'Activate a child profile in the family space after guardian verification.',
    ),
    expired: text(
      'Sesi profil telah berakhir. Kembali ke ruang keluarga.',
      'The profile session ended. Return to the family space.',
    ),
    limit: text(
      'Hebat sekali petualanganmu! Sekarang waktunya beristirahat sebentar.',
      'Great adventure! It is time to take a break.',
    ),
    network: text(
      'Koneksi terputus. Muat ulang peta untuk melanjutkan.',
      'Connection interrupted. Reload the map to continue.',
    ),
    manifest: text(
      'Peta berubah. Muat ulang untuk mendapatkan versi terbaru.',
      'The map changed. Reload to get the latest version.',
    ),
  }[problem]
  const label = (item: Island | Stage) =>
    ({
      available: text('Portal tersedia', 'Portal available'),
      preview: '',
      coming_soon: text('Segera hadir', 'Coming soon'),
      locked: text('Terkunci', 'Locked'),
      unavailable: text('Tidak tersedia', 'Unavailable'),
    })[item.status]
  return (
    <main
      className={
        levelMap
          ? 'aw rr-map'
          : playing || roboPlaying
            ? 'aw aw-playing'
            : !immersive || !state || failure
              ? 'aw'
              : 'aw aw-map'
      }
      lang={lang}
      data-contrast={state?.child.settings.contrast}
      data-world={destination?.id}
    >
      {immersive && state && !failure && (
        <div className="aw-sky" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      )}
      <div className="aw-shell">
        <header className="aw-hud">
          {state && !world && !playing && (
            <BackButton
              className="aw-profiles"
              aria-label={
                inPreschool
                  ? text('Kembali ke peta utama', 'Back to main map')
                  : text('Kembali ke profil anak', 'Back to child profiles')
              }
              onClick={inPreschool ? leaveWorld : () => navigate('/keluarga')}
            >
              <span className="aw-profiles-label">
                {inPreschool
                  ? text('Peta utama', 'Main map')
                  : text('Profil anak', 'Child profiles')}
              </span>
            </BackButton>
          )}
          {state ? (
            <div className="aw-chip">
              {!(demo && state.child.version) && (
                <img
                  src={'/adventure/portrait-' + state.child.avatar + '-sm.webp'}
                  width="44"
                  height="44"
                  alt=""
                />
              )}
              <span>{state.child.alias}</span>
              {state.remaining !== null && state.child.settings.reminder && (
                <span>
                  {Math.ceil(state.remaining / 60)} {text('menit', 'min')}
                </span>
              )}
            </div>
          ) : (
            <a href="/keluarga">{text('Ruang keluarga', 'Family space')}</a>
          )}
          <nav aria-label={text('Kontrol petualangan', 'Adventure controls')} className="aw-row">
            {state && (
              <>
                {(immersive && world) || levelMap ? (
                  <IconButton
                    icon="back"
                    label={
                      levelMap && world
                        ? text('Kembali ke ', 'Back to ') + world.title
                        : text('Kembali ke peta', 'Back to map')
                    }
                    onClick={levelMap ? () => go(world) : leaveWorld}
                  />
                ) : (
                  world &&
                  !playing && (
                    <SecondaryButton icon="back" onClick={stage ? () => go(world) : leaveWorld}>
                      {stage
                        ? text('Kembali ke ', 'Back to ') + world.title
                        : text('Kembali ke peta', 'Back to map')}
                    </SecondaryButton>
                  )
                )}
                {playing || immersive || levelMap ? (
                  <>
                    <IconButton
                      icon={sound ? 'audio' : 'mute'}
                      label={text('Suara', 'Sound')}
                      selected={sound}
                      disabled={!state.child.settings.sound || !state.child.settings.effects}
                      onClick={() => setMute(!mute)}
                    />
                    {immersive && (
                      <IconButton
                        icon={paused ? 'play' : 'pause'}
                        label={paused ? text('Lanjut', 'Resume') : text('Jeda', 'Pause')}
                        onClick={() => pause(!paused)}
                      />
                    )}
                    <IconButton
                      label={text('Pengaturan', 'Settings')}
                      icon="settings"
                      onClick={() => show('settings')}
                    />
                    <IconButton
                      label={text('Orang tua', 'Parent gate')}
                      icon="lock"
                      onClick={() => show('parents')}
                    />
                  </>
                ) : (
                  <>
                    <SecondaryButton
                      icon={sound ? 'audio' : 'mute'}
                      selected={sound}
                      disabled={!state.child.settings.sound || !state.child.settings.effects}
                      onClick={() => setMute(!mute)}
                    >
                      {text('Suara', 'Sound')}
                    </SecondaryButton>
                    <SecondaryButton
                      icon={paused ? 'play' : 'pause'}
                      onClick={() => pause(!paused)}
                    >
                      {paused ? text('Lanjut', 'Resume') : text('Jeda', 'Pause')}
                    </SecondaryButton>
                    <SecondaryButton icon="settings" onClick={() => show('settings')}>
                      {text('Pengaturan', 'Settings')}
                    </SecondaryButton>
                    <SecondaryButton icon="lock" onClick={() => show('parents')}>
                      {text('Orang tua', 'Parent gate')}
                    </SecondaryButton>
                  </>
                )}
              </>
            )}
          </nav>
        </header>
        <h1 ref={heading} tabIndex={-1} className="aw-heading">
          {(mathSingle || mathBattle) && world
            ? world.title + (mathSingle ? ' · Single' : ' · Battle')
            : (stage?.title[lang] ??
              world?.title ??
              (inPreschool ? preschool.title : text('Peta Petualangan', 'Adventure World')))}
        </h1>
        {demo && !playing && !state?.child.version && (
          <p>
            {text(
              'Pratinjau lokal dengan profil sintetis.',
              'Local preview with a synthetic profile.',
            )}
          </p>
        )}
        {failure && (
          <GlassPanel className="aw-panel lv-stack" material="solid">
            <p role="alert">{failure}</p>
            {['network', 'manifest'].includes(problem) ? (
              <SecondaryButton onClick={retry}>{text('Muat ulang', 'Reload')}</SecondaryButton>
            ) : (
              <a href="/keluarga">{text('Kembali ke ruang keluarga', 'Back to family space')}</a>
            )}
          </GlassPanel>
        )}
        {!state && !failure && !suspended && (
          <Skeleton label={text('Memuat petualangan', 'Loading the adventure')} />
        )}
        {state && !failure && (
          <>
            {state.fallback && !(animalPicnic && playing) && (
              <p role="status">
                {text(
                  'Lumi menemani petualangan sementara avatar profil belum tersedia.',
                  'Lumi will join the adventure while the profile avatar is unavailable.',
                )}
              </p>
            )}
            <div
              className={
                animalPicnic
                  ? 'aw-grid ap-grid'
                  : mathBattle && playing
                    ? 'aw-grid mb-grid'
                    : mathPlaying
                      ? 'aw-grid ms-grid'
                      : roboPlaying
                        ? 'aw-grid rr-grid'
                        : 'aw-grid'
              }
            >
              {!levelMap && !mathBattle && !animalPicnic && !loadingPicnic && (
                <section
                  aria-label={text('Panggung petualangan', 'Adventure stage')}
                  className="lv-stack aw-stage"
                >
                  <Suspense
                    fallback={
                      !immersive &&
                      !roboPlaying && (
                        <img width="800" height="450" src="/adventure/arrival-sm.webp" alt="" />
                      )
                    }
                  >
                    {roboPlaying && !board ? (
                      <div className="rr-board-loading" role="status">
                        {text('Memuat arena RoboRules…', 'Loading the RoboRules arena…')}
                      </div>
                    ) : (
                      <Scene
                        jump={jump}
                        board={roboPlaying ? board : null}
                        avatar={state.avatar}
                        garden={!roboPlaying && !!world}
                        atlas={
                          !roboPlaying && (immersive || (!stage && !playing))
                            ? destination
                            : undefined
                        }
                        world={roboPlaying ? undefined : world}
                        game={playing ? game : null}
                        math={mathPlaying ? reaction : undefined}
                        paused={paused || gamePaused || !!modal}
                        reduced={quiet}
                        lang={lang}
                      />
                    )}
                  </Suspense>
                  {!roboPlaying && carousel && destination && (
                    <button
                      type="button"
                      className="aw-enter"
                      aria-label={
                        inPreschool && destination.status !== 'available'
                          ? text('Pulau ', 'Island ') +
                            destination.title +
                            ' · ' +
                            label(destination)
                          : text('Masuk ke ', 'Enter ') +
                            (single
                              ? destination.title
                              : (games?.[selected]?.title[lang] ?? destination.title))
                      }
                      aria-disabled={
                        paused ||
                        (games
                          ? games[selected]?.status !== 'preview'
                          : destination.status !== 'available')
                      }
                      onPointerDown={(event) => {
                        swipe.current = event.clientX
                        event.currentTarget.setPointerCapture(event.pointerId)
                      }}
                      onPointerCancel={() => {
                        swipe.current = null
                      }}
                      onPointerUp={(event) => {
                        const distance = (swipe.current ?? event.clientX) - event.clientX
                        if (Math.abs(distance) > 36) {
                          slide(Math.sign(distance))
                          swipe.current = null
                        }
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
                          slide(event.key === 'ArrowLeft' ? -1 : 1)
                      }}
                      onClick={(event) => {
                        if (event.detail && swipe.current === null) return
                        if (event.currentTarget.getAttribute('aria-disabled') !== 'true')
                          go(destination, games?.[selected])
                      }}
                    />
                  )}
                  {paused && (
                    <p role="status">{text('Petualangan dijeda.', 'Adventure paused.')}</p>
                  )}
                </section>
              )}
              {carousel && !roboPlaying ? (
                <div
                  className="aw-islands"
                  data-preschool={inPreschool || undefined}
                  data-single={single}
                  data-modes={mathMenu || undefined}
                >
                  {!single && (
                    <IconButton
                      icon="next"
                      label={
                        games
                          ? text('Game sebelumnya', 'Previous game')
                          : text('Pulau sebelumnya', 'Previous island')
                      }
                      onClick={() => slide(-1)}
                    />
                  )}
                  <div className="aw-track" key={focusIsland ?? mapId ?? 'map'} ref={track}>
                    {(games ?? islands).map((item, index) => {
                      const game = 'world' in item
                      const title = game ? item.title[lang] : item.title
                      const available = game
                        ? item.status === 'preview'
                        : item.status === 'available'
                      const status = label(item)
                      const Symbol = gameIcons[item.id] ?? Gamepad2
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className="aw-island"
                          ref={(el) => {
                            cards.current[index] = el
                          }}
                          aria-label={
                            inPreschool
                              ? undefined
                              : single
                                ? title + ' · ' + (status || text('Pratinjau', 'Preview'))
                                : [title, status].filter(Boolean).join(' ')
                          }
                          data-game={game ? item.id : undefined}
                          aria-current={selected === index ? 'true' : undefined}
                          disabled={paused || (!inPreschool && !available)}
                          aria-disabled={!available || undefined}
                          onKeyDown={(event) => {
                            if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
                            event.preventDefault()
                            const step = event.key === 'ArrowRight' ? 1 : -1
                            let next = index + step
                            while (cards.current[next]?.disabled) next += step
                            cards.current[next]?.focus({ preventScroll: true })
                            cards.current[next]?.scrollIntoView({
                              block: 'nearest',
                              inline: 'center',
                              behavior: quiet ? 'instant' : 'smooth',
                            })
                          }}
                          onClick={(event) => {
                            if (!available) {
                              if (inPreschool)
                                event.currentTarget.scrollIntoView({
                                  block: 'nearest',
                                  inline: 'center',
                                  behavior: quiet ? 'instant' : 'smooth',
                                })
                              return
                            }
                            if (game) go(world, item)
                            else go(item)
                          }}
                        >
                          <img
                            draggable={false}
                            src={item.poster}
                            width="480"
                            height="480"
                            alt=""
                          />
                          <span>
                            {game && <Symbol aria-hidden="true" size="1.1em" />}
                            {title}
                          </span>{' '}
                          {!available && (
                            <small
                              className={item.status === 'coming_soon' ? 'rr-soon' : undefined}
                            >
                              {item.status === 'locked' && (
                                <LockKeyhole size="1em" aria-hidden="true" />
                              )}
                              {status}
                            </small>
                          )}
                        </button>
                      )
                    })}
                  </div>
                  {!single && (
                    <IconButton
                      icon="next"
                      label={
                        games
                          ? text('Game berikutnya', 'Next game')
                          : text('Pulau berikutnya', 'Next island')
                      }
                      onClick={() => slide(1)}
                    />
                  )}
                </div>
              ) : (
                <GlassPanel className="aw-panel lv-stack" material="solid">
                  {retired ? (
                    <>
                      <p role="status">
                        {text(
                          'Paket untuk Robot sudah pensiun. Riwayat dan hadiahmu tetap tersimpan.',
                          'Robot Delivery has retired. Your progress and rewards are safe.',
                        )}
                      </p>
                      <SecondaryButton onClick={() => go(world)}>Coding City</SecondaryButton>
                    </>
                  ) : animalPicnic ? (
                    <Suspense fallback={<Skeleton label="Animals" />}>
                      <AnimalPicnic
                        key={state.child.id}
                        child={state.child.id}
                        demo={demo}
                        lang={lang}
                        frozen={paused || !!modal || suspended}
                        quiet={quiet}
                        leave={() => go(world)}
                      />
                    </Suspense>
                  ) : mathBattle ? (
                    <Suspense fallback={<Skeleton label="Math Battle" />}>
                      <MathBattle
                        key={state.child.id}
                        host={state.child.id}
                        controls={(close) => (
                          <>
                            <SecondaryButton
                              icon={sound ? 'audio' : 'mute'}
                              selected={sound}
                              disabled={
                                !state.child.settings.sound || !state.child.settings.effects
                              }
                              onClick={() => setMute(!mute)}
                            >
                              {text('Suara', 'Sound')}
                            </SecondaryButton>
                            <SecondaryButton
                              icon="settings"
                              onClick={() => {
                                close()
                                show('settings')
                              }}
                            >
                              {text('Pengaturan', 'Settings')}
                            </SecondaryButton>
                            <SecondaryButton
                              icon="lock"
                              onClick={() => {
                                close()
                                show('parents')
                              }}
                            >
                              {text('Orang tua', 'Parent gate')}
                            </SecondaryButton>
                          </>
                        )}
                        avatar={state.avatar}
                        lang={lang}
                        quiet={quiet}
                        frozen={paused || !!modal || suspended}
                      />
                    </Suspense>
                  ) : mathSingle ? (
                    <Suspense fallback={<Skeleton label="Math Mountain" />}>
                      <MathSingle
                        key={state.child.id}
                        child={state.child.id}
                        demo={demo}
                        lang={lang}
                        frozen={paused || !!modal || suspended}
                        quiet={quiet}
                        onReaction={react}
                        narrate={sound && !!state.child.settings.narration}
                      />
                    </Suspense>
                  ) : stage?.id === 'robo-rules' ? (
                    <Suspense fallback={<Skeleton label="RoboRules" />}>
                      <RoboRules
                        key={state.child.id}
                        child={state.child.id}
                        demo={demo}
                        lang={lang}
                        scene={setBoard}
                        quiet={quiet}
                        frozen={paused || !!modal || suspended}
                        pauseScene={setGamePaused}
                        leave={() => go(world)}
                      />
                    </Suspense>
                  ) : stage && playing ? (
                    <Suspense fallback={<Skeleton label="Lumi" />}>
                      <PuzzleGame
                        key={state.child.id + stage.version}
                        child={state.child.id}
                        demo={demo}
                        lang={lang}
                        stage={stage}
                        resultId={params.get('result')}
                        sound={sound}
                        reduced={quiet}
                        modal={!!modal}
                        scene={setGame}
                        pauseScene={setGamePaused}
                        leave={leaveWorld}
                      />
                    </Suspense>
                  ) : stage ? (
                    <>
                      <h2>{text('Pratinjau aktivitas', 'Activity preview')}</h2>
                      <img
                        className="aw-stage-poster"
                        src={stage.poster}
                        alt=""
                        width="240"
                        height="180"
                      />
                      <p>{stage.description[lang]}</p>
                      <p>{stage.accessibility[lang]}</p>
                      <PrimaryButton
                        icon="play"
                        disabled={paused}
                        onClick={() =>
                          route({ world: world.id, stage: stage.id, play: 'visual' })
                        }
                      >
                        {text('Main sekarang', 'Play now')}
                      </PrimaryButton>
                    </>
                  ) : (
                    <>
                      <h2>{text('Pilih aktivitas', 'Choose an activity')}</h2>
                      {stageError ? (
                        <div className="lv-stack">
                          <p role="alert">
                            {stageError === 'manifest'
                              ? text('Versi aktivitas berubah.', 'The activity version changed.')
                              : text(
                                  'Aktivitas gagal dimuat.',
                                  'Activities could not be loaded.',
                                )}
                          </p>
                          <SecondaryButton onClick={() => reload((n) => n + 1)}>
                            {text('Muat ulang aktivitas', 'Reload activities')}
                          </SecondaryButton>
                        </div>
                      ) : stages === null ? (
                        <Skeleton label={text('Memuat aktivitas', 'Loading activities')} />
                      ) : (
                        <p>
                          {text('Belum ada aktivitas tersedia.', 'No activities available yet.')}
                        </p>
                      )}
                    </>
                  )}
                </GlassPanel>
              )}
            </div>
          </>
        )}
        {modal === 'settings' && (
          <Modal open title={text('Pengaturan', 'Settings')} onClose={() => show(null)}>
            <div className="aw-row">
              <SecondaryButton onClick={() => setLanguage(lang === 'en' ? 'id' : 'en')}>
                {lang === 'en' ? 'Bahasa Indonesia' : 'English'}
              </SecondaryButton>
              <SecondaryButton
                selected={quiet}
                disabled={!full || !!state?.child.settings.reducedMotion}
                onClick={() => limitMotion(!reduced)}
              >
                {text('Kurangi gerakan', 'Reduce motion')}
              </SecondaryButton>
            </div>
          </Modal>
        )}
        {modal === 'parents' && (
          <Modal open title={text('Gerbang orang tua', 'Parent gate')} onClose={() => show(null)}>
            <p>
              {trial
                ? text(
                    'Kembali ke ruang keluarga untuk memilih profil uji lain.',
                    'Return to the family space to select another demo profile.',
                  )
                : text(
                    'Pergantian profil dan pengaturan keluarga memerlukan verifikasi wali.',
                    'Switching profiles and managing family settings requires guardian verification.',
                  )}
            </p>
            <a href="/keluarga">{text('Ke ruang keluarga', 'Go to family space')}</a>
          </Modal>
        )}
      </div>
    </main>
  )
}
