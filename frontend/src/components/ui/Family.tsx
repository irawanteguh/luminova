import { lazy, Suspense, type ReactNode, useState, useId } from 'react'
import { supportsWebGL2 } from '@/engine/rendering/config'
import { Icon, type Glyph } from './Icon'
import {
  GameCard,
  GlassPanel,
  IconButton,
  PrimaryButton,
  Select,
  LoadingIndicator,
  type Choices,
  type CardProps,
} from './Core'
import { Tabs } from './Navigation'
import { XPBar, type ProgressProps } from './Game'
const Geometry = lazy(() => import('./Geometry'))
export const AvatarFrame = ({ icon = 'avatar', label }: { icon?: Glyph; label: string }) => (
  <span className="lv-avatar">
    <Icon name={icon} label={label} size={35} />
  </span>
)
export function CharacterPreviewContainer({
  angle,
  tone,
  children,
}: {
  children?: ReactNode
  angle: number
  tone: 'magic' | 'mint' | 'coral'
}) {
  if (children) return <figure className="lv-character-preview">{children}</figure>
  return <CrystalPreview angle={angle} tone={tone} />
}
function CrystalPreview({ angle, tone }: { angle: number; tone: 'magic' | 'mint' | 'coral' }) {
  const [canRender] = useState(supportsWebGL2)
  return (
    <figure className="lv-stack">
      <div className="lv-frame lv-center" aria-hidden="true">
        {canRender ? (
          <Suspense fallback={<LoadingIndicator />}>
            <Geometry angle={angle} tone={tone} />
          </Suspense>
        ) : (
          <Icon name="gem" size={84} />
        )}
      </div>
      <figcaption className="lv-meta" aria-live="polite">
        {canRender ? 'Geometri uji 3D' : 'Mode sederhana · WebGL2 tidak tersedia'} · Kristal{' '}
        {{ magic: 'ungu', mint: 'hijau', coral: 'merah muda' }[tone]} · {angle}°. Avatar belum
        tersedia.
      </figcaption>
    </figure>
  )
}
export const CharacterOption = (p: CardProps) => <GameCard icon="avatar" {...p} />
export const WardrobeItem = (p: CardProps) => <GameCard icon="wardrobe" {...p} />
export const CharacterCategoryTab = (p: Choices) => <Tabs {...p} />
export const CharacterRotationControl = ({
  angle,
  onChange,
}: {
  angle: number
  onChange: (v: number) => void
}) => (
  <div className="lv-center">
    <IconButton icon="replay" label="Putar kiri" onClick={() => onChange((angle + 315) % 360)} />
    <IconButton icon="rotate" label="Putar kanan" onClick={() => onChange((angle + 45) % 360)} />
  </div>
)
export const StatisticCard = ({
  label,
  value,
}: {
  label: string
  value: number | string | null
}) => (
  <GlassPanel className="lv-stat" material="solid">
    <span>{label}</span>
    <b>{value ?? 'Belum ada data'}</b>
  </GlassPanel>
)
export const SkillProgress = (p: ProgressProps) => <XPBar {...p} />
export const LearningSummary = ({ children, title }: { children: ReactNode; title: string }) => (
  <GlassPanel className="lv-stack" material="solid">
    <h3>{title}</h3>
    {children}
  </GlassPanel>
)
export const ActivityCard = ({ name, detail }: { name: string; detail: string }) => (
  <GlassPanel material="soft">
    <h4>{name}</h4>
    <p>{detail}</p>
  </GlassPanel>
)
export const ChildSelector = ({ onChange, ...p }: Choices) => (
  <Select {...p} onChange={(e) => onChange(e.target.value)} />
)
export function AccessibleChartContainer({
  title,
  summary,
  children,
}: {
  title: string
  summary: string
  children: ReactNode
}) {
  const id = useId()
  return (
    <figure className="lv-stack" aria-labelledby={id}>
      <figcaption id={id}>
        <strong>{title}</strong> · {summary}
      </figcaption>
      {children}
    </figure>
  )
}
export const ParentalGate = ({ onRequest }: { onRequest?: () => void }) => (
  <GlassPanel material="soft" className="lv-stack">
    <h3>Area orang tua</h3>
    <p>Diperlukan verifikasi orang tua.</p>
    <PrimaryButton icon="lock" disabled={!onRequest} onClick={onRequest}>
      Minta pendampingan
    </PrimaryButton>
  </GlassPanel>
)
