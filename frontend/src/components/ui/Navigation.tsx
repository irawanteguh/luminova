import { useState, useRef, type ReactNode } from 'react'
import {
  GhostButton,
  IconButton,
  BackButton,
  GlassPanel,
  WorldButton,
  type Choices,
  type ButtonProps,
} from './Core'
import { Icon, type Glyph } from './Icon'
import { worlds } from '@/design/system'
import { useExperience, configure } from '@/engine/animation/experience'
import { usePreferences } from '@/stores/preferences'
import './nav.css'
type NavigationProps = Choices & { icons?: readonly Glyph[] }
export function FloatingNavigation({
  label,
  options,
  value,
  onChange,
  icons,
  disabled,
}: NavigationProps) {
  return (
    <nav className="lv-nav" aria-label={label}>
      {options.map((v, i) => (
        <GhostButton
          disabled={disabled}
          icon={icons?.[i]}
          key={v}
          aria-current={value === v ? 'page' : undefined}
          cue="navigate"
          onClick={() => onChange(v)}
        >
          {v}
        </GhostButton>
      ))}
    </nav>
  )
}
export const BottomNavigation = (p: NavigationProps) => (
  <div className="lv-bottom">
    <FloatingNavigation {...p} />
  </div>
)
export const ParentNavigation = (p: NavigationProps) => (
  <div className="lv-parent-nav">
    <FloatingNavigation {...p} />
  </div>
)
export const BackNavigation = (p: ButtonProps) => (
  <nav aria-label="Kembali">
    <BackButton {...p} />
  </nav>
)
export const WorldNavigation = ({
  value,
  onChange,
}: {
  value: string
  onChange: (name: string) => void
}) => (
  <nav className="lv-row" aria-label="Pilih dunia">
    {worlds.map((w) => (
      <WorldButton
        key={w[0]}
        world={w}
        selected={w[0] === value}
        onClick={() => onChange(w[0])}
      />
    ))}
  </nav>
)
export function Breadcrumb({
  items,
  onChange,
}: {
  items: string[]
  onChange: (i: number) => void
}) {
  return (
    <nav aria-label="Jejak">
      <ol className="lv-row">
        {items.map((v, i) => (
          <li key={v}>
            {i !== 0 && <Icon name="next" size={18} />}
            {i === items.length - 1 ? (
              <span aria-current="page">{v}</span>
            ) : (
              <GhostButton onClick={() => onChange(i)}>{v}</GhostButton>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
export function Tabs({ label, options, value, onChange, icons, disabled }: NavigationProps) {
  const group = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={group}
      className="lv-tabs"
      role="group"
      aria-label={label}
      onKeyDown={(e) => {
        const offset = ['ArrowRight', 'ArrowDown'].includes(e.key)
          ? 1
          : ['ArrowLeft', 'ArrowUp'].includes(e.key)
            ? -1
            : 0
        if (!offset && !['Home', 'End'].includes(e.key)) return
        e.preventDefault()
        const next =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? options.length - 1
              : (options.indexOf(value) + offset + options.length) % options.length
        group.current?.querySelectorAll('button')[next]?.focus()
        onChange(options[next]!)
      }}
    >
      {options.map((v, i) => (
        <GhostButton
          key={v}
          disabled={disabled}
          selected={v === value}
          cue="select"
          icon={icons?.[i]}
          onClick={() => onChange(v)}
        >
          {v}
        </GhostButton>
      ))}
    </div>
  )
}
export function SoundButton() {
  const sound = useExperience((s) => s.sound)
  const muted = usePreferences((s) => s.muted)
  const audible = sound && !muted
  return (
    <IconButton
      label={audible ? 'Matikan suara' : 'Aktifkan suara'}
      icon={audible ? 'audio' : 'mute'}
      onClick={() => {
        usePreferences.setState({ muted: audible })
        configure({ sound: !audible })
      }}
    />
  )
}
export function TopHUD({
  world,
  stage,
  avatar,
  progress,
  stats,
  onPause,
  onHelp,
  onBack,
}: {
  world: string
  stage: string
  avatar?: ReactNode
  progress?: ReactNode
  stats?: ReactNode
  onPause: () => void
  onHelp: () => void
  onBack: () => void
}) {
  const [more, set] = useState(false)
  return (
    <GlassPanel material="elevated" className="lv-hud">
      <div className="lv-row lv-head">
        <IconButton label="Kembali ke dunia" icon="back" onClick={onBack} />
        {avatar}
        <div>
          <strong>{world}</strong>
          <p className="lv-meta">{stage}</p>
        </div>
      </div>
      <div className="lv-meter">{progress}</div>
      <div className="lv-row lv-hud-actions">
        {stats && (
          <IconButton
            label="Statistik"
            icon="progress"
            aria-expanded={more}
            onClick={() => set(!more)}
          />
        )}
        <SoundButton />
        <IconButton label="Bantuan" icon="help" onClick={onHelp} />
        <IconButton label="Jeda" icon="pause" onClick={onPause} />
      </div>
      {more && <div className="lv-center lv-stats">{stats}</div>}
    </GlassPanel>
  )
}
