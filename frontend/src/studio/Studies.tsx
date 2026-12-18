import { useEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { Resources } from '@/engine/scene/resources'
import { rig } from '@/engine/lighting/rig'
import { Director, lens } from '@/engine/camera/Director'
import { Experience } from '@/engine/animation/experience'
import { CharacterRotationControl, LoadingIndicator } from '@/components/ui'
import { Link } from 'react-router'

function Compare({ angle, status }: { angle: number; status: (s: string) => void }) {
  const { scene, invalidate } = useThree()
  const [director] = useState(() => new Director())
  const [camera] = useState(() => ({ ...lens('Seluruh objek'), crane: 0.24, zoom: 1.29 }))
  const [group] = useState(() => new Resources().root)
  useEffect(() => {
    const scope = new Resources(),
      abort = new AbortController()
    scope.root.add(group)
    scene.add(scope.root)
    rig(scope, 4)(
      { look: 'Character Studio', sun: 0.9, ambient: 0.96, shadow: 0, azimuth: -0.7 },
      0,
    )
    const loader = new GLTFLoader()
    Promise.all(
      [0, 1, 2].map(async (i) => {
        const response = await fetch('/__lumi/study-' + i + '.glb', { signal: abort.signal })
        if (!response.ok) throw Error()
        const asset = await loader.parseAsync(await response.arrayBuffer(), '')
        if (abort.signal.aborted) {
          const late = new Resources()
          late.root.add(asset.scene)
          late.dispose()
          return
        }
        asset.scene.position.x = (i - 1) * 1.35
        group.add(asset.scene)
      }),
    )
      .then(() => {
        if (!abort.signal.aborted) {
          status('ready')
          invalidate()
        }
      })
      .catch(() => {
        if (!abort.signal.aborted) status('error')
      })
    return () => {
      abort.abort()
      scope.dispose()
      group.clear()
    }
  }, [group, invalidate, scene, status])
  useEffect(() => {
    invalidate()
  }, [angle, invalidate])
  useFrame(({ gl, size }) => {
    for (const node of group.children) node.rotation.y = (angle * Math.PI) / 180
    camera.zoom = Math.min(1.25, (size.width / size.height) * 0.77)
    gl.render(
      scene,
      director.update(camera, Math.max(1.12, size.width / size.height), 0, 0, true, false),
    )
  }, 1)
  return null
}
export default function Studies() {
  const [angle, turn] = useState(0),
    [state, report] = useState<RendererState>('loading'),
    [status, set] = useState('loading')
  return (
    <Experience>
      <main
        className="lv-wrap lv-stack"
        data-study={status}
        style={{ textAlign: 'center', paddingBlock: '1.1rem' }}
      >
        <h1>Eksplorasi proporsi Lumi</h1>
        <p>Langkah · Orbit · Kuncup</p>
        <div
          style={{
            height: '66dvh',
            background: 'linear-gradient(#c9c7f9,#f6f4ff)',
            borderRadius: 'var(--radius-xl)',
          }}
        >
          <StageCanvas
            state={state}
            report={report}
            level="Tinggi"
            playing={false}
            stage={{
              antialias: true,
              transparent: true,
              pixelRatio: Math.min(2, devicePixelRatio),
            }}
          >
            <Compare angle={angle} status={set} />
          </StageCanvas>
        </div>
        {status === 'loading' && <LoadingIndicator />}
        {status === 'error' && <p role="alert">Jalankan generator studi Lumi.</p>}
        <CharacterRotationControl angle={angle} onChange={turn} />
        <Link to="/dev/character-studio">Kembali ke studio</Link>
      </main>
    </Experience>
  )
}
