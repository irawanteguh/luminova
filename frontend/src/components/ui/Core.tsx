import { useId, useState, useEffect, type ReactNode, type ComponentPropsWithoutRef } from 'react'
import { motion, LayoutGroup } from 'motion/react'
import { useScene, type Cue } from '@/engine/animation/experience'
import { worldStyle, type World, type Material } from '@/design/system'
import { Icon, Jewel, type Glyph } from './Icon'
import './core.css'
export type ButtonProps = React.ComponentPropsWithRef<'button'> & {
  icon?: Glyph
  loading?: boolean
  locked?: boolean
  selected?: boolean
  status?: 'success' | 'error'
  cue?: Cue
}
type Variant = 'primary' | 'secondary' | 'ghost' | 'icon' | 'float' | 'play' | 'world' | 'reward'
function Action({
  variant = 'secondary',
  cue = 'press',
  icon,
  selected,
  status,
  locked,
  loading,
  children,
  disabled,
  className = '',
  onClick,
  type = 'button',
  ...rest
}: ButtonProps & { variant?: Variant }) {
  const { play } = useScene()
  const glyph = loading
    ? 'loading'
    : locked
      ? 'lock'
      : status === 'success'
        ? 'check'
        : status === 'error'
          ? 'error'
          : icon
  return (
    <button
      {...rest}
      type={type}
      className={'lv-btn ' + className}
      data-kind={variant}
      data-status={status}
      disabled={disabled || locked || loading}
      aria-busy={loading || undefined}
      aria-pressed={selected}
      onClick={(event) => {
        play(cue)
        onClick?.(event)
      }}
    >
      {glyph && (
        <span data-fx={loading ? 'spin' : undefined}>
          <Icon name={glyph} size={variant === 'play' ? 28 : 23} />
        </span>
      )}
      {children}
      {locked && <span className="sr-only">Terkunci</span>}
      {loading && <span className="sr-only">Memuat</span>}
    </button>
  )
}
export const PrimaryButton = (p: ButtonProps) => <Action variant="primary" {...p} />
export const SecondaryButton = (p: ButtonProps) => <Action {...p} />
export const GhostButton = (p: ButtonProps) => <Action variant="ghost" {...p} />
type NamedButton = ButtonProps & { label: string; icon: Glyph }
export const IconButton = ({ label, ...p }: NamedButton) => (
  <Action variant="icon" aria-label={label} title={label} {...p} />
)
export const FloatingActionButton = ({ label, ...p }: NamedButton) => (
  <Action variant="float" aria-label={label} title={label} {...p} />
)
export const PlayButton = ({ children = 'Main', ...p }: ButtonProps) => (
  <Action variant="play" icon="play" {...p}>
    {children}
  </Action>
)
export const BackButton = ({ children = 'Kembali', ...p }: ButtonProps) => (
  <Action cue="navigate" icon="back" {...p}>
    {children}
  </Action>
)
export const CloseButton = (p: ButtonProps) => <IconButton label="Tutup" icon="close" {...p} />
export const WorldButton = ({ world, children, ...p }: ButtonProps & { world: World }) => (
  <Action variant="world" style={worldStyle(world)} cue="world" icon={world[2]} {...p}>
    {children ?? world[0]}
  </Action>
)
export const RewardButton = ({ children = 'Lihat hadiah', ...p }: ButtonProps) => (
  <Action variant="reward" cue="reward" {...p}>
    <Jewel size={29} />
    {children}
  </Action>
)

