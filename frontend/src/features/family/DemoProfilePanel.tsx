import { lazy, Suspense, useState, useRef } from 'react'
import { Icon, ProfileCard } from '@/components/ui'
import CharacterCard from './CharacterCard'
import { compatible, type Design } from './demoProfiles'
import { useScene } from '@/engine/animation/experience'
const Scene = lazy(() => import('../landing/Scene'))
const noop = () => {}
type Props = {
  list: Design[]
  text: (id: string, en: string) => string
  edit: (p?: Design) => void
}
export default function DemoProfiles({ list, text, edit }: Props) {
  const { full } = useScene()
  const [index, advance] = useState(0)
  const [hover, focus] = useState<number | null>(null)
  const [restore, resetPortrait] = useState<number | null>(null)
  const [failed, fail] = useState(false)
  const targets = useRef(new Map<string, HTMLCanvasElement>())
  const wave = full && hover !== null
  const next = list.findIndex((item, i) => i >= index && !!compatible(item))
  const current = wave ? hover : (restore ?? next)
  const profile = list[current]
  const look = profile && compatible(profile)
  return (
    <>
      <section className="lf-cards" aria-label={text('Profil uji', 'Demo profiles')}>
        {list.map((p, i) => (
          <CharacterCard
            key={p.id}
            profile={{ alias: p.alias, avatar: i % 3 }}
            detail={text('Mulai bermain', 'Start playing')}
            text={text}
            onPlay={() => location.assign('/dev/adventure/' + p.id)}
            onEdit={() => edit(p)}
            onGreet={(active) => {
              if (!full || !compatible(p)) return
              if (!active && hover === i) resetPortrait(i)
              focus((prev) => (active ? i : prev === i ? null : prev))
            }}
            portrait={
              failed || !compatible(p) ? (
                <span className="lf-initial">{p.alias.slice(0, 1)}</span>
              ) : (
                <canvas
                  key={p.version}
                  aria-hidden="true"
                  width="384"
                  height="384"
                  ref={(el) => {
                    if (el) targets.current.set(p.id, el)
                    else targets.current.delete(p.id)
                  }}
                />
              )
            }
          />
        ))}
        {list.length < 6 && (
          <ProfileCard
            aria-label={text('Tambah Profil Anak', 'Add Child Profile')}
            title={text('Tambah Profil Anak', 'Add Child Profile')}
            detail={text('Buat karaktermu sendiri', 'Create your own character')}
            art={<Icon name="parents" size={48} />}
            onClick={() => edit()}
          />
        )}
      </section>
      {profile && look && !failed && (
        <div className="lf-render" aria-hidden="true">
          <Suspense fallback={null}>
            <Scene
              level="Sedang"
              look={look}
              place="portrait"
              angle={0}
              cue={{ id: wave ? 1 : 0, clip: wave ? 'Wave' : 'Idle' }}
              intro={false}
              still={!wave}
              running={wave}
              audio={undefined}
              automatic={false}
              done={noop}
              drawn={noop}
              slow={noop}
              failed={() => fail(true)}
              portraitFrame={(source) => {
                const canvas = targets.current.get(profile.id),
                  ctx = canvas?.getContext('2d')
                if (!canvas || !ctx) return
                ctx.clearRect(0, 0, 384, 384)
                ctx.drawImage(source, 0, 0, 384, 384)
                canvas.dataset.look = [look.hair, look.outfit, look.skin].join('-')
                canvas.dataset.pose = wave ? 'wave' : 'idle'
                if (!wave) {
                  if (restore !== null) resetPortrait(null)
                  else advance(current + 1)
                }
              }}
            />
          </Suspense>
        </div>
      )}
    </>
  )
}
