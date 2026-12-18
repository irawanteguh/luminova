import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import * as UI from '@/components/ui'
import { brand, pageTitle } from '@/app/brand'
import {
  Experience,
  configure,
  useExperience,
  useScene,
  useOnStage,
} from '@/engine/animation/experience'
import { usePreferences } from '@/stores/preferences'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { supportsWebGL2, type Quality } from '@/engine/rendering/config'
import { Adaptive, profiles, dpr } from '@/engine/rendering/profiles'
import { Spatial } from '@/engine/audio/Spatial'
import type { Metrics } from '@/engine/performance/Meter'
import { catalog } from '@/engine/character/assets'
import {
  LumiScene,
  initialControls,
  type Stats,
  type Controls,
  type Handle,
} from '@/engine/character/LumiScene'
import {
  type Lumi,
  type Clip,
  type Catalog,
  bloom,
  orbit,
  parseConfig,
  randomLumi,
} from '@/engine/character/config'
import { VoiceDemo } from '@/engine/character/sound'
import { beatAt, duration } from '@/engine/character/timeline'
import { Comfort, AudioMix } from './Controls3D'
import { AnimationPanel, Customizer, sections, type Section } from './CharacterPanels'
import './character.css'

const links = [
  ['character-studio', 'Studio', 'avatar'],
  ['character-animation', 'Animasi', 'play'],
  ['asset-gallery', 'Galeri', 'grid'],
  ['character-cinematic', 'Sinematik', 'film'],
] as const
const worldActions = [
  ['star', 'Bintang', 'star'],
  ['crystal', 'Kristal', 'gem'],
  ['portal', 'Portal', 'orbit'],
] as const
const resetCamera = { angle: 0, zoom: 1, view: 'Seluruh tubuh' } as const
function Transfer({ value, apply }: { value: Lumi; apply: (v: Lumi) => void }) {
  const [raw, write] = useState(() => JSON.stringify(value, null, 2)),
    [error, fail] = useState('')
  function validate(download = false) {
    try {
      const config = parseConfig(raw)
      if (!download) {
        apply(config)
        return
      }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' }),
      )
      a.download = 'lumi-v1.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      fail('')
    } catch {
      fail('JSON tidak valid. Periksa versi, nilai, dan kecocokan aset.')
    }
  }
  return (
    <div className="lm-stack">
      <label>
        Konfigurasi Lumi v1
        <textarea
          rows={9}
          spellCheck={false}
          value={raw}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <label>
        Buka berkas JSON
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            if (f.size > 4096) {
              fail('Ukuran maksimum 4 KB.')
              return
            }
            try {
              write(await f.text())
              fail('')
            } catch {
              fail('Berkas tidak terbaca.')
            }
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="lv-row">
        <UI.SecondaryButton onClick={() => validate(true)}>Unduh JSON</UI.SecondaryButton>
        <UI.PrimaryButton onClick={() => validate()}>Terapkan</UI.PrimaryButton>
      </div>
    </div>
  )
}
function Studio() {
  const { pathname } = useLocation()
  const route = links.find((l) => pathname.endsWith(l[0])) ?? links[0]
  const gallery = route[1] === 'Galeri',
    animation = route[1] === 'Animasi',
    cinema = route[1] === 'Sinematik'
  const { full, level: initial, overlay, intensity, play: cue } = useScene(),
    { quality, sound } = useExperience()
  const { muted, volume } = usePreferences(),
    audible = sound && !muted
  const { ref, running } = useOnStage<HTMLDivElement>()
  const [auto, adapt] = useState<Quality>(initial),
    [adaptive] = useState(() => new Adaptive())
  const level = quality === 'Otomatis' ? auto : initial
  const [can, capable] = useState(supportsWebGL2),
    [state, report] = useState<RendererState>('loading')
  const [book, load] = useState<Catalog>(),
    [error, fail] = useState(''),
    [attempt, retry] = useState(0)
  const [c, set] = useState(orbit),
    [previous, remember] = useState<Lumi>()
  const [s, update] = useState(initialControls),
    [section, select] = useState<Section>(sections[0])
  const [menu, open] = useState(''),
    [notice, say] = useState(''),
    [expanded, maximize] = useState(false)
  const [paused, pause] = useState(false),
    [film, run] = useState(false),
    [time, tick] = useState(0)
  const [audio] = useState(() => new Spatial()),
    [voice] = useState(() => new VoiceDemo()),
    [handle] = useState<Handle>({})
  const [mix, setMix] = useState({ music: 0.55, effects: 0.8, voice: 1 })
  const [stats, ready] = useState<Stats>(),
    [pending, loading] = useState(true),
    [m, measure] = useState<Metrics>()
  const [weights, inspect] = useState<Record<string, number>>({}),
    [clip, status] = useState<Clip>('Idle')
  const host = useRef<HTMLElement>(null)
  const playing = cinema && film && full
  const active = running && !paused && full && state === 'ready' && !error
  const controls = useMemo(
    () => (cinema ? { ...s, world: false, duo: false, rig: false } : s),
    [cinema, s],
  )
  const world = controls.world
  const failed = !can || !!error || state === 'error' || state === 'off'
  const busy = !failed && (pending || state === 'loading')
  function change(v: Partial<Controls>) {
    update((o) => ({ ...o, ...v }))
  }
  function play(name: Clip) {
    pause(false)
    update((o) => ({ ...o, clip: name, playId: o.playId + 1 }))
  }
  function edit(value: Lumi) {
    remember(c)
    set(value)
    if (error) {
      load(undefined)
      report('loading')
      retry((n) => n + 1)
      fail('')
    }
    cue('select')
  }
  function reset() {
    edit(orbit)
    update({ ...initialControls, playId: s.playId + 1 })
    pause(false)
  }
  function finish() {
    run(false)
    tick(duration)
    pause(false)
    change({ ...resetCamera, expression: 'Senang' })
    play('Idle')
  }
  function start() {
    change({
      ...resetCamera,
      expression: 'Netral',
      viseme: 'Diam',
      speed: 1,
      gaze: 'Kamera',
      look: 'Character Studio',
      loop: false,
    })
    play('Idle')
    run(full)
    tick(full ? 0 : duration)
    if (!full) {
      change({ expression: 'Senang' })
      say('Gerak dibatasi. Lumi berpose untukmu.')
    }
  }
  function monitor(next: Metrics) {
    measure(next)
    if (animation) {
      const raw = ref.current?.querySelector('canvas')?.dataset.morphs
      if (raw) inspect(JSON.parse(raw))
    }
    if (quality === 'Otomatis' && next.frames)
      adapt(adaptive.sample(performance.now(), next.p95, level))
  }
  async function toggle() {
    try {
      if (!audible) {
        await audio.unlock()
        usePreferences.setState({ muted: false })
      }
      configure({ sound: !audible })
    } catch {
      audio.dispose()
      configure({ sound: false })
      say('Audio tidak tersedia.')
    }
  }
  async function speak() {
    try {
      pause(false)
      if (!audible) {
        say('Nada dinonaktifkan. Aktifkan suara untuk mendengar contoh.')
      } else await voice.say(volume * mix.voice)
      change({ speakId: s.speakId + 1 })
    } catch {
      say('Contoh audio tidak tersedia.')
    }
  }
  useEffect(() => {
    const abort = new AbortController()
    catalog(abort.signal)
      .then((data) => {
        if (!abort.signal.aborted) load(data)
      })
      .catch(() => {
        if (!abort.signal.aborted) fail('Manifest Lumi belum tersedia. Jalankan generator aset.')
      })
    return () => abort.abort()
  }, [attempt])
  useEffect(() => {
    const listener = () => maximize(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', listener)
    return () => {
      document.removeEventListener('fullscreenchange', listener)
      audio.dispose()
      voice.dispose()
    }
  }, [audio, voice])
  useEffect(() => {
    document.title = pageTitle(route[1] + ' Lumi')
  }, [route])
  useEffect(() => {
    audio.mix(audible && active ? volume : 0, mix, world)
    if (!audible || !active) voice.stop()
  }, [audio, voice, mix, active, audible, volume, world])
  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => say(''), 2500)
    return () => clearTimeout(id)
  }, [notice])
  const settings = { s: controls, change, play }
  const summary = book?.assets
    .filter(
      (a) =>
        (a.kind === 'hair' && c.hair === a.index) ||
        (a.kind === 'outfit' && c.outfit === a.index) ||
        (a.kind === 'shoes' && c.shoes === a.index) ||
        (a.kind === 'trim' && c.trim.includes(a.index)),
    )
    .map((a) => a.name)
    .join(', ')
  const pauseButton = (
    <UI.IconButton
      icon={paused ? 'play' : 'pause'}
      label={paused ? 'Lanjutkan' : 'Jeda'}
      disabled={!full}
      onClick={() => pause(!paused)}
    />
  )
  const tools = (
    <>
      <UI.IconButton
        icon={audible ? 'audio' : 'mute'}
        label={audible ? 'Matikan suara' : 'Aktifkan suara'}
        onClick={toggle}
      />
      <UI.IconButton icon="settings" label="Pengaturan" onClick={() => open('Pengaturan')} />
      <UI.IconButton
        icon={expanded ? 'shrink' : 'expand'}
        label={expanded ? 'Keluar layar penuh' : 'Layar penuh'}
        onClick={async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen()
            else await host.current?.requestFullscreen()
          } catch {
            say('Layar penuh tidak tersedia.')
          }
        }}
      />
    </>
  )
  return (
    <main
      ref={host}
      className="lm"
      data-page={route[1]}
      data-film={playing}
      data-world={world}
      data-busy={busy}
    >
      <header>
        <div className="lm-brand">
          <UI.Jewel size={40} />
          {brand.shortName}
        </div>
        <nav aria-label="Ruang karakter">
          {links.map(([slug, title, icon]) => (
            <NavLink
              key={slug}
              to={'/dev/' + slug}
              onClick={() => {
                if (slug === route[0]) return
                run(false)
                pause(false)
                tick(0)
                change({ ...initialControls, playId: s.playId + 1 })
                if (section[2] === 'base' || section[2] === 'clip') select(sections[0])
                cue('navigate')
              }}
            >
              <UI.Icon name={icon} size={21} />
              {title}
            </NavLink>
          ))}
        </nav>
        <div className="lm-tools">{tools}</div>
      </header>
      <div className="lm-layout">
        {!animation && !cinema && (
          <UI.FloatingPanel className="lm-rail">
            <nav aria-label="Kategori karakter">
              {sections.slice(0, gallery ? 11 : 9).map((item) => (
                <UI.GhostButton
                  key={item[0]}
                  icon={item[1]}
                  selected={item === section}
                  onClick={() => {
                    select(item)
                    cue('navigate')
                  }}
                >
                  {item[0]}
                </UI.GhostButton>
              ))}
            </nav>
          </UI.FloatingPanel>
        )}
        <section className="lm-stage" aria-label="Pratinjau karakter" ref={ref}>
          <div className="lm-sky" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="lm-caption">
            <h1>
              {cinema
                ? 'Halo, Lumi!'
                : world
                  ? 'The First Spark'
                  : gallery
                    ? 'Galeri Lumi'
                    : animation
                      ? 'Gerak Lumi'
                      : 'Studio Lumi'}
            </h1>
            {!cinema && (
              <UI.GhostButton
                icon={world ? 'avatar' : 'island'}
                selected={world}
                onClick={() => {
                  change({
                    ...resetCamera,
                    world: !world,
                    duo: false,
                    look: world ? 'Character Studio' : 'Magical Morning',
                  })
                  play('Idle')
                }}
              >
                {world ? 'Ke studio' : 'The First Spark'}
              </UI.GhostButton>
            )}
          </div>
          <UI.CharacterPreviewContainer angle={s.angle} tone="magic">
            {book && can && state !== 'error' && (
              <StageCanvas
                key={attempt}
                state={state}
                report={report}
                level={level}
                playing={active}
                stage={{
                  pixelRatio: dpr(level, devicePixelRatio, 1),
                  transparent: true,
                  antialias: profiles[level].msaa,
                }}
              >
                <LumiScene
                  change={change}
                  controls={controls}
                  catalog={book}
                  level={level}
                  config={c}
                  active={active}
                  still={!full}
                  film={playing}
                  blocked={overlay || failed || playing}
                  density={intensity / 100}
                  handle={handle}
                  spatial={audio}
                  monitor={monitor}
                  ready={(v) => {
                    ready(v)
                    loading(false)
                    fail('')
                  }}
                  pending={() => loading(true)}
                  failed={(message) => {
                    fail(message)
                    loading(false)
                  }}
                  progress={(v) => {
                    if (v >= duration) finish()
                    else tick(v)
                  }}
                  state={status}
                  feedback={(a) =>
                    say(
                      a === 'portal'
                        ? 'Portal terbuka!'
                        : a === 'crystal'
                          ? 'Kristal menyala!'
                          : a === 'star'
                            ? 'Bintang terkumpul!'
                            : 'Halo, Lumi!',
                    )
                  }
                />
              </StageCanvas>
            )}
            <figcaption className="sr-only">
              Lumi · {summary} · {clip} · {Math.round(s.angle)}°
            </figcaption>
          </UI.CharacterPreviewContainer>
          {busy && (
            <div className="lm-loading">
              <UI.LoadingIndicator>Menyiapkan Lumi…</UI.LoadingIndicator>
            </div>
          )}
          {failed && (
            <UI.GlassPanel className="lm-fallback">
              <img alt="Model dasar Lumi" src="/__lumi/base-0.png" />
              <p role="alert">
                {error || 'WebGL 2 tidak tersedia. Pratinjau dasar ditampilkan.'}
              </p>
              <UI.SecondaryButton
                onClick={() => {
                  load(undefined)
                  capable(supportsWebGL2())
                  fail('')
                  report('loading')
                  retry((n) => n + 1)
                }}
              >
                Coba lagi
              </UI.SecondaryButton>
            </UI.GlassPanel>
          )}
          {world && (
            <div className="lm-world">
              {worldActions.map(([action, title, icon]) => (
                <UI.SecondaryButton key={action} icon={icon} onClick={() => handle.act?.(action)}>
                  {title}
                </UI.SecondaryButton>
              ))}
            </div>
          )}
          <div className="lm-notice" role="status">
            {notice}
          </div>
          {playing ? (
            <>
              <div className="lm-fade" style={{ opacity: Math.max(0, 1 - time / 0.85) }} />
              <div className="lm-film">
                <div>
                  <b>{beatAt(time)[1]}</b>
                  <progress value={time} max={duration} aria-label="Durasi sinematik" />
                </div>
                {pauseButton}
                <UI.IconButton icon="replay" label="Putar ulang" onClick={start} />
                <UI.SecondaryButton onClick={finish}>Lewati</UI.SecondaryButton>
                {tools}
              </div>
            </>
          ) : (
            <div className="lm-dock">
              {cinema && (
                <UI.PrimaryButton icon="play" disabled={busy || failed} onClick={start}>
                  {time ? 'Putar ulang' : 'Mulai sinematik'}
                </UI.PrimaryButton>
              )}
              <UI.FloatingPanel className="lm-turn">
                <UI.CharacterRotationControl
                  angle={s.angle}
                  onChange={(angle) => change({ angle })}
                />
                <UI.IconButton
                  label="Perkecil"
                  icon="zoomOut"
                  onClick={() => change({ zoom: Math.max(0.7, s.zoom - 0.1) })}
                />
                <UI.IconButton
                  label="Perbesar"
                  icon="zoomIn"
                  onClick={() => change({ zoom: Math.min(1.7, s.zoom + 0.1) })}
                />
                <UI.IconButton
                  label="Reset kamera"
                  icon="orbit"
                  onClick={() => change(resetCamera)}
                />
                {pauseButton}
              </UI.FloatingPanel>
              {!cinema && (
                <UI.PrimaryButton icon="wave" onClick={() => play('Wave')}>
                  Sapa
                </UI.PrimaryButton>
              )}
            </div>
          )}
        </section>
        {!cinema && (
          <UI.GlassPanel className="lm-inspector">
            <div className="lm-scroll" key={route[0] + section[0]}>
              {animation ? (
                <AnimationPanel {...settings} clip={clip} voice={speak} weights={weights} />
              ) : book ? (
                <Customizer
                  {...settings}
                  c={c}
                  catalog={book}
                  section={section}
                  gallery={gallery}
                  edit={edit}
                  level={level}
                />
              ) : (
                <p role="status">{error || 'Memuat katalog…'}</p>
              )}
            </div>
            <div className="lm-edit">
              <UI.PrimaryButton
                icon="dice"
                onClick={() => {
                  edit(randomLumi(crypto.getRandomValues(new Uint32Array(1))[0]!))
                  play('Outfit')
                }}
              >
                Acak
              </UI.PrimaryButton>
              <UI.IconButton
                icon="undo"
                label="Urungkan"
                disabled={!previous}
                onClick={() => {
                  if (previous) edit(previous)
                }}
              />
              <UI.IconButton icon="replay" label="Reset karakter" onClick={reset} />
              <UI.IconButton
                icon="json"
                label="Konfigurasi JSON"
                onClick={() => open('Konfigurasi JSON')}
              />
            </div>
          </UI.GlassPanel>
        )}
      </div>
      <UI.Drawer title="Pengaturan" open={menu === 'Pengaturan'} onClose={() => open('')}>
        <div className="lm-stack">
          <div className="lv-row">
            <UI.AvatarFrame label="Lumi" />
            <h3>Avatar contoh</h3>
          </div>
          <UI.SegmentedControl
            label="Avatar contoh"
            options={['Orbit', 'Bloom']}
            value={c === bloom ? 'Bloom' : c === orbit ? 'Orbit' : ''}
            onChange={(v) => edit(v === 'Bloom' ? bloom : orbit)}
          />
          {!cinema && (
            <UI.Switch
              label="Dua karakter"
              checked={s.duo}
              onChange={(e) => change({ duo: e.target.checked, world: false, ...resetCamera })}
            />
          )}
          <Comfort level={level} />
          <AudioMix mix={mix} set={setMix} />
          <details className="lm-more">
            <summary>Diagnostik</summary>
            {stats && (
              <p>
                {stats.bones} tulang · {stats.targets} morph · {stats.triangles} segitiga ·{' '}
                {stats.cache} paket · {stats.elapsed.toFixed(1)} ms
              </p>
            )}
            {m && (
              <p>
                {m.frames ? m.fps.toFixed(1) + ' FPS' : 'Render saat berubah'} · {m.calls} draw
                calls · {m.geometries} geometri · {m.textures} tekstur · {m.width} × {m.height}
              </p>
            )}
          </details>
        </div>
      </UI.Drawer>
      <UI.Modal
        title="Konfigurasi JSON"
        open={menu === 'Konfigurasi JSON'}
        onClose={() => open('')}
      >
        <Transfer
          value={c}
          apply={(v) => {
            edit(v)
            open('')
            say('Konfigurasi diterapkan.')
          }}
        />
      </UI.Modal>
    </main>
  )
}
export default function CharacterStudio() {
  return (
    <Experience>
      <Studio />
    </Experience>
  )
}