type FieldProps = ComponentPropsWithoutRef<'input'> & {
  label: string
  error?: string
  hint?: string
}
export function TextInput({ label, error, hint, id, type = 'text', ...input }: FieldProps) {
  const uid = useId()
  const field = id ?? uid
  return (
    <div className="lv-field">
      <label htmlFor={field}>{label}</label>
      <input
        {...input}
        type={type}
        id={field}
        aria-invalid={!!error}
        aria-describedby={error || hint ? uid + '-msg' : undefined}
      />
      {(error || hint) && (
        <span className="lv-meta" id={uid + '-msg'} role={error ? 'alert' : undefined}>
          {error && <Icon name="error" size={18} />} {error || hint}
        </span>
      )}
    </div>
  )
}
export const SearchInput = (p: FieldProps) => <TextInput {...p} type="search" />
export const NumberInput = (p: FieldProps) => <TextInput {...p} type="number" />
export const PINInput = (p: FieldProps) => (
  <TextInput {...p} type="password" autoComplete="off" inputMode="numeric" pattern="[0-9]*" />
)
export const Select = ({
  label,
  options,
  ...p
}: ComponentPropsWithoutRef<'select'> & { label: string; options: readonly string[] }) => (
  <label className="lv-field">
    {label}
    <select {...p}>
      {options.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  </label>
)
export const Checkbox = ({ label, ...p }: FieldProps) => (
  <label className="lv-tick">
    <input {...p} type="checkbox" />
    {label}
  </label>
)
export const Switch = ({ label, ...p }: FieldProps) => (
  <label className="lv-tick">
    <input {...p} type="checkbox" role="switch" />
    {label}
  </label>
)
export const Slider = ({ label, ...p }: FieldProps) => (
  <TextInput {...p} label={label} type="range" />
)
export type Choices = {
  label: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}
export function RadioGroup({ label, options, value, onChange, disabled }: Choices) {
  const id = useId()
  return (
    <fieldset disabled={disabled}>
      <legend>{label}</legend>
      <div className="lv-row">
        {options.map((v) => (
          <label className="lv-tick" key={v}>
            <input type="radio" name={id} checked={v === value} onChange={() => onChange(v)} />
            {v}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
export function SegmentedControl({ label, options, value, onChange, disabled }: Choices) {
  const id = useId()
  const { full } = useScene()
  return (
    <LayoutGroup id={id}>
      <div role="group" className="lv-segments" aria-label={label}>
        {options.map((v) => (
          <GhostButton
            key={v}
            disabled={disabled}
            selected={v === value}
            cue="select"
            onClick={() => onChange(v)}
          >
            {value === v && (
              <motion.span layoutId={full ? 'active' : undefined} className="lv-segment-bg" />
            )}
            <span>{v}</span>
          </GhostButton>
        ))}
      </div>
    </LayoutGroup>
  )
}
export type SurfaceProps = ComponentPropsWithoutRef<'div'> & { material?: Material }
export const GlassPanel = ({ material = 'glass', className = '', ...props }: SurfaceProps) => (
  <div data-material={material} className={'lv-surface ' + className} {...props} />
)
export const GlassCard = (p: SurfaceProps) => (
  <GlassPanel material="frost" className="lv-stack" {...p} />
)
export const FloatingPanel = (p: SurfaceProps) => <GlassPanel material="floating" {...p} />
export type CardProps = ButtonProps & {
  title: string
  art?: ReactNode
  detail?: string
  material?: Material
}
export function GameCard({
  title,
  detail,
  art,
  material = 'floating',
  icon = 'game',
  children,
  selected,
  locked,
  ...p
}: CardProps) {
  return (
    <Action
      variant="ghost"
      selected={selected}
      locked={locked}
      cue="select"
      {...p}
      data-material={material}
      className="lv-surface lv-choice lv-lift"
    >
      {art ?? <Icon name={icon} size={36} />}
      <span className="lv-title">{title}</span>
      {detail && <span className="lv-meta">{detail}</span>}
      {children}
      {selected && (
        <span className="lv-badge">
          <Icon name="check" size={18} />
        </span>
      )}
    </Action>
  )
}
export const WorldCard = ({ world, ...p }: Omit<CardProps, 'title'> & { world: World }) => (
  <GameCard
    title={world[0]}
    style={worldStyle(world)}
    material="world"
    art={
      <span className="lv-orb">
        <Icon name={world[2]} size={38} />
      </span>
    }
    {...p}
  />
)
export const StageCard = (p: CardProps) => <GameCard icon="flag" {...p} />
export const ProfileCard = (p: CardProps) => <GameCard icon="profile" {...p} />
export const AvatarCard = (p: CardProps) => <GameCard icon="avatar" {...p} />
export const RewardCard = (p: CardProps) => <GameCard material="reward" art={<Jewel />} {...p} />
export const AchievementCard = (p: CardProps) => (
  <GameCard material="reward" art={<Jewel kind="trophy" />} {...p} />
)

type Message = {
  children: ReactNode
  kind?: 'info' | 'success' | 'retry' | 'error' | 'offline' | 'empty'
}
export function InlineFeedback({ children, kind = 'info' }: Message) {
  const glyph = {
    info: 'info',
    success: 'check',
    retry: 'heart',
    error: 'error',
    offline: 'offline',
    empty: 'spark',
  } as const
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className="lv-message" data-tone={kind}>
      <Icon name={glyph[kind]} />
      <span>{children}</span>
    </div>
  )
}
export const SuccessFeedback = ({ children }: Message) => (
  <InlineFeedback kind="success">{children}</InlineFeedback>
)
export const EncouragementFeedback = ({ children }: Message) => (
  <InlineFeedback kind="retry">{children}</InlineFeedback>
)
export const ErrorFeedback = ({ children }: Message) => (
  <InlineFeedback kind="error">{children}</InlineFeedback>
)
export const LoadingIndicator = ({ children = 'Memuat…' }: { children?: ReactNode }) => (
  <span className="lv-row" role="status">
    <span data-fx="spin">
      <Icon name="loading" />
    </span>
    {children}
  </span>
)
export const Skeleton = ({ label = 'Menunggu konten' }: { label?: string }) => (
  <div className="lv-skeleton" role="status" data-fx="shine">
    <span className="sr-only">{label}</span>
  </div>
)
export const EmptyState = ({ children }: Message) => (
  <InlineFeedback kind="empty">{children}</InlineFeedback>
)
export const OfflineState = ({ children }: Message) => (
  <InlineFeedback kind="offline">{children}</InlineFeedback>
)
export const ConnectionLostState = ({ children, retry }: Message & { retry: () => void }) => (
  <div className="lv-stack">
    <OfflineState>{children}</OfflineState>
    <SecondaryButton onClick={retry} icon="replay">
      Sambungkan ulang
    </SecondaryButton>
  </div>
)
export const ErrorState = ({ children, retry }: Message & { retry: () => void }) => (
  <div className="lv-stack">
    <ErrorFeedback>{children}</ErrorFeedback>
    <SecondaryButton onClick={retry} icon="replay">
      Coba lagi
    </SecondaryButton>
  </div>
)
export function Toast({ children, close }: Message & { close: () => void }) {
  return (
    <div className="lv-toast lv-row">
      <InlineFeedback>{children}</InlineFeedback>
      <CloseButton onClick={close} />
    </div>
  )
}
export function useNotice() {
  const [message, show] = useState('')
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => show(''), 5000)
    return () => clearTimeout(timer)
  }, [message])
  return { show, notice: message && <Toast close={() => show('')}>{message}</Toast> }
}
