import { useState } from 'react'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { useScene } from '@/engine/animation/experience'
import { token } from '@/design/palette'
export default function Geometry({ angle, tone }: { angle: number; tone: string }) {
  const [state, set] = useState<RendererState>('loading')
  const { level } = useScene()
  return (
    <StageCanvas state={state} report={set} level={level} playing={false}>
      <group rotation={[0.15, (angle * Math.PI) / 180, 0.15]}>
        <mesh>
          <icosahedronGeometry args={[1.12, 0]} />
          <meshStandardMaterial color={token('color-' + tone)} roughness={0.45} flatShading />
        </mesh>
        <mesh rotation={[1.2, 0.4, 0.2]}>
          <torusGeometry args={[1.35, 0.054, 10, 48]} />
          <meshStandardMaterial color={token('color-sun')} />
        </mesh>
        <mesh position={[1.15, 0.34, -0.53]}>
          <sphereGeometry args={[0.22, 24, 16]} />
          <meshStandardMaterial color={token('color-peach')} />
        </mesh>
      </group>
    </StageCanvas>
  )
}
