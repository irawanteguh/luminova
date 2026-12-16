import { useRef, useState, useEffect, useLayoutEffect, type ReactNode } from 'react'
import { animate } from 'motion/react'
import { gsap } from 'gsap'
import { Icon, Jewel } from './Icon'
import {
  PrimaryButton,
  SecondaryButton,
  GameCard,
  WorldCard,
  GlassPanel,
  SuccessFeedback,
  EncouragementFeedback,
  type ButtonProps,
  type CardProps,
} from './Core'
import { type OverlayProps, Modal } from './Overlay'
import { seconds, type World } from '@/design/system'
import { useScene, useOnStage } from '@/engine/animation/experience'
import { rewardSequence } from '@/engine/animation/reward'
import './game.css'
const percent = (v: number) => Math.min(100, Math.max(0, Math.round(v)))
export function StarRating({ value, max = 3 }: { value: number; max?: number }) {
  return (
    <span className="lv-stars" role="img" aria-label={value + ' dari ' + max + ' bintang'}>
      {Array.from({ length: max }, (_, i) =>
        i < value ? <Jewel key={i} size={36} /> : <Icon name="star" size={30} key={i} />,
      )}
    </span>
  )
}
export function CoinCounter({ value }: { value: number }) {
  const span = useRef<HTMLSpanElement>(null)
  const prev = useRef(value)
  const { full, visible, overlay } = useScene()
  useEffect(() => {
    const from = prev.current
    prev.current = value
    if (!span.current) return
    const node = span.current
    if (!full || !visible || overlay || from === value) {
      node.textContent = String(value)
      return
    }
    const control = animate(from, value, {
      duration: seconds('correct'),
      onUpdate: (n) => {
        node.textContent = String(Math.round(n))
      },
    })
    return () => control.stop()
  }, [value, full, visible, overlay])
  return (
    <span className="lv-stars">
      <span data-jump key={value}>
        <Jewel kind="coin" size={35} />
      </span>
      <span ref={span} aria-hidden="true" />
      <span role="status" className="sr-only">
        {value} koin
      </span>
    </span>
  )
}
export type ProgressProps = { value: number; label?: string }
export function XPBar({ value, label = 'XP' }: ProgressProps) {
  return (
    <div
      className="lv-progress"
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent(value)}
    >
      <div className="lv-row lv-spread">
        <span>{label}</span>
        <b>{percent(value)}%</b>
      </div>
      <div className="lv-track">
        <div style={{ transform: 'scaleX(' + percent(value) / 100 + ')' }} />
      </div>
    </div>
  )
}
export function ProgressRing({ value, label = 'Kemajuan' }: ProgressProps) {
  return (
    <span
      className="lv-ring"
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent(value)}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" />
        <circle
          cx="20"
          cy="20"
          r="17"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - percent(value)}
        />
      </svg>
      {percent(value)}%
    </span>
  )
}
export function StageNode({
  stage,
  locked,
  selected,
  onClick,
  ...p
}: ButtonProps & { stage: number }) {
  return (
    <PrimaryButton
      selected={selected}
      locked={locked}
      onClick={onClick}
      className="lv-node"
      aria-label={'Tahap ' + stage + (locked ? ', terkunci' : '')}
      {...p}
    >
      {stage}
    </PrimaryButton>
  )
}
export const LockedStage = ({ stage, reason }: { stage: number; reason: string }) => (
  <span className="lv-stack">
    <StageNode stage={stage} locked title={reason} />
    <span className="lv-meta">{reason}</span>
  </span>
)
export function StagePath({
  count,
  current,
  available,
  ratings,
  onChange,
}: {
  count: number
  current: number
  available: number
  ratings?: ReadonlyArray<number | null>
  onChange: (n: number) => void
}) {
  return (
    <ol className="lv-path" aria-label="Jalur tahap">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <StageNode
            stage={i + 1}
            selected={current === i + 1}
            locked={i + 1 > available}
            onClick={() => onChange(i + 1)}
          />
          {ratings?.[i] != null && <StarRating value={ratings[i]} />}
        </li>
      ))}
    </ol>
  )
}
export function WorldPortal({ world, ...p }: ButtonProps & { world: World }) {
  const { ref, running } = useOnStage<HTMLDivElement>()
  return (
    <div ref={ref} data-still={!running}>
      <WorldCard world={world} {...p}>
        <span className="lv-gateway" data-fx="pulse">
          <Icon name="spark" /> {p.locked ? 'Terkunci' : 'Masuk'}
        </span>
      </WorldCard>
    </div>
  )
}
export const GameInstruction = ({ children }: { children: ReactNode }) => (
  <p data-type="instruction">{children}</p>
)
export const HintButton = ({ children = 'Petunjuk', ...p }: ButtonProps) => (
  <SecondaryButton icon="hint" {...p}>
    {children}
  </SecondaryButton>
)
export const AnswerOption = (p: CardProps) => <GameCard material="solid" {...p} />
export function AnswerFeedback({
  correct,
  hint,
  children,
}: {
  correct: boolean
  hint?: () => void
  children?: ReactNode
}) {
  return (
    <div className="lv-answer" data-correct={correct}>
      {correct ? (
        <SuccessFeedback>
          <Icon name="spark" /> {children ?? 'Hebat! Kamu berhasil!'}
        </SuccessFeedback>
      ) : (
        <EncouragementFeedback>
          {children ?? 'Hampir benar. Ayo coba lagi!'} {hint && <HintButton onClick={hint} />}
        </EncouragementFeedback>
      )}
    </div>
  )
}
export const rewards = {
  star: ['Bintang', 'star'],
  coin: ['Koin', 'coin'],
  xp: ['Pengalaman', 'gem'],
  achievement: ['Pencapaian', 'trophy'],
  trophy: ['Piala', 'trophy'],
  costume: ['Kostum', 'wardrobe'],
  stage: ['Tahap selesai', 'trophy'],
  world: ['Dunia terbuka', 'world'],
} as const
export type Prize = keyof typeof rewards
export function Burst({ children, particles }: { children: ReactNode; particles: number }) {
  return (
    <div className="lv-burst">
      <span data-prize>{children}</span>
      {Array.from({ length: particles }, (_, i) => (
        <span key={i} data-ray>
          <Icon name="spark" size={18} />
        </span>
      ))}
    </div>
  )
}
export function RewardReveal(p: RevealProps) {
  return <Reveal key={p.kind} {...p} />
}
type RevealProps = { kind?: Prize; title?: string; children?: ReactNode }
function Reveal({ kind = 'star', title, children }: RevealProps) {
  const { ref, running } = useOnStage<HTMLDivElement>()
  const { full, intensity, particles } = useScene()
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const [finished, finish] = useState(false)
  const [name, icon] = rewards[kind]
  const major = ['stage', 'world', 'achievement', 'trophy', 'costume'].includes(kind)
  useLayoutEffect(() => {
    const node = ref.current!
    if (!full || finished) return
    const scope = gsap.context(() => {
      timeline.current = rewardSequence(
        gsap.timeline({ paused: true, onComplete: () => finish(true) }),
        node,
        intensity,
        major,
      )
      if (!major) timeline.current.duration(seconds('correct'))
    }, node)
    return () => {
      scope.revert()
      timeline.current = null
    }
  }, [ref, full, intensity, particles, kind, major, finished])
  useEffect(() => {
    timeline.current?.paused(!running)
  }, [running, full, particles, intensity, kind, finished])
  return (
    <div ref={ref} className="lv-center lv-stack lv-reveal">
      <Burst particles={full && !finished ? particles : 0}>
        {icon === 'wardrobe' || icon === 'world' ? (
          <Icon name={icon} size={74} />
        ) : (
          <Jewel kind={icon} size={92} />
        )}
      </Burst>
      <h3 role="status">{title ?? name}</h3>
      {children}
      {major && full && !finished && (
        <SecondaryButton onClick={() => finish(true)}>Lewati animasi</SecondaryButton>
      )}
    </div>
  )
}
export const AchievementUnlock = ({ title }: { title: string }) => (
  <RewardReveal kind="achievement" title={title} />
)
export const GamePauseOverlay = ({ onClose, ...p }: Omit<OverlayProps, 'title' | 'children'>) => (
  <Modal {...p} title="Istirahat sebentar" onClose={onClose}>
    <PrimaryButton icon="play" onClick={onClose}>
      Lanjut bermain
    </PrimaryButton>
  </Modal>
)
export const GameResultPanel = ({
  stars,
  xp,
  coins,
  onContinue,
}: {
  stars: number
  xp: number
  coins: number
  onContinue: () => void
}) => (
  <GlassPanel material="reward" className="lv-stack lv-result">
    <RewardReveal kind="stage" title="Kamu berhasil!" />
    <div className="lv-center">
      <StarRating value={stars} />
      <CoinCounter value={coins} />
    </div>
    <XPBar value={xp} />
    <PrimaryButton onClick={onContinue} icon="forward">
      Lanjut
    </PrimaryButton>
  </GlassPanel>
)
