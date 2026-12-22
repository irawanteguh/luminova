import { useLayoutEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useOnStage, useScene } from '@/engine/animation/experience'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { supportsWebGL2, type Quality } from '@/engine/rendering/config'
import { dpr } from '@/engine/rendering/profiles'
import { Meter } from '@/engine/performance/Meter'
import { picnicScene, type PicnicAction } from './picnicScene'

type Props = PicnicAction & { layout: string; active: boolean }

function View({ layout, level, active, ...action }: Props & { level: Quality }) {
  const { gl, invalidate } = useThree()
  const board = useRef<ReturnType<typeof picnicScene> | null>(null)
  const time = useRef(0)
  const [meter] = useState(() => new Meter())
  useLayoutEffect(() => {
    const canvas = gl.domElement
    const stage = picnicScene(canvas, invalidate, level === 'Rendah')
    board.current = stage
    invalidate()
    return () => {
      stage.dispose()
      board.current = null
      delete canvas.dataset.picnic
    }
  }, [layout, gl, invalidate, level])
  useLayoutEffect(() => invalidate())
  useFrame((_, delta) => {
    const stage = board.current
    if (!stage) return
    if (active) time.current += Math.min(delta, 0.05)
    stage.update(time.current, action)
    gl.render(stage.scene, stage.camera)
    const data = gl.domElement.dataset
    if (!data.picnic) data.picnic = 'ready'
    const sample = meter.sample(gl, active, 0, 0, level)
    if (sample) data.metrics = JSON.stringify(sample)
  }, 1)
  return null
}

export default function PicnicScene(props: Props) {
  const { ref, running } = useOnStage<HTMLDivElement>()
  const { level: quality } = useScene()
  const [supported] = useState(supportsWebGL2)
  const [state, report] = useState<RendererState>('loading')
  const level = matchMedia('(pointer: coarse)').matches ? 'Rendah' : quality
  const active = props.active && running
  if (!supported || state === 'error') return null
  return (
    <div className="ap-scenery" ref={ref} aria-hidden="true" data-state={state}>
      <StageCanvas
        stage={{
          pixelRatio: Math.max(1, Math.min(1.5, dpr(level, devicePixelRatio, 1))),
          antialias: true,
          transparent: false,
        }}
        playing={active}
        report={report}
        state={state}
        level={level}
      >
        <View {...props} level={level} active={active} />
      </StageCanvas>
    </div>
  )
}
