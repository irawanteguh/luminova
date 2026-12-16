import { useEffect, useRef, useState } from 'react'
import { Box, Pause, Play, RotateCcw, Activity, PackageOpen, Check } from 'lucide-react'
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js'
import { AnimatedAsset } from '@/engine/animation/AnimatedAsset'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { loadGlb, release } from '@/engine/rendering/asset'
import { usePreferences } from '@/stores/preferences'
import { token } from '@/design/palette'

type Asset = Awaited<ReturnType<typeof loadGlb>>
function Podium() {
  const [colors] = useState(() =>
    ['magic', 'cloud', 'white', 'sky'].map((k) => token('color-' + k)),
  )
  return (
    <group position={[0, -0.99, 0]}>
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[1.16, 1.08, 0.19, 80]} />
        <meshStandardMaterial color={colors[0]} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[1.13, 1.16, 0.08, 80]} />
        <meshStandardMaterial color={colors[1]} />
      </mesh>
      <mesh position={[0, 0.067, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.94, 0.964, 80]} />
        <meshBasicMaterial color={colors[2]} />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.68, 1]}>
        <circleGeometry args={[0.59, 48]} />
        <meshBasicMaterial color={colors[0]} transparent opacity={0.2} />
      </mesh>
      <mesh position={[0, -0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.135, 0.014, 8, 80]} />
        <meshBasicMaterial color={colors[3]} />
      </mesh>
    </group>
  )
}
export function Preview({
  capable,
  playing,
  reduced,
  paused,
  togglePause,
}: {
  capable: boolean
  playing: boolean
  reduced: boolean
  paused: boolean
  togglePause: () => void
}) {
  const [asset, setAsset] = useState<Asset>()
  const [state, setState] = useState<RendererState>(capable ? 'loading' : 'off')
  const [generation, reload] = useState(0)
  const [mounted, setMounted] = useState(capable)
  const [fps, setFps] = useState<number | null>(null)
  const [error, setError] = useState(false)
  const level = usePreferences((s) => s.level)
  const cleanup = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!mounted) return
    let current: Asset | undefined
    const controller = new AbortController()
    const marker = cleanup.current
    setState('loading')
    setError(false)
    loadGlb('/__smoke/bintang.glb', controller.signal)
      .then((result) => {
        if (controller.signal.aborted) {
          release(result.gltf)
          return
        }
        current = result
        setAsset(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => {
      controller.abort()
      if (current) {
        const counts = release(current.gltf)
        if (marker) marker.dataset.released = JSON.stringify(counts)
      }
    }
  }, [mounted, generation])
  function reset() {
    setAsset(undefined)
    setFps(null)
    setState('loading')
    setMounted(true)
    reload((v) => v + 1)
  }
  function detach() {
    setMounted(false)
    setAsset(undefined)
    setFps(null)
    setState('off')
  }
  const ready = state === 'ready' && asset !== undefined && !error
  const running = ready && playing
  const message = !capable
    ? 'WebGL2 tidak tersedia'
    : error
      ? 'GLB gagal dimuat. Jalankan uji aset.'
      : !mounted
        ? 'Aset dilepas'
        : !asset
          ? 'Memuat bintang.glb…'
          : undefined
  return (
    <section
      className="card preview"
      aria-label="Pratinjau 3D"
      data-renderer={state}
      ref={cleanup}
    >
      <div className="card-title">
        <h2>
          <Box />
          Pratinjau 3D
        </h2>
        <span className="pill fps">
          <Activity size={16} />
          {running ? (fps ?? '…') : '—'} FPS
        </span>
      </div>
      <div className="sky" data-asset-ms={asset?.loadMs}>
        <div className="constellation" aria-hidden="true">
          {Array.from({ length: 32 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 47 + 7) % 98) + '%',
                top: ((i * i * 7 + 11 * i + 12) % 87) + '%',
                width: (i % 4 === 0 ? 11 : 3) + (i % 5) + 'px',
              }}
            />
          ))}
        </div>
        <div className="orbit" aria-hidden="true" />
        {asset && mounted && (
          <StageCanvas
            key={generation}
            state={state}
            level={level}
            report={setState}
            playing={running}
          >
            <Podium />
            <AnimatedAsset
              model={asset.gltf.scene}
              clip={asset.clip}
              playing={running}
              onFps={setFps}
            />
            <OrbitControls
              makeDefault
              enableZoom={false}
              enablePan={false}
              enableDamping={false}
              minPolarAngle={1.1}
              maxPolarAngle={1.45}
              minAzimuthAngle={-0.85}
              maxAzimuthAngle={0.85}
            />
          </StageCanvas>
        )}
        {message && (
          <p role="status" className="overlay">
            {message}
          </p>
        )}
        <span className="render-state">
          <i className={ready ? 'dot' : ''} />
          {ready
            ? 'Renderer aktif'
            : state === 'lost'
              ? 'Terputus'
              : state === 'error' || error
                ? 'Gagal'
                : mounted
                  ? 'Memuat'
                  : 'Nonaktif'}
        </span>
        <div className="scene-tools">
          <button
            type="button"
            aria-label={paused ? 'Putar animasi' : 'Jeda animasi'}
            title={paused ? 'Putar animasi' : 'Jeda animasi'}
            onClick={togglePause}
            disabled={!ready || reduced}
          >
            {paused || reduced ? <Play size={19} /> : <Pause size={19} />}
          </button>
          <button
            type="button"
            aria-label="Muat ulang aset"
            title="Muat ulang aset"
            disabled={!capable}
            onClick={reset}
          >
            <RotateCcw size={19} />
          </button>
        </div>
      </div>
      <div className="asset-line">
        <span className="file-icon">
          <PackageOpen size={22} />
        </span>
        <div className="grow">
          <strong>{asset ? 'bintang.glb' : 'Aset GLB'}</strong>
          <div className="caption">
            {asset
              ? Math.round(asset.bytes / 1024) + ' KiB · ' + asset.loadMs + ' ms'
              : mounted
                ? 'Menunggu aset'
                : 'Belum dimuat'}
          </div>
        </div>
        <div className="clip">
          <span className="clip-label">
            {running ? <Activity size={16} /> : <Check size={16} />}
            {running
              ? 'Berjalan'
              : reduced && ready
                ? 'Gerak dikurangi'
                : ready
                  ? 'Dijeda'
                  : 'Tidak aktif'}
          </span>
          <div className="caption">
            {asset
              ? asset.clip.name + ' · ' + Number(asset.clip.duration.toFixed(2)) + ' dtk'
              : 'Animasi'}
          </div>
        </div>
        <button className="text-button" disabled={!capable} onClick={mounted ? detach : reset}>
          {mounted ? 'Lepas' : 'Muat'}
        </button>
      </div>
    </section>
  )
}
