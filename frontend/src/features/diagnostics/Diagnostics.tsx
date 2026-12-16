import { useState, useEffect } from 'react'
import {
  RefreshCw,
  Monitor,
  Server,
  Database,
  Box,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Palette,
  Star,
  Sparkles,
  CheckCircle2,
  CircleAlert,
  CircleDashed,
  type LucideIcon,
} from 'lucide-react'
import { palette, token } from '@/design/palette'
import { brand, pageTitle } from '@/app/brand'
import { useMotion } from '@/engine/animation/motion'
import { AudioService } from '@/engine/audio/AudioService'
import { quality, supportsWebGL2, type Quality } from '@/engine/rendering/config'
import { usePreferences } from '@/stores/preferences'
import { Preview } from './Preview'
import { useChecks } from './useChecks'
import './diagnostics.css'

function StatusCard({
  icon: Icon,
  title,
  status,
  label,
  tone,
}: {
  icon: LucideIcon
  title: string
  status: number | 'failed' | 'pending'
  label: string
  tone: string
}) {
  const Badge =
    status === 'failed' ? CircleAlert : status === 'pending' ? CircleDashed : CheckCircle2
  return (
    <div className={'card check-card ' + tone}>
      <div className="check-icon">
        <Icon size={23} />
      </div>
      <div>
        <h3>{title}</h3>
        <div className={'check-value ' + (typeof status !== 'number' ? status : '')}>
          <Badge size={15} />
          {status === 'failed' ? 'Tidak tersedia' : status === 'pending' ? 'Memeriksa…' : label}
          {typeof status === 'number' && status >= 0 && (
            <span className="speed">· {Math.round(status)} ms</span>
          )}
        </div>
      </div>
    </div>
  )
}

function AudioControls() {
  const { muted, volume } = usePreferences()
  const [audio] = useState(() => new AudioService())
  const [status, setStatus] = useState('Menunggu interaksi')
  useEffect(() => {
    const hide = () => {
      if (document.hidden) audio.stop()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      audio.dispose()
    }
  }, [audio])
  useEffect(() => {
    audio.mute(muted)
    audio.setVolume('master', volume)
  }, [audio, muted, volume])
  return (
    <div className="sound">
      <div className="flex justify-between items-center">
        <div>
          <strong>Audio</strong>
          <p className="caption" role="status">
            {muted ? 'Dibisukan' : status}
          </p>
        </div>
        <button
          type="button"
          className="soft-button"
          disabled={muted || !volume}
          onClick={() => {
            void audio
              .testFromGesture()
              .then(() => setStatus('Audio aktif'))
              .catch(() => setStatus('Audio diblokir'))
          }}
        >
          <Volume2 size={17} />
          Uji suara
        </button>
      </div>
      <div className="volume">
        <button
          aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
          onClick={() => usePreferences.setState({ muted: !muted })}
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <input
          aria-label="Volume utama"
          type="range"
          min="0"
          max="100"
          value={volume * 100}
          disabled={muted}
          onChange={(e) => usePreferences.setState({ volume: Number(e.target.value) / 100 })}
        />
        <span>{Math.round(volume * 100)}%</span>
      </div>
    </div>
  )
}

function Swatches() {
  const [picked, setPicked] = useState<keyof typeof palette>('magic')
  return (
    <section className="card swatches">
      <div className="card-title">
        <h2>
          <Palette />
          Palet warna
        </h2>
        <span className="caption">10 token</span>
      </div>
      <div className="swatch-list">
        {(Object.keys(palette) as (keyof typeof palette)[]).map((key) => (
          <button
            key={key}
            aria-pressed={picked === key}
            onClick={() => setPicked(key)}
            aria-label={palette[key]}
            title={palette[key]}
          >
            <span style={{ backgroundColor: 'var(--color-' + key + ')' }} />
          </button>
        ))}
      </div>
      <div className="swatch-caption">
        <span>{palette[picked]}</span>
        <code>{token('color-' + picked).toUpperCase()}</code>
      </div>
    </section>
  )
}

export default function Diagnostics() {
  const checks = useChecks()
  const [capable] = useState(supportsWebGL2)
  const [paused, setPaused] = useState(false)
  const { level, reduce } = usePreferences()
  const motion = useMotion(paused, reduce)
  useEffect(() => {
    document.title = pageTitle('Diagnostik sistem')
    return () => {
      document.title = brand.browserTitle
    }
  }, [])
  return (
    <div className="diagnostics" data-reduced={motion.reduced}>
      <header className="topbar">
        <div className="wrap top-inner">
          <div className="brand" title={brand.applicationName}>
            <span aria-hidden="true">
              <Star size={27} fill="var(--color-sun)" stroke="var(--color-sun)" />
              <Sparkles size={13} />
            </span>
            <div>
              {brand.shortName}
              <small>{brand.tagline}</small>
            </div>
          </div>
          <div className="pill local">
            <i className="dot" />
            Development
          </div>
        </div>
      </header>
      <main className="wrap board">
        <div className="intro">
          <div>
            <h1>Diagnostik sistem</h1>
            <p>Periksa koneksi layanan dan uji fitur 3D.</p>
          </div>
          <button disabled={checks.busy} onClick={checks.refresh} className="refresh">
            <RefreshCw className={checks.busy ? 'spin' : ''} size={18} />
            Periksa ulang
          </button>
        </div>
        <section aria-label="Status layanan" className="checks" aria-live="polite">
          <StatusCard title="Frontend" label="Aktif" icon={Monitor} tone="purple" status={-1} />
          <StatusCard
            title="Backend API"
            label="Terhubung"
            icon={Server}
            tone="blue"
            status={checks.backend}
          />
          <StatusCard
            title="Database"
            label="Terhubung"
            icon={Database}
            tone="green"
            status={checks.database}
          />
          <StatusCard
            title="WebGL 2"
            label="Didukung"
            icon={Box}
            tone="orange"
            status={capable ? -1 : 'failed'}
          />
        </section>
        <div className="workspace">
          <Preview
            capable={capable}
            playing={motion.playing}
            reduced={motion.reduced}
            paused={paused}
            togglePause={() => setPaused((p) => !p)}
          />
          <div className="side">
            <section className="card settings">
              <div className="card-title">
                <h2>
                  <SlidersHorizontal />
                  Kontrol engine
                </h2>
              </div>
              <fieldset>
                <legend>Kualitas grafis</legend>
                <div className="segment">
                  {(Object.keys(quality) as Quality[]).map((q) => (
                    <button
                      key={q}
                      aria-pressed={q === level}
                      onClick={() => usePreferences.setState({ level: q })}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="reduce-row">
                <div>
                  <strong>Kurangi gerakan</strong>
                  <p className="caption">
                    {motion.system
                      ? 'Mengikuti sistem'
                      : reduce
                        ? 'Animasi dinonaktifkan'
                        : 'Animasi diizinkan'}
                  </p>
                </div>
                <button
                  role="switch"
                  className="switch"
                  aria-checked={motion.reduced}
                  disabled={motion.system}
                  aria-label="Kurangi gerakan"
                  onClick={() => usePreferences.setState({ reduce: !reduce })}
                >
                  <span />
                </button>
              </div>
              <AudioControls />
            </section>
            <Swatches />
          </div>
        </div>
        <footer>
          <span>Phase 01 · Technical Foundation</span>
          <span>
            {checks.busy
              ? 'Memeriksa layanan…'
              : 'Diperiksa pukul ' + (checks.checked?.toLocaleTimeString('id-ID') ?? '—')}
          </span>
        </footer>
      </main>
    </div>
  )
}
