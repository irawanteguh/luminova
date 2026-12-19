import { useEffect, useState } from 'react'
import { useExperience, useOnStage, useScene } from '@/engine/animation/experience'
import { LumiScene, type Handle } from '@/engine/character/LumiScene'
import type { Controls } from '@/engine/character/studioControls'
import type { Catalog, Lumi } from '@/engine/character/config'
import { supportsWebGL2, type Quality } from '@/engine/rendering/config'
import { Adaptive } from '@/engine/rendering/profiles'
import { StageCanvas, type RendererState } from '@/engine/rendering/StageCanvas'
import { Spatial } from '@/engine/audio/Spatial'
import { cast, folder, motions } from '@/features/landing/stage'
import { SecondaryButton } from '@/components/ui'

const noop = () => {}

export default function Preview({
  avatar,
  controls,
  change,
  reduced,
  lang,
}: {
  avatar: Lumi
  controls: Controls
  change: (v: Partial<Controls>) => void
  reduced: boolean
  lang: string
}) {
  const { level: initial, full, overlay } = useScene()
  const automatic = useExperience((settings) => settings.quality === 'Otomatis')
  const { ref, running } = useOnStage<HTMLDivElement>()
  const [level, setLevel] = useState<Quality>(() =>
    matchMedia('(pointer: coarse)').matches
      ? 'Rendah'
      : automatic && initial === 'Tinggi'
        ? 'Sedang'
        : initial,
  )
  const [adaptive] = useState(() => new Adaptive())
  const [state, update] = useState<RendererState>('loading')
  const [can, setCan] = useState(supportsWebGL2)
  const [book, setBook] = useState<Catalog>()
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  const [spatial] = useState(() => new Spatial())
  const [handle] = useState<Handle>({})
  const en = lang === 'en'

  useEffect(() => {
    if (!can) return
    const controller = new AbortController()
    void cast(controller.signal)
      .then((book) => {
        if (!controller.signal.aborted) setBook(book)
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true)
      })
    return () => controller.abort()
  }, [attempt, can])
  useEffect(() => () => spatial.dispose(), [spatial])

  const fallback = failed || !can || state === 'off' || state === 'error' || state === 'lost'
  return (
    <>
      <div
        ref={ref}
        className="la-avatar-screen"
        aria-label={en ? 'Lumi preview' : 'Pratinjau Lumi'}
      >
        {can && book && state !== 'error' && state !== 'off' && (
          <StageCanvas
            key={attempt}
            level={level}
            report={update}
            state={state}
            playing={running && full && !reduced && !fallback}
          >
            <LumiScene
              assetFolder={folder}
              requiredClips={motions}
              catalog={book}
              level={level}
              config={avatar}
              controls={controls}
              active={running && full && !reduced && !fallback}
              still={!full || reduced}
              film={false}
              blocked={overlay || fallback}
              density={0.25}
              spatial={spatial}
              handle={handle}
              change={change}
              ready={() => fail(false)}
              pending={noop}
              failed={() => fail(true)}
              progress={noop}
              state={noop}
              feedback={noop}
              monitor={(metric) => {
                if (automatic && full && !reduced)
                  setLevel((old) => adaptive.sample(performance.now(), metric.p95, old))
              }}
            />
          </StageCanvas>
        )}
        {(fallback || !book) && (
          <img
            alt={en ? 'Lumi reference illustration' : 'Ilustrasi referensi Lumi'}
            src="/adventure/portrait-0.webp"
            width="400"
            height="400"
          />
        )}
      </div>
      {fallback && (
        <div className="la-avatar-row">
          <p role="status">
            {en
              ? '3D preview unavailable. You can still customize your character.'
              : 'Pratinjau 3D sedang tidak tersedia. Pilihan karakter tetap dapat diubah.'}
          </p>
          <SecondaryButton
            onClick={() => {
              setCan(supportsWebGL2())
              update('loading')
              fail(false)
              retry((n) => n + 1)
            }}
          >
            {en ? 'Retry 3D preview' : 'Coba lagi pratinjau 3D'}
          </SecondaryButton>
        </div>
      )}
    </>
  )
}
