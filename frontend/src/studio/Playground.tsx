import { useEffect, useState, useRef } from 'react'
import { useLocation, useNavigate, Link } from 'react-router'
import * as UI from '@/components/ui'
import { brand, pageTitle } from '@/app/brand'
import {
  Experience,
  configure,
  useExperience,
  useOnStage,
  useScene,
} from '@/engine/animation/experience'
import { usePreferences } from '@/stores/preferences'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { Driver, type Controls, type Events, type Info } from '@/engine/rendering/Driver'
import { Adaptive, dpr, profiles } from '@/engine/rendering/profiles'
import { supportsWebGL2, type Quality } from '@/engine/rendering/config'
import { chapter, cutLength, isLab, labs, scenes, type Lab } from '@/engine/scene/registry'
import type { Action } from '@/engine/interaction/picking'
import { defaults, type Options } from '@/engine/scene/options'
import { Spatial } from '@/engine/audio/Spatial'
import type { Metrics } from '@/engine/performance/Meter'
import { AudioMix, Comfort, Controls3D } from './Controls3D'
import './studio.css'
import './playground.css'

const base = '/dev/3d-playground',
  filmPath = '/dev/cinematic'
const feedback: Record<Action, string> = {
  portal: 'Gerbang terbuka',
  star: 'Bintang terkumpul',
  crystal: 'Kristal menyala',
  island: 'Pulau dipilih',
  proxy: 'Proxy merayakan',
  push: 'Bola meluncur',
  reset: 'Posisi awal',
}
function Monitor({ m, info }: { m?: Metrics; info?: Info }) {
  if (!m) return <UI.LoadingIndicator>Mengukur frame…</UI.LoadingIndicator>
  return (
    <UI.GlassPanel className="spark-meter">
      <b>
        {m.frames ? m.fps.toFixed(1) + ' FPS' : 'Render sesuai permintaan'} · {m.level}
      </b>
      <span>
        P50 / P95 / P99 · {[m.p50, m.p95, m.p99].map((v) => v.toFixed(1)).join(' / ')} ms
      </span>
      <span>
        {m.calls} draw calls · {m.triangles.toLocaleString('id-ID')} segitiga
      </span>
      <span>
        {m.geometries} geometri · {m.textures} tekstur
      </span>
      <span>
        {m.width} × {m.height} · DPR {m.dpr.toFixed(2)}
      </span>
      <span>
        Inisialisasi {info?.initMs.toFixed(1)} ms · GLB {info?.loadMs} ms
      </span>
      <span>
        Animasi {m.animation.toFixed(2)} ms · Fisika {m.physics.toFixed(2)} ms
      </span>
    </UI.GlassPanel>
  )
}
function PlaygroundShell() {
  const { pathname, search } = useLocation(),
    navigate = useNavigate()
  const param = new URLSearchParams(search).get('lab') ?? ''
  const cinema = pathname === filmPath
  const lab: Lab = cinema
    ? 'cinematic'
    : isLab(param) && param !== 'cinematic'
      ? param
      : 'environment'
  const entry = scenes[lab],
    island = entry.kind === 'island'
  const { mode, full, level: initial, intensity, overlay } = useScene(),
    { quality, sound } = useExperience()
  const { muted, volume } = usePreferences()
  const { ref, running: shown } = useOnStage<HTMLDivElement>()
  const [available, capable] = useState(supportsWebGL2),
    [state, report] = useState<RendererState>('loading')
  const [failure, fail] = useState(''),
    [notice, say] = useState(''),
    [info, ready] = useState<Info>(),
    [status, show] = useState('')
  const [menu, modal] = useState(''),
    [panel, open] = useState(!island && lab !== 'physics')
  const [stats, measure] = useState(false),
    [metrics, read] = useState<Metrics>()
  const [preferences, save] = useState<Partial<Record<Lab, Options>>>({})
  const o = preferences[lab] ?? defaults(lab)
  const [api] = useState<Controls>({}),
    [audio] = useState(() => new Spatial())
  const [mix, setMix] = useState({ music: 0.55, effects: 0.8, voice: 1 })
  const [adaptive] = useState(() => new Adaptive()),
    [auto, adapt] = useState<Quality>(initial)
  const level = quality === 'Otomatis' ? auto : initial,
    profile = profiles[level]
  const [paused, pause] = useState(false),
    [film, run] = useState<'intro' | 'play' | 'end'>('intro'),
    [time, tick] = useState(0)
  const [attempt, retry] = useState(0),
    [max, maximize] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const playing = cinema && film === 'play' && full,
    intro = cinema && film === 'intro'
  const running = shown && !paused && full && state === 'ready' && !failure
  const enabled = !overlay && !intro && !playing && !failure && state !== 'lost'
  const audible = sound && !muted
  const version = [
    lab,
    o.revision,
    o.material,
    o.shader,
    o.model,
    o.effect,
    o.particle,
    o.safe,
    o.seed,
  ].join('-')
  const option = (v: string, defaultValue: boolean) =>
    v === 'Profil' ? defaultValue : v === 'Aktif'
  const post = !o.safe && option(o.post, profile.post)
  function change(patch: Partial<Options>) {
    save((previous) => ({
      ...previous,
      [lab]: { ...(previous[lab] ?? defaults(lab)), ...patch },
    }))
  }
  function start() {
    pause(false)
    change({ revision: o.revision + 1 })
    tick(0)
    run(full ? 'play' : 'end')
    if (!full) say('Gerak dibatasi. Pulau siap dijelajahi.')
  }
  function skip() {
    tick(cutLength)
    run('end')
    pause(false)
    change({ lens: defaults(lab).lens })
  }
  function go(next: Lab) {
    modal('')
    fail('')
    say('')
    ready(undefined)
    show('')
    read(undefined)
    pause(false)
    run('intro')
    tick(0)
    measure(false)
    open(
      !['environment', 'performance', 'interaction', 'cinematic'].includes(next) &&
        window.innerWidth > 800,
    )
    navigate(
      next === 'cinematic' ? filmPath : next === 'environment' ? base : base + '?lab=' + next,
    )
  }
  function reset() {
    fail('')
    ready(undefined)
    report('loading')
    retry((x) => x + 1)
    capable(supportsWebGL2())
  }
  async function toggleSound() {
    try {
      if (!audible) {
        await audio.unlock()
        usePreferences.setState({ muted: false })
      }
      configure({ sound: !audible })
    } catch {
      audio.dispose()
      configure({ sound: false })
      say('Audio tidak tersedia. Coba aktifkan lagi.')
    }
  }
  async function expand() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await host.current?.requestFullscreen()
    } catch {
      say('Layar penuh tidak tersedia di browser ini.')
    }
  }
  useEffect(() => {
    const update = () => maximize(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', update)
    return () => {
      document.removeEventListener('fullscreenchange', update)
      audio.dispose()
    }
  }, [audio])
  useEffect(() => {
    document.title = pageTitle(cinema ? 'The First Spark' : 'Playground 3D · ' + entry.title)
  }, [cinema, entry])
  useEffect(() => {
    audio.mix(
      audible && shown && !paused && !failure && state === 'ready' ? volume : 0,
      mix,
      island,
    )
  }, [audio, audible, volume, mix, shown, island, paused, failure, state])
  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => say(''), 2600)
    return () => window.clearTimeout(id)
  }, [notice])
  const events: Events = {
    ready,
    change,
    status: show,
    action(action) {
      say(feedback[action])
      if (action === 'island')
        change({ lens: { ...defaults('environment').lens, preset: 'Hero' } })
    },
    error(kind) {
      if (kind === 'shader' && !o.safe) {
        change({ safe: true })
        say('Shader tidak tersedia. Material standar aktif.')
      } else
        fail(
          kind === 'physics'
            ? 'Simulasi fisika belum tersedia.'
            : 'Panggung belum dapat ditampilkan.',
        )
    },
    metrics(m) {
      if (stats || lab === 'performance') read(m)
      if (quality === 'Otomatis' && m.frames > 0 && !playing) {
        const next = adaptive.sample(performance.now(), m.p95, level)
        if (next !== level) {
          adapt(next)
          say('Kualitas disesuaikan ke ' + next + '.')
        }
      }
    },
    progress(t) {
      tick(t)
      if (t >= cutLength) run('end')
    },
  }
  const options = {
    ...o,
    power: (o.power * intensity) / 75,
    density: (o.density * intensity) / 100,
  }
  const problem = !available
    ? 'WebGL 2 tidak tersedia di perangkat ini.'
    : failure || (state === 'error' ? 'Renderer tidak tersedia.' : '')
  const act = (a: Action) => api.act?.(a)
  const prompt = playing ? chapter(time) : intro ? 'Sinematik · 12 detik' : entry.hint
  return (
    <div ref={host} className="studio spark-app" data-film={cinema} data-panel={panel}>
      <header className="studio-top">
        <div className="studio-inner">
          <Link className="studio-brand" to="/dev/design-system">
            <UI.Jewel size={44} />
            {brand.shortName}
          </Link>
          <UI.FloatingNavigation
            label="Studio 3D"
            options={['Playground 3D', 'Sinematik']}
            icons={['blocks', 'play']}
            value={cinema ? 'Sinematik' : 'Playground 3D'}
            onChange={(v) => go(v === 'Sinematik' ? 'cinematic' : 'environment')}
          />
          <div className="studio-tools">
            <UI.IconButton
              label={audible ? 'Matikan suara' : 'Aktifkan suara'}
              icon={audible ? 'audio' : 'mute'}
              onClick={toggleSound}
            />
            <UI.IconButton
              label="Pengaturan pengalaman"
              icon="settings"
              onClick={() => modal('settings')}
            />
            <UI.IconButton
              label={max ? 'Keluar layar penuh' : 'Layar penuh'}
              icon={max ? 'shrink' : 'expand'}
              onClick={expand}
            />
          </div>
        </div>
      </header>
      <main className="spark-main">
        <div className="spark-stage" ref={ref}>
          <div
            className="spark-view"
            role="img"
            aria-label={
              island
                ? 'Pulau terapung dengan air terjun, kristal, gerbang ajaib dan tiga bintang'
                : 'Pratinjau 3D · ' + entry.title
            }
          >
            {!problem && (
              <StageCanvas
                key={attempt}
                level={level}
                state={state}
                report={report}
                playing={running}
                stage={{
                  pixelRatio: dpr(level, window.devicePixelRatio || 1, o.scale),
                  antialias: option(o.aa, profile.msaa),
                  transparent: o.clear,
                }}
              >
                <Driver
                  {...{
                    api,
                    level,
                    post,
                    version,
                    lab,
                    audio,
                    enabled,
                    events,
                    running,
                    options,
                  }}
                  still={!full}
                  film={playing && full}
                />
              </StageCanvas>
            )}
          </div>
          {playing && full && time < 1 && (
            <div className="spark-fade" style={{ opacity: 1 - time }} />
          )}
          <div className="spark-heading">
            <UI.PrimaryButton icon="grid" aria-haspopup="dialog" onClick={() => modal('labs')}>
              {cinema ? 'Semua lab' : 'Lab ' + entry.title}
              <UI.Icon name="down" size={18} />
            </UI.PrimaryButton>
            <h1>{lab === 'environment' || cinema ? 'The First Spark' : entry.title}</h1>
            <p>{prompt}</p>
          </div>
          <div className="spark-tools">
            {island && !playing && !intro && (
              <UI.GlassPanel className="spark-count">
                <UI.Jewel size={35} />
                <strong aria-label="Bintang terkumpul">{Number(status) || 0} / 3</strong>
              </UI.GlassPanel>
            )}
            <UI.Tooltip label="Data renderer">
              <UI.IconButton
                label="Tampilkan performa"
                icon="progress"
                selected={stats || lab === 'performance'}
                onClick={() => measure(!stats)}
              />
            </UI.Tooltip>
            <UI.IconButton
              label={panel ? 'Tutup kontrol' : 'Atur lab'}
              icon="sliders"
              selected={panel}
              onClick={() => open(!panel)}
            />
          </div>
          {(stats || lab === 'performance') && !problem && <Monitor m={metrics} info={info} />}
          {problem ? (
            <UI.GlassPanel className="spark-error">
              <h2>Panggung 3D</h2>
              <p role="alert">{problem}</p>
              <p>{entry.hint} Kamu tetap bisa melihat pilihan lab dan mengubah pengaturan.</p>
              <UI.PrimaryButton onClick={reset} icon="replay">
                Coba lagi
              </UI.PrimaryButton>
              <Link to="/dev/design-system">Kembali ke Studio</Link>
            </UI.GlassPanel>
          ) : !info ? (
            <div className="spark-load">
              <UI.LoadingIndicator>Menyiapkan {entry.title}…</UI.LoadingIndicator>
            </div>
          ) : null}
          {info?.missing && (
            <UI.SecondaryButton className="spark-warning" icon="replay" onClick={reset}>
              Aset cadangan · Coba lagi
            </UI.SecondaryButton>
          )}
          {state === 'lost' && (
            <UI.SecondaryButton className="spark-warning" onClick={reset}>
              Pulihkan panggung
            </UI.SecondaryButton>
          )}
          <div className="spark-lower">
            <div aria-live="polite" className="spark-live">
              {notice && <span>{notice}</span>}
            </div>
            {lab === 'animation' || lab === 'physics' || lab === 'assets' ? (
              <strong className="spark-state">{status}</strong>
            ) : null}
            {!full && (
              <span className="spark-state">Gerak {mode.toLowerCase()} · Pose tetap</span>
            )}
            {!problem && (
              <UI.GlassPanel className="spark-dock">
                {intro ? (
                  <UI.PlayButton disabled={!info} onClick={start}>
                    Mulai sinematik
                  </UI.PlayButton>
                ) : (
                  <>
                    <UI.IconButton
                      label={paused ? 'Lanjutkan' : 'Jeda'}
                      icon={paused ? 'play' : 'pause'}
                      disabled={!full}
                      onClick={() => pause(!paused)}
                    />
                    <UI.IconButton label="Putar ulang" icon="replay" onClick={start} />
                  </>
                )}
                {intro || playing ? (
                  <>
                    {playing && (
                      <UI.ProgressRing
                        value={(100 * time) / cutLength}
                        label="Progres sinematik"
                      />
                    )}
                    <UI.GhostButton onClick={skip}>Lewati</UI.GhostButton>
                  </>
                ) : (
                  <>
                    <i />
                    {island ? (
                      <>
                        <UI.SecondaryButton icon="gem" onClick={() => act('crystal')}>
                          Kristal
                        </UI.SecondaryButton>
                        <UI.PrimaryButton icon="spark" onClick={() => act('portal')}>
                          Gerbang
                        </UI.PrimaryButton>
                        <UI.SecondaryButton
                          icon="star"
                          disabled={status === '3'}
                          onClick={() => act('star')}
                        >
                          Bintang
                        </UI.SecondaryButton>
                      </>
                    ) : lab === 'physics' ? (
                      <>
                        <UI.PrimaryButton onClick={() => act('push')}>
                          Dorong bola
                        </UI.PrimaryButton>
                        <UI.SecondaryButton onClick={() => act('reset')}>
                          Susun ulang
                        </UI.SecondaryButton>
                      </>
                    ) : lab === 'animation' ? (
                      <UI.PrimaryButton icon="spark" onClick={() => act('proxy')}>
                        Rayakan
                      </UI.PrimaryButton>
                    ) : (
                      <UI.PrimaryButton icon="sliders" onClick={() => open(!panel)}>
                        Atur lab
                      </UI.PrimaryButton>
                    )}
                    <i />
                    <UI.IconButton
                      icon="orbit"
                      label="Ganti sudut kamera"
                      onClick={() =>
                        change({
                          lens: {
                            ...defaults(lab).lens,
                            preset:
                              o.lens.preset === entry.camera
                                ? island
                                  ? 'Gerbang'
                                  : 'Seluruh objek'
                                : defaults(lab).lens.preset,
                          },
                        })
                      }
                    />
                  </>
                )}
              </UI.GlassPanel>
            )}
          </div>
        </div>
        {panel && (
          <aside className="spark-panel" aria-label="Kontrol lab">
            <div className="spark-panel-head">
              <h2>{entry.title}</h2>
              <UI.IconButton label="Sembunyikan panel" icon="close" onClick={() => open(false)} />
            </div>
            <Controls3D {...{ lab, o, change, info, level, mix, setMix }} />
            {island && (
              <UI.SecondaryButton icon="island" onClick={() => act('island')}>
                Pilih pulau
              </UI.SecondaryButton>
            )}
            <UI.SecondaryButton
              icon="replay"
              onClick={() => change({ ...defaults(lab), revision: o.revision + 1 })}
            >
              Atur ulang lab
            </UI.SecondaryButton>
          </aside>
        )}
      </main>
      <UI.Modal open={menu === 'labs'} title="Pilih lab" onClose={() => modal('')}>
        <div className="spark-list">
          {labs.map((key) => (
            <UI.SecondaryButton
              key={key}
              icon={scenes[key].icon}
              selected={lab === key}
              onClick={() => go(key)}
            >
              {scenes[key].title}
            </UI.SecondaryButton>
          ))}
        </div>
      </UI.Modal>
      <UI.Drawer
        open={menu === 'settings'}
        title="Pengaturan pengalaman"
        onClose={() => modal('')}
      >
        <div className="lv-stack">
          <Comfort level={level} />
          <UI.Switch label="Audio spasial" checked={audible} onChange={toggleSound} />
          <AudioMix mix={mix} set={setMix} />
          <Link to="/dev/design-system">Kembali ke Studio</Link>
        </div>
      </UI.Drawer>
      {status === '3' && island && (
        <UI.Modal open={true} title="Tiga bintang!" onClose={() => act('reset')}>
          <UI.RewardReveal title="Semua bintang terkumpul" />
          <UI.PrimaryButton onClick={() => act('reset')}>Jelajahi lagi</UI.PrimaryButton>
        </UI.Modal>
      )}
    </div>
  )
}
export default function Playground() {
  return (
    <Experience>
      <PlaygroundShell />
    </Experience>
  )
}
