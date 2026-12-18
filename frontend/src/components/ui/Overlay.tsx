import { useId, useState, useLayoutEffect, useRef, useEffect, type ReactNode } from 'react'
import { motion, AnimatePresence, useIsPresent } from 'motion/react'
import { useScene, motionTransition } from '@/engine/animation/experience'
import { CloseButton, PrimaryButton, SecondaryButton, IconButton, type Choices } from './Core'
import './overlay.css'
export type OverlayProps = {
  title: string
  closeLabel?: string
  open: boolean
  onClose: () => void
  children: ReactNode
  variant?: 'modal' | 'drawer' | 'full' | 'dialog'
}
function Layer({ title, children, onClose, closeLabel, variant = 'modal' }: OverlayProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const present = useIsPresent()
  const { full, mode, setOverlay, play } = useScene()
  const cue = useRef(play)
  useLayoutEffect(() => {
    const dialog = ref.current!
    const focus = document.activeElement
    const root = document.documentElement
    const prior = root.style.overflow
    root.style.overflow = 'hidden'
    dialog.showModal()
    setOverlay(true)
    cue.current('modal')
    return () => {
      dialog.close()
      root.style.overflow = prior
      setOverlay(!!document.querySelector('dialog.lv-modal[open]'))
      if (focus instanceof HTMLElement && focus.isConnected) focus.focus({ preventScroll: true })
    }
  }, [setOverlay])
  const off = !full
    ? { opacity: 0 }
    : variant === 'drawer'
      ? { x: '100%', opacity: 0.1 }
      : { y: 22, scale: 0.94, opacity: 0 }
  return (
    <dialog
      ref={ref}
      className="lv-modal"
      aria-modal="true"
      aria-labelledby={heading}
      data-variant={variant}
      data-leaving={!present}
      onKeyDown={(event) => {
        if (event.key !== 'Tab' || event.defaultPrevented) return
        const controls = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            'button,input,select,textarea,a[href],[tabindex],[contenteditable=true]',
          ),
        ).filter(
          (el) =>
            el.tabIndex >= 0 &&
            !el.matches(':disabled') &&
            !el.closest('[hidden],[inert]') &&
            el.getClientRects().length > 0 &&
            getComputedStyle(el).visibility === 'visible',
        )
        const first = controls[0],
          last = controls.at(-1)
        if (!first || !last) {
          event.preventDefault()
          return
        }
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && variant !== 'dialog') onClose()
      }}
    >
      <motion.div
        className="lv-stack lv-dialog-content"
        initial={full ? off : false}
        animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
        transition={motionTransition('enter', mode, 'panel')}
        exit={
          full
            ? { ...off, transition: motionTransition('panel', mode) }
            : { opacity: 1, transition: { duration: 0 } }
        }
      >
        <div className="lv-row lv-spread">
          <h2 id={heading}>{title}</h2>
          {closeLabel ? (
            <IconButton icon="close" label={closeLabel} onClick={onClose} />
          ) : (
            <CloseButton onClick={onClose} />
          )}
        </div>
        {children}
      </motion.div>
    </dialog>
  )
}
export function Modal(p: OverlayProps) {
  return <AnimatePresence>{p.open && <Layer key="panel" {...p} />}</AnimatePresence>
}
export const Dialog = (p: OverlayProps) => <Modal variant="dialog" {...p} />
export const Drawer = (p: OverlayProps) => <Modal variant="drawer" {...p} />
export const FullscreenOverlay = (p: OverlayProps) => <Modal variant="full" {...p} />
export function ConfirmationDialog({
  onConfirm,
  confirm = 'Lanjut',
  children,
  ...p
}: OverlayProps & { onConfirm: () => void; confirm?: string }) {
  return (
    <Dialog {...p}>
      {children}
      <div className="lv-row">
        <SecondaryButton onClick={p.onClose}>Batal</SecondaryButton>
        <PrimaryButton
          onClick={() => {
            onConfirm()
            p.onClose()
          }}
        >
          {confirm}
        </PrimaryButton>
      </div>
    </Dialog>
  )
}
function useAnchor(open: boolean) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const anchor = root.current,
      panel = anchor?.querySelector<HTMLElement>('.lv-pop')
    if (!open || !anchor || !panel) return
    function place() {
      const box = anchor!.getBoundingClientRect()
      const inset = parseFloat(getComputedStyle(panel!).paddingInlineStart)
      const dx = Math.max(
        inset - box.left,
        Math.min(0, document.documentElement.clientWidth - inset - box.left - panel!.offsetWidth),
      )
      panel!.style.left = dx + 'px'
      panel!.toggleAttribute(
        'data-above',
        box.bottom + panel!.offsetHeight > window.innerHeight - inset &&
          box.top > panel!.offsetHeight + inset,
      )
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(panel)
    observer.observe(anchor)
    window.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [open])
  return root
}
export function Popover({
  label,
  children,
  disabled,
}: {
  label: string
  disabled?: boolean
  children: ReactNode | ((close: () => void) => ReactNode)
}) {
  const [open, set] = useState(false)
  const root = useAnchor(open)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  function close() {
    set(false)
    trigger.current?.focus()
  }
  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) set(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open, root])
  return (
    <div
      ref={root}
      className="lv-anchor"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation()
          e.preventDefault()
          close()
        }
      }}
    >
      <SecondaryButton
        ref={trigger}
        disabled={disabled}
        icon="down"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => set(!open)}
      >
        {label}
      </SecondaryButton>
      <div className="lv-pop lv-stack" id={id} hidden={!open}>
        {typeof children === 'function' ? children(close) : children}
      </div>
    </div>
  )
}
export const Dropdown = ({ label, options, value, onChange, disabled }: Choices) => (
  <Popover disabled={disabled} label={label + ' · ' + value}>
    {(close) =>
      options.map((v) => (
        <SecondaryButton
          key={v}
          disabled={disabled}
          selected={v === value}
          onClick={() => {
            onChange(v)
            close()
          }}
        >
          {v}
        </SecondaryButton>
      ))
    }
  </Popover>
)
export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const [open, set] = useState(false)
  const id = useId()
  const root = useAnchor(open)
  return (
    <div
      ref={root}
      className="lv-anchor"
      onMouseEnter={() => set(true)}
      onMouseLeave={() => set(false)}
      onBlur={() => set(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault()
          e.stopPropagation()
          set(false)
        }
      }}
    >
      <IconButton
        icon="help"
        label={label}
        aria-describedby={id}
        onFocus={() => set(true)}
        onClick={() => set(true)}
      />
      <span role="tooltip" hidden={!open} id={id} className="lv-pop">
        {children}
      </span>
    </div>
  )
}
