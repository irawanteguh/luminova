import { useState, useRef, useEffect, type ReactNode } from 'react'
import * as UI from '@/components/ui'
import { worlds } from '@/design/system'
import {
  useExperience,
  useScene,
  graphics,
  modes,
  configure,
} from '@/engine/animation/experience'
import { usePreferences } from '@/stores/preferences'
import { brand } from '@/app/brand'

export function MotionSettings({
  quality = true,
  motion = true,
}: {
  quality?: boolean
  motion?: boolean
}) {
  const { mode, quality: setting, intensity } = useExperience()
  const { system, level, mode: resolved, particles } = useScene()
  return (
    <div className="lv-stack">
      {motion && (
        <>
          <UI.Select
            label="Mode gerak"
            value={mode}
            options={modes}
            onChange={(e) => configure({ mode: e.target.value as typeof mode })}
          />
          <p className="lv-meta">
            Gerak aktif · {resolved}
            {system ? ' · Mengikuti batas perangkat' : ''}
          </p>
        </>
      )}
      {quality && (
        <>
          <UI.Select
            label="Kualitas grafis"
            value={setting}
            options={graphics}
            onChange={(e) => configure({ quality: e.target.value as typeof setting })}
          />
          <UI.Slider
            label={'Intensitas efek · ' + intensity + '%'}
            min={0}
            max={100}
            step={5}
            value={intensity}
            onChange={(e) => configure({ intensity: e.target.valueAsNumber })}
          />
          <p className="lv-meta">
            Kualitas aktif · {level} · {particles} partikel per ledakan
          </p>
        </>
      )}
    </div>
  )
}
export function Settings() {
  const { muted, volume } = usePreferences()
  const sound = useExperience((s) => s.sound)
  return (
    <div className="lv-stack">
      <UI.Switch
        label="Suara uji"
        checked={!muted && sound}
        onChange={(e) => {
          configure({ sound: e.target.checked })
          usePreferences.setState({ muted: !e.target.checked })
        }}
      />
      <UI.Slider
        label={'Volume · ' + Math.round(volume * 100) + '%'}
        min={0}
        max={100}
        value={Math.round(volume * 100)}
        onChange={(e) => usePreferences.setState({ volume: e.target.valueAsNumber / 100 })}
      />
      <MotionSettings />
    </div>
  )
}
export function ScreenDemo({ children }: { children: ReactNode }) {
  const element = useRef<HTMLDivElement>(null)
  const [active, set] = useState(false)
  const [error, fail] = useState(false)
  useEffect(() => {
    function changed() {
      set(document.fullscreenElement === element.current)
    }
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])
  async function toggle() {
    try {
      if (active) await document.exitFullscreen()
      else await element.current?.requestFullscreen()
    } catch {
      fail(true)
    }
  }
  return (
    <div ref={element} className="lv-fill lv-stack">
      <div className="lv-row lv-spread">
        <p className="lv-meta">Bidang adaptif · Potret dan lanskap</p>
        <UI.SecondaryButton
          icon={active ? 'shrink' : 'expand'}
          onClick={toggle}
          disabled={!document.fullscreenEnabled}
        >
          {active ? 'Keluar layar penuh' : 'Layar penuh'}
        </UI.SecondaryButton>
      </div>
      {error && <UI.InlineFeedback>Layar penuh tidak didukung di sini.</UI.InlineFeedback>}
      {children}
    </div>
  )
}
export function HudDemo({ back, children }: { back?: () => void; children?: ReactNode }) {
  const [panel, open] = useState('')
  return (
    <div className="lv-stack">
      <UI.TopHUD
        avatar={<UI.AvatarFrame label="Profil Bintang" icon="star" />}
        world={worlds[0][0]}
        stage="Tahap 2"
        progress={<UI.XPBar value={60} label="Perjalanan" />}
        stats={
          <>
            <UI.StarRating value={2} />
            <UI.CoinCounter value={12} />
          </>
        }
        onPause={() => open('pause')}
        onHelp={() => open('help')}
        onBack={back ?? (() => open('world'))}
      />
      {children}
      <UI.GamePauseOverlay open={panel === 'pause'} onClose={() => open('')} />
      <UI.Modal
        title={panel === 'help' ? 'Bantuan' : 'Peta dunia'}
        open={panel === 'help' || panel === 'world'}
        onClose={() => open('')}
      >
        {panel === 'help' ? (
          <p>Pilih satu benda. Ketuk tanda lampu untuk melihat petunjuk.</p>
        ) : (
          <UI.WorldButton world={worlds[0]} onClick={() => open('')} />
        )}
      </UI.Modal>
    </div>
  )
}
export function StageDemo({ enter }: { enter?: () => void }) {
  const [stage, set] = useState(2)
  return (
    <UI.FloatingPanel className="lv-stack studio-path">
      <UI.StagePath ratings={[3, 2]} count={5} available={3} current={stage} onChange={set} />
      <div className="lv-center">
        <UI.GameInstruction>Tahap {stage}</UI.GameInstruction>
        {enter && <UI.PlayButton onClick={enter} />}
      </div>
      <p className="lv-meta">Selesaikan tahap 3 untuk membuka tahap berikutnya.</p>
    </UI.FloatingPanel>
  )
}
export function LearningDemo() {
  const [answer, set] = useState('')
  const [hint, tell] = useState(false)
  const { play } = useScene()
  const samples = [
    ['Koin', 'coin'],
    ['Bintang', 'star'],
    ['Piala', 'trophy'],
  ] as const
  return (
    <UI.GlassPanel material="solid" className="lv-stack">
      <div className="lv-row lv-spread">
        <UI.GameInstruction>Mana yang sama?</UI.GameInstruction>
        <UI.HintButton onClick={() => tell(!hint)} />
      </div>
      <div className="lv-center">
        <UI.Jewel kind="star" size={86} label="Contoh bintang" />
      </div>
      {hint && <UI.InlineFeedback>Cari bentuk dengan lima ujung.</UI.InlineFeedback>}
      <div className="lv-grid lv-answers">
        {samples.map(([title, kind]) => (
          <UI.AnswerOption
            key={kind}
            title={title}
            art={<UI.Jewel kind={kind} size={64} />}
            cue={kind === 'star' ? 'correct' : 'encourage'}
            selected={answer === kind}
            onClick={() => {
              set(kind)
              tell(false)
            }}
          />
        ))}
      </div>
      {answer && (
        <UI.AnswerFeedback
          key={answer}
          correct={answer === 'star'}
          hint={() => {
            tell(true)
            play('encourage')
          }}
        />
      )}
    </UI.GlassPanel>
  )
}
export function WorldDemo({ enter }: { enter?: () => void }) {
  const [current, set] = useState('')
  return (
    <div className="lv-stack">
      <div className="lv-grid lv-worlds">
        {worlds.map((w) => (
          <UI.WorldPortal
            key={w[0]}
            world={w}
            selected={current === w[0]}
            onClick={() => {
              set(w[0])
              enter?.()
            }}
          />
        ))}
      </div>
      {current && !enter && <UI.InlineFeedback>{current} dipilih</UI.InlineFeedback>}
    </div>
  )
}
export function CharacterDemo() {
  const [angle, rotate] = useState(0)
  const [category, set] = useState('Warna')
  const [tone, choose] = useState<'magic' | 'mint' | 'coral'>('magic')
  const [wear, select] = useState('Jubah')
  return (
    <div className="lv-grid">
      <UI.GlassCard>
        <UI.CharacterPreviewContainer angle={angle} tone={tone} />
        <UI.CharacterRotationControl angle={angle} onChange={rotate} />
      </UI.GlassCard>
      <div className="lv-stack">
        <UI.CharacterCategoryTab
          label="Kategori karakter"
          options={['Warna', 'Kostum']}
          value={category}
          onChange={set}
        />
        {category === 'Warna' ? (
          <div className="lv-grid lv-choices">
            {(['magic', 'mint', 'coral'] as const).map((k, i) => (
              <UI.CharacterOption
                title={['Ungu', 'Mint', 'Koral'][i]!}
                key={k}
                art={
                  <span className="studio-dot" style={{ background: 'var(--color-' + k + ')' }} />
                }
                selected={tone === k}
                onClick={() => choose(k)}
              />
            ))}
          </div>
        ) : (
          <>
            <div className="lv-grid">
              {['Jubah', 'Kaus'].map((n) => (
                <UI.WardrobeItem
                  key={n}
                  title={n}
                  selected={wear === n}
                  onClick={() => select(n)}
                />
              ))}
            </div>
            <p className="lv-meta">Contoh pilihan saja. Geometri uji belum memakai kostum.</p>
          </>
        )}
      </div>
    </div>
  )
}
export function ParentDemo() {
  const [name, set] = useState('Bintang')
  const [tab, choose] = useState('Ringkasan')
  const [gate, show] = useState(false)
  const a = name === 'Bintang'
  return (
    <div className="lv-stack">
      <div className="lv-row lv-spread">
        <UI.ParentNavigation
          label="Menu pendamping"
          options={['Ringkasan', 'Aktivitas']}
          value={tab}
          onChange={choose}
        />
        <UI.ChildSelector
          label="Profil contoh"
          options={['Bintang', 'Awan']}
          value={name}
          onChange={set}
        />
      </div>
      {tab === 'Ringkasan' ? (
        <>
          <div className="lv-grid">
            <UI.StatisticCard label="Waktu bermain" value={a ? '8 menit' : '5 menit'} />
            <UI.StatisticCard label="Aktivitas selesai" value={a ? 3 : 2} />
          </div>
          <UI.LearningSummary title={'Kegiatan ' + name}>
            <UI.AccessibleChartContainer
              title="Progres contoh"
              summary={a ? '3 dari 4 pasangan' : '2 dari 4 pasangan'}
            >
              <UI.SkillProgress label="Mencocokkan bentuk" value={a ? 75 : 50} />
            </UI.AccessibleChartContainer>
          </UI.LearningSummary>
        </>
      ) : (
        <UI.ActivityCard
          name="Jembatan Bentuk"
          detail={name + ' mencoba ' + (a ? 'tiga' : 'dua') + ' pasangan bentuk.'}
        />
      )}
      <UI.ParentalGate onRequest={() => show(true)} />
      <UI.Dialog title={brand.ecosystem.parents} open={gate} onClose={() => show(false)}>
        <p>Pratinjau saja. Verifikasi belum tersedia.</p>
      </UI.Dialog>
    </div>
  )
}
export function PrizeDemo() {
  const [kind, set] = useState<UI.Prize>('star')
  const [run, replay] = useState(0)
  const [coins, add] = useState(12)
  const { play } = useScene()
  return (
    <div className="lv-grid">
      <UI.GlassPanel material="reward">
        <UI.RewardReveal key={kind + run} kind={kind} />
        <div className="lv-center">
          <UI.CoinCounter value={coins} />
          <UI.StarRating value={3} />
        </div>
        <UI.XPBar value={Math.min(100, coins * 4)} />
      </UI.GlassPanel>
      <div className="lv-stack">
        <UI.Select
          label="Presentasi hadiah"
          options={Object.values(UI.rewards).map((r) => r[0])}
          value={UI.rewards[kind][0]}
          onChange={(e) => {
            const next = (Object.keys(UI.rewards) as UI.Prize[]).find(
              (k) => UI.rewards[k][0] === e.target.value,
            )!
            set(next)
            play(next === 'world' ? 'world' : next === 'achievement' ? 'achievement' : 'reward')
          }}
        />
        <UI.RewardButton
          onClick={() => {
            replay(run + 1)
            add(coins + 1)
          }}
        >
          Putar ulang
        </UI.RewardButton>
        <UI.AchievementUnlock title="Penjelajah warna" />
      </div>
    </div>
  )
}
