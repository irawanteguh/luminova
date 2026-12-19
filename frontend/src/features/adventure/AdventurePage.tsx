import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { Experience, configure, useExperience, useScene } from '@/engine/animation/experience'
import {
  GlassPanel,
  IconButton,
  Icon,
  Modal,
  PrimaryButton,
  SecondaryButton,
  Skeleton,
  WorldCard,
} from '@/components/ui'
import { adventureRequest, useAdventure } from './useAdventure'
import { worlds as designWorlds } from '@/design/system'
import { catalog, readStages, type Stage, type StageList, type World } from './catalog'
import './adventure.css'

import type { GardenPlay } from './learning'
const LanternGame = lazy(() => import('./LanternGame'))
const Scene = lazy(() => import('./AdventureScene'))

export default function AdventurePage() {
  const { pathname } = useLocation()
  const demo = import.meta.env.DEV && pathname === '/dev/adventure'
  return (
    <Experience>
      <Adventure demo={demo} />
    </Experience>
  )
}

function Adventure({ demo }: { demo: boolean }) {
  const [params, route] = useSearchParams()
  const playing = params.has('play') && params.has('stage')
  const [game, setGame] = useState<GardenPlay | null>(null)
  const [gamePaused, setGamePaused] = useState(false)
  const [focus, setFocus] = useState(-1)
  const [zoom, setZoom] = useState(1)
  const [yaw, setYaw] = useState(0)
  const [intro, showIntro] = useState(true)
  const [paused, pause] = useState(false)
  const [modal, show] = useState<'settings' | 'parents' | null>(null)
  const [language, setLanguage] = useState<'id' | 'en' | null>(null)
  const [reduced, limitMotion] = useState(false)
  const [mute, setMute] = useState(false)
  const [stages, setStages] = useState<Stage[] | null>(null)
  const [stageError, stageFailed] = useState('')
  const [revision, reload] = useState(0)
  const { full, play } = useScene()
  const { state, problem, suspended, retry } = useAdventure(demo, paused || gamePaused || !!modal)
  const lang = language ?? state?.child.settings.language ?? 'id'
  const text = (id: string, en: string) => (lang === 'en' ? en : id)
  const heading = useRef<HTMLHeadingElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const world = state?.worlds.find(
    (item) => item.id === params.get('world') && item.status === 'available',
  )
  const chosen = state?.worlds[focus]
  const stage =
    world && stages?.find((item) => item.id === params.get('stage') && item.status === 'preview')
  const quiet = reduced || !full || !!state?.child.settings.reducedMotion
  const sound =
    !!state?.child.settings.sound &&
    !!state?.child.settings.effects &&
    !mute &&
    !paused &&
    !gamePaused
  const id = state?.child.id
  const worldId = world?.id
  const returnFocus = useRef(false)

  useEffect(() => {
    if (!intro || quiet || !id) return
    const timer = window.setTimeout(() => showIntro(false), 2400)
    return () => window.clearTimeout(timer)
  }, [intro, quiet, id])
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
  useEffect(() => {
    if (!returnFocus.current) return
    returnFocus.current = false
    if (worldId || focus < 0) heading.current?.focus()
    else cards.current[focus]?.focus()
  }, [worldId, stageId, focus])

  function pick(index: number) {
    showIntro(false)
    setFocus(index)
    play('select')
  }
  function go(item?: World, task?: Stage) {
    returnFocus.current = true
    play('navigate')
    if (!item) route({})
    else route(task ? { world: item.id, stage: task.id } : { world: item.id })
  }
  function leaveWorld() {
    if (state && world) setFocus(state.worlds.indexOf(world))
    go()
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
  const label = (item: World) =>
    ({
      available: text('Portal tersedia', 'Portal available'),
      coming_soon: text('Segera hadir', 'Coming soon'),
      locked: text('Terkunci', 'Locked'),
      unavailable: text('Tidak tersedia', 'Unavailable'),
    })[item.status]
  return (
    <main
      className={playing ? 'aw aw-playing' : 'aw'}
      lang={lang}
      data-contrast={state?.child.settings.contrast}
    >
      <div className="aw-shell">
        <header className="aw-hud">
          {state ? (
            <div className="aw-chip">
              <img
                src={'/adventure/portrait-' + state.child.avatar + '-sm.webp'}
                width="44"
                height="44"
                alt=""
              />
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
                {world && !playing && (
                  <SecondaryButton icon="back" onClick={stage ? () => go(world) : leaveWorld}>
                    {stage
                      ? text('Kembali ke Color Kingdom', 'Back to Color Kingdom')
                      : text('Kembali ke peta', 'Back to map')}
                  </SecondaryButton>
                )}
                {playing ? (
                  <>
                    <IconButton
                      icon={sound ? 'audio' : 'mute'}
                      label={text('Suara', 'Sound')}
                      selected={sound}
                      disabled={!state.child.settings.sound || !state.child.settings.effects}
                      onClick={() => setMute(!mute)}
                    />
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
          {stage?.title[lang] ?? world?.title ?? text('Peta Petualangan', 'Adventure World')}
        </h1>
        {demo && !playing && (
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
            {state.fallback && (
              <p role="status">
                {text(
                  'Lumi menemani petualangan sementara avatar profil belum tersedia.',
                  'Lumi will join the adventure while the profile avatar is unavailable.',
                )}
              </p>
            )}
            <div className="aw-grid">
              <section
                aria-label={text('Panggung petualangan', 'Adventure stage')}
                className="lv-stack"
              >
                <Suspense
                  fallback={
                    <img width="800" height="450" src="/adventure/arrival-sm.webp" alt="" />
                  }
                >
                  <Scene
                    avatar={state.avatar}
                    focus={focus}
                    garden={!!world}
                    zoom={zoom}
                    yaw={yaw}
                    intro={intro && !quiet}
                    game={playing ? game : null}
                    paused={paused || gamePaused || !!modal}
                    reduced={quiet}
                    lang={lang}
                    select={pick}
                  />
                </Suspense>
                {!world && (
                  <div className="aw-row">
                    {intro && !quiet && (
                      <SecondaryButton onClick={() => showIntro(false)}>
                        {text('Lewati pembukaan', 'Skip entrance')}
                      </SecondaryButton>
                    )}
                    <SecondaryButton
                      onClick={() => {
                        setZoom((n) => Math.max(0.8, n - 0.12))
                        showIntro(false)
                      }}
                      icon="zoomOut"
                    >
                      {text('Perkecil', 'Zoom out')}
                    </SecondaryButton>
                    <SecondaryButton
                      onClick={() => {
                        setZoom((n) => Math.min(1.25, n + 0.12))
                        showIntro(false)
                      }}
                      icon="zoomIn"
                    >
                      {text('Perbesar', 'Zoom in')}
                    </SecondaryButton>
                    <SecondaryButton
                      icon="orbit"
                      onClick={() => {
                        setZoom(1)
                        setYaw(0)
                        setFocus(-1)
                        showIntro(false)
                      }}
                    >
                      {text('Reset kamera', 'Reset camera')}
                    </SecondaryButton>
                    <SecondaryButton
                      icon="rotate"
                      onClick={() => {
                        setYaw((v) => (v > 0.16 ? -0.18 : v + 0.12))
                        showIntro(false)
                      }}
                    >
                      {text('Geser pandangan', 'Pan camera')}
                    </SecondaryButton>
                  </div>
                )}
                {paused && (
                  <p role="status">{text('Petualangan dijeda.', 'Adventure paused.')}</p>
                )}
              </section>
              {!world ? (
                <GlassPanel className="aw-panel lv-stack" material="solid">
                  <h2>{text('Pilih pulau', 'Choose an island')}</h2>
                  <div className="aw-cards">
                    {state.worlds.map((item, index) => (
                      <WorldCard
                        key={item.id}
                        ref={(el) => {
                          cards.current[index] = el
                        }}
                        world={designWorlds[index]!}
                        selected={focus === index}
                        art={
                          <img
                            loading={index > 1 ? 'lazy' : 'eager'}
                            width="160"
                            height="110"
                            src={item.poster}
                            alt=""
                          />
                        }
                        detail={label(item)}
                        onClick={() => pick(index)}
                      />
                    ))}
                  </div>
                  {chosen && (
                    <div className="lv-stack" aria-live="polite">
                      <h2>{chosen.title}</h2>
                      <p>
                        {chosen.theme[lang]} · {chosen.landmark[lang]}
                      </p>
                      {chosen.status === 'available' ? (
                        <PrimaryButton
                          icon="adventure"
                          disabled={paused}
                          onClick={() => go(chosen)}
                        >
                          {text('Masuk Color Kingdom', 'Enter Color Kingdom')}
                        </PrimaryButton>
                      ) : (
                        <p>
                          <Icon name="info" /> {label(chosen)}
                        </p>
                      )}
                    </div>
                  )}
                </GlassPanel>
              ) : (
                <GlassPanel className="aw-panel lv-stack" material="solid">
                  {stage && playing ? (
                    <Suspense fallback={<Skeleton label="Lumi" />}>
                      <LanternGame
                        key={state.child.id}
                        child={state.child.id}
                        demo={demo}
                        lang={lang}
                        stage={stage}
                        mode={params.get('play') === 'symbol' ? 'symbol' : 'color'}
                        resultId={params.get('result')}
                        sound={sound}
                        narration={!!state.child.settings.narration}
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
                      {(['color', 'symbol'] as const).map((mode) => {
                        const Button = mode === 'color' ? PrimaryButton : SecondaryButton
                        return (
                          <Button
                            key={mode}
                            icon="play"
                            disabled={paused}
                            onClick={() =>
                              route({ world: world.id, stage: stage.id, play: mode })
                            }
                          >
                            {mode === 'color'
                              ? text('Main sekarang', 'Play now')
                              : text('Main dengan simbol', 'Play with symbols')}
                          </Button>
                        )
                      })}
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
                      ) : stages.length === 0 ? (
                        <p>
                          {text('Belum ada aktivitas tersedia.', 'No activities available yet.')}
                        </p>
                      ) : (
                        stages.map((item) => (
                          <SecondaryButton
                            key={item.id}
                            icon="flag"
                            disabled={paused || item.status !== 'preview'}
                            onClick={() => go(world, item)}
                          >
                            {item.title[lang]} ·{' '}
                            {item.status === 'preview'
                              ? text('Pratinjau', 'Preview')
                              : text('Tidak tersedia', 'Unavailable')}
                          </SecondaryButton>
                        ))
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
              {text(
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
