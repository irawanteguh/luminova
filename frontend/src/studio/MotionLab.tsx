import { useRef, useState, useLayoutEffect, useEffect } from 'react'
import { gsap } from 'gsap'
import * as UI from '@/components/ui'
import { useOnStage, useScene, pageEffects, type PageEffect } from '@/engine/animation/experience'
import { demos, choreograph, type Demo } from '@/engine/animation/choreography'
import { MotionSettings } from './Demos'
import { PreviewLabel } from './Shared'
import './lab.css'
function Subject({ demo, effect }: { demo: Demo; effect: PageEffect }) {
  const { particles } = useScene()
  const key = demo[0]
  const jewels = (['star', 'coin', 'trophy'] as const).map((n) => (
    <span key={n} data-part>
      <UI.Jewel kind={n} size={58} />
    </span>
  ))
  switch (key) {
    case 'press':
      return (
        <span className="lv-btn" data-kind="play">
          <UI.Icon name="play" /> Main
        </span>
      )
    case 'card':
      return (
        <UI.GlassPanel material="reward" className="lv-stack">
          <span className="lv-badge" data-part>
            <UI.Icon name="check" />
          </span>
          <UI.Jewel size={70} />
          Bintang
        </UI.GlassPanel>
      )
    case 'nav':
      return (
        <UI.FloatingPanel className="lv-center">
          {(['home', 'adventure', 'avatar'] as const).map((n) => (
            <span data-part key={n}>
              <UI.Icon name={n} size={32} />
            </span>
          ))}
        </UI.FloatingPanel>
      )
    case 'stagger':
      return <div className="lv-center">{jewels}</div>
    case 'modal':
    case 'blur':
      return (
        <UI.GlassPanel material="elevated">
          <UI.Jewel size={58} />
          <h3>Jeda sejenak</h3>
        </UI.GlassPanel>
      )
    case 'page':
      return (
        <UI.GlassPanel material="solid">
          <UI.Icon name="island" size={48} />
          <h3>Number Island</h3>
          {effect === 'glass' && <i className="lv-veil" data-part />}
        </UI.GlassPanel>
      )
    case 'shared':
      return <UI.Jewel size={56} />
    case 'loading':
      return <UI.Icon name="loading" size={70} />
    case 'progress':
      return (
        <UI.GlassPanel>
          <h3>75 XP</h3>
          <div className="lv-track">
            <div data-part />
          </div>
        </UI.GlassPanel>
      )
    case 'coin':
      return <UI.Jewel kind="coin" size={100} />
    case 'star':
    case 'achievement':
    case 'burst':
      return (
        <UI.Burst particles={particles}>
          <UI.Jewel
            size={100}
            kind={key === 'star' ? 'star' : key === 'burst' ? 'gem' : 'trophy'}
          />
        </UI.Burst>
      )
    case 'portal':
      return (
        <span className="lab-portal">
          <span data-part>
            <UI.Icon name="spark" size={62} />
          </span>
        </span>
      )
    case 'correct':
      return (
        <UI.SuccessFeedback>
          <span data-part>
            <UI.Icon name="spark" />
          </span>{' '}
          Hebat! Kamu berhasil!
        </UI.SuccessFeedback>
      )
    case 'retry':
      return <UI.EncouragementFeedback>Ayo coba lagi!</UI.EncouragementFeedback>
    case 'ambient':
      return <UI.Jewel size={100} kind="gem" />
  }
}
export default function MotionLab() {
  const [index, select] = useState(0)
  const demo = demos[index]!
  const [effect, transition] = useState<PageEffect>('slide')
  const [speed, rate] = useState(1)
  const [paused, pause] = useState(false)
  const [replay, reset] = useState(0)
  const { mode, level, full, intensity, particles } = useScene()
  const { ref, running } = useOnStage<HTMLDivElement>()
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const playing = running && !paused && mode !== 'Minimal'
  useLayoutEffect(() => {
    const node = ref.current!
    if (mode === 'Minimal') return
    const scope = gsap.context(() => {
      timeline.current = choreograph(node, demo, intensity, level === 'Rendah', effect, !full)
    }, node)
    return () => {
      scope.revert()
      timeline.current = null
    }
  }, [ref, demo, intensity, level, effect, full, mode, replay, particles])
  useEffect(() => {
    timeline.current?.timeScale(speed).paused(!playing)
  }, [playing, speed, index, effect, mode, replay, intensity, level, particles])
  function switchDemo(i: number) {
    select(i)
    pause(false)
    reset((v) => v + 1)
  }
  return (
    <div className="lv-wrap studio-space lv-stack">
      <PreviewLabel />
      <h1>Lab Gerak</h1>
      <div className="lab-grid">
        <div className="lv-stack">
          <div
            className="lab-stage studio-art"
            ref={ref}
            data-playing={playing}
            data-demo={demo[0]}
            data-speed={speed}
          >
            {['blur', 'modal'].includes(demo[0]) && <div data-curtain />}
            <div data-subject key={demo[0] + effect} aria-hidden="true">
              <Subject demo={demo} effect={effect} />
              {['ambient', 'coin', 'shared'].includes(demo[0]) &&
                Array.from({ length: particles }, (_, i) => (
                  <span key={i} data-trail style={{ left: i * 10 + '%' }}>
                    <UI.Icon name="spark" size={13} />
                  </span>
                ))}
            </div>
          </div>
          <div className="lv-row lv-spread">
            <h2>{demo[1]}</h2>
            <div className="lv-row">
              <UI.IconButton
                label="Putar"
                icon="play"
                disabled={playing || mode === 'Minimal'}
                onClick={() => pause(false)}
              />
              <UI.IconButton
                label="Jeda"
                icon="pause"
                disabled={!playing}
                onClick={() => pause(true)}
              />
              <UI.IconButton
                label="Ulangi"
                icon="replay"
                disabled={mode === 'Minimal'}
                onClick={() => switchDemo(index)}
              />
            </div>
          </div>
          {mode !== 'Penuh' && (
            <UI.InlineFeedback>
              {mode === 'Minimal'
                ? 'Pose akhir tanpa animasi.'
                : 'Hanya perubahan opasitas lembut.'}
            </UI.InlineFeedback>
          )}
          <UI.Select
            label="Demo gerak"
            options={demos.map((d) => d[1])}
            value={demo[1]}
            onChange={(e) => switchDemo(e.target.selectedIndex)}
          />
          {demo[0] === 'page' && (
            <UI.Select
              label="Transisi"
              value={effect}
              options={Object.keys(pageEffects)}
              onChange={(e) => transition(e.target.value as PageEffect)}
            />
          )}
        </div>
        <UI.FloatingPanel className="lv-stack">
          <h2>Pengaturan</h2>
          <UI.Slider
            min={0.25}
            max={2}
            step={0.25}
            label={'Kecepatan · ' + speed + '×'}
            value={speed}
            onChange={(e) => rate(e.target.valueAsNumber)}
          />
          <MotionSettings />
        </UI.FloatingPanel>
      </div>
      <div className="lab-list">
        {demos.map((d, i) => (
          <UI.SecondaryButton
            key={d[0]}
            selected={i === index}
            onClick={() => {
              switchDemo(i)
              ref.current?.scrollIntoView({ block: 'center' })
            }}
          >
            {d[1]}
          </UI.SecondaryButton>
        ))}
      </div>
    </div>
  )
}
