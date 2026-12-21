import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useState, type ReactNode } from 'react'
import { Boundary } from '@/components/Boundary'
import { token } from '@/design/palette'
import { camera, light, quality, renderer, type Quality } from './config'

export type RendererState = 'loading' | 'ready' | 'lost' | 'error' | 'off'
function ContextMonitor({ report }: { report: (state: RendererState) => void }) {
  const canvas = useThree((s) => s.gl.domElement)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const lost = (e: Event) => {
      e.preventDefault()
      report('lost')
    }
    const restored = () => {
      report('ready')
      invalidate()
    }
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    report('ready')
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
    }
  }, [canvas, invalidate, report])
  return null
}

export function StageCanvas({
  children,
  level,
  playing,
  report,
  state,
  stage,
  defaultLights = !stage,
}: {
  children: ReactNode
  level: Quality
  playing: boolean
  report: (s: RendererState) => void
  state: RendererState
  defaultLights?: boolean
  stage?: { pixelRatio: number; antialias: boolean; transparent: boolean }
}) {
  const [colors] = useState(() => [token('light-key'), token('light-rim')])
  const fallback = (
    <p className="overlay" role="alert">
      Renderer tidak tersedia.
    </p>
  )
  return (
    <Boundary fallback={fallback} onError={() => report('error')}>
      <Canvas
        key={stage ? String(stage.antialias) + String(stage.transparent) : 'default'}
        gl={
          stage ? { ...renderer, antialias: stage.antialias, alpha: stage.transparent } : renderer
        }
        dpr={stage?.pixelRatio ?? [1, quality[level]]}
        camera={camera}
        flat
        fallback={fallback}
        resize={{ scroll: false, debounce: { scroll: 0, resize: 0 } }}
        frameloop={playing && state !== 'lost' ? 'always' : 'demand'}
      >
        <ContextMonitor report={report} />
        {defaultLights && (
          <>
            <ambientLight intensity={light.ambient} />
            <directionalLight position={[3, 5, 4]} color={colors[0]} intensity={light.key} />
            <directionalLight position={[-3, 2, -3]} color={colors[1]} intensity={light.rim} />
          </>
        )}
        {children}
      </Canvas>
      {state === 'lost' && (
        <p className="overlay" role="alert">
          Konteks grafis terputus. Menunggu pemulihan…
        </p>
      )}
    </Boundary>
  )
}
