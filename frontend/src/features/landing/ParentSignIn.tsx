import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { authentication, useSession, type AccountAction, type SignInSession } from '@/app/session'
import { storageKey } from '@/app/brand'
import { PrimaryButton, SecondaryButton, IconButton, TextInput, Checkbox } from '@/components/ui'
import type { Words } from './copy'
import { accountCopy } from './accountCopy'
import type { Language } from './story'
import './account.css'

type Panel = Exclude<AccountAction, 'logout-all'> | 'account'
type Message = { text: string; error?: boolean }

function readLink() {
  const match = /^#(verify|reset)=([a-f0-9]{64})$/.exec(window.location.hash)
  return match
    ? {
        action: match[1] === 'reset' ? ('reset-password' as const) : ('verify-email' as const),
        token: match[2]!,
      }
    : null
}

export function ParentSignIn({ t, lang }: { t: Words; lang: Language }) {
  const w = accountCopy[lang]
  const [link, setLink] = useState(readLink)
  const [panel, setPanel] = useState<Panel>(link?.action ?? 'login')
  const [status, setStatus] = useState<'checking' | 'failed' | 'ready' | 'busy'>('checking')
  const [message, say] = useState<Message | null>(null)
  const [refresh, reload] = useState(0)
  const [shown, show] = useState(false)
  const [password, changePassword] = useState('')
  const [email, setEmail] = useState('')
  const [confirmation, confirm] = useState('')
  const session = useSession()
  const request = useRef<AbortController | null>(null)
  const channel = useRef<BroadcastChannel | null>(null)
  const container = useRef<HTMLDivElement>(null)

  function clearSecrets() {
    changePassword('')
    confirm('')
    show(false)
  }
  function switchTo(next: Panel, note: Message | null = null) {
    if (next !== 'reset-password' && next !== 'verify-email') setLink(null)
    clearSecrets()
    say(note)
    setPanel(next)
    requestAnimationFrame(() => container.current?.focus({ preventScroll: false }))
  }

  useEffect(() => {
    if (/^#(verify|reset)=/.test(window.location.hash))
      history.replaceState(history.state, '', window.location.pathname)
    const controller = new AbortController()
    request.current = controller
    setStatus('checking')
    const sync = 'BroadcastChannel' in window ? new BroadcastChannel(storageKey('auth')) : null
    channel.current = sync
    function recheck() {
      clearSecrets()
      say(null)
      setPanel('login')
      setLink(null)
      reload((n) => n + 1)
    }
    if (sync) sync.onmessage = recheck
    function restore(event: PageTransitionEvent) {
      if (event.persisted) recheck()
    }
    window.addEventListener('pageshow', restore)
    const { signal } = controller
    void Promise.resolve().then(async () => {
      if (signal.aborted) return
      try {
        const next = await authentication.current(signal)
        if (signal.aborted) return
        useSession.setState(next, true)
        if (next.mode === 'pending_guardian' && next.notice === 'verified')
          sync?.postMessage('changed')
        setStatus('ready')
      } catch (error) {
        if (!signal.aborted) {
          say({
            error: true,
            text:
              error instanceof TypeError
                ? w.offline
                : error instanceof Error && error.message === '503'
                  ? w.unavailable
                  : t.authError,
          })
          setStatus('failed')
        }
      }
    })
    return () => {
      controller.abort()
      sync?.close()
      window.removeEventListener('pageshow', restore)
      useSession.setState({ mode: 'unavailable' }, true)
    }
  }, [refresh, t.authError, w.offline, w.unavailable])

  const busy = status === 'busy'
  const signedIn = session.mode === 'pending_guardian'
  const view = signedIn && panel === 'login' ? 'account' : panel
  const newPassword = view === 'register' || view === 'reset-password' || view === 'add-password'
  const requiresEmail = ['login', 'register', 'forgot-password', 'resend-verification'].includes(
    view,
  )
  const requiresPassword = newPassword || view === 'login' || view === 'reauthenticate'
  const size = Array.from(password).length
  const strength =
    size < 12
      ? 0
      : size >= 18 && new Set(password).size >= 9
        ? 3
        : size >= 15 && new Set(password).size >= 6
          ? 2
          : 1
  const valid = (s: ReturnType<typeof useSession.getState>): s is SignInSession =>
    s.mode === 'guest' || s.mode === 'pending_guardian'

  async function run(
    action: AccountAction | 'logout' | 'google' | 'link',
    body: Record<string, string | boolean> = {},
  ) {
    const signal = request.current?.signal
    if (!signal || signal.aborted || status !== 'ready' || !valid(session)) return
    setStatus('busy')
    say(null)
    try {
      if (action === 'google' || action === 'link') {
        const url = await authentication.authorize(session, signal, action === 'link')
        if (!signal.aborted) window.location.assign(url)
        return
      }
      let text = w.signedOut
      if (action === 'logout' || action === 'logout-all') {
        await authentication.logout(session, signal, action === 'logout-all')
        setEmail('')
      } else {
        const result = await authentication.local(action, body, session, signal)
        if (signal.aborted) return
        text =
          action === 'login'
            ? w.success
            : action === 'reauthenticate'
              ? w.confirmed
              : action === 'reset-password'
                ? w.updated
                : action === 'verify-email'
                  ? w.verified
                  : action === 'add-password'
                    ? w.linked
                    : result.mailConfigured === false
                      ? w.noMail
                      : w.accepted
      }
      if (signal.aborted) return
      if (!['register', 'resend-verification', 'forgot-password'].includes(action))
        channel.current?.postMessage('changed')
      switchTo('login', { text })
      reload((n) => n + 1)
    } catch (error) {
      if (signal.aborted) return
      const code = error instanceof Error ? error.message : ''
      const text =
        code === '429'
          ? t.rateLimited
          : code === '401'
            ? w.credentials
            : code === '410'
              ? w.expired
              : code === '422'
                ? w.invalid
                : code === '403'
                  ? w.denied
                  : code === '503'
                    ? w.unavailable
                    : error instanceof TypeError || code === 'TimeoutError'
                      ? w.offline
                      : t.authError
      clearSecrets()
      say({ text, error: true })
      if (
        ['google', 'link', 'logout', 'logout-all'].includes(action) ||
        code === '429' ||
        code === '503'
      ) {
        setStatus('failed')
      } else {
        try {
          const next = await authentication.current(signal)
          if (signal.aborted) return
          useSession.setState(next, true)
          if (next.mode !== session.mode) setPanel('login')
          setStatus('ready')
        } catch {
          if (!signal.aborted) setStatus('failed')
        }
      }
      requestAnimationFrame(() => container.current?.focus())
    }
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (view === 'account') return
    const body: Record<string, string | boolean> = {}
    if (requiresEmail) body.email = email.trim().toLowerCase()
    if (requiresPassword) body.password = password
    if (newPassword) {
      if (password !== confirmation) {
        say({ text: w.mismatch, error: true })
        return
      }
      if (size < 12 || size > 128 || !password.trim()) {
        say({ text: w.hint, error: true })
        return
      }
      body.confirmation = confirmation
    }
    const form = new FormData(event.currentTarget)
    if (view === 'register' || view === 'add-password') body.accepted = form.has('accepted')
    if (view === 'register') {
      body.name = String(form.get('name') ?? '').trim()
      if (!body.name) {
        say({ text: w.invalid, error: true })
        return
      }
    }
    if (view === 'reset-password' || view === 'verify-email') {
      if (!link) {
        say({ text: w.expired, error: true })
        return
      }
      body.token = link.token
    }
    void run(view, body)
  }
  if (status === 'checking') return <p role="status">{t.checkSession}</p>
  if (status === 'failed')
    return (
      <>
        <p role="alert">{message?.text ?? t.authError}</p>
        <SecondaryButton
          onClick={() => {
            say(null)
            reload((n) => n + 1)
          }}
        >
          {t.checkAgain}
        </SecondaryButton>
      </>
    )
  if (!valid(session)) return <p role="status">{t.notice}</p>
  const labels = {
    login: w.login,
    register: w.register,
    'forgot-password': w.recover,
    'resend-verification': w.resend,
    'verify-email': w.verify,
    'reset-password': w.reset,
    reauthenticate: w.reauth,
    'add-password': w.add,
  }
  const nav = (next: Panel, title: string) => (
    <button type="button" className="la-link" disabled={busy} onClick={() => switchTo(next)}>
      {title}
    </button>
  )
  return (
    <div className="la-account" ref={container} tabIndex={-1} aria-busy={busy}>
      {message ? (
        <p className="la-note" role={message.error ? 'alert' : 'status'}>
          {message.text}
        </p>
      ) : (
        session.notice &&
        session.notice !== 'verified' && (
          <p className="la-note" role="alert">
            {t[session.notice]}
          </p>
        )
      )}
      {view === 'account' ? (
        <>
          <h3>{w.security}</h3>
          <p role="status">
            {import.meta.env.DEV && session.emailVerified
              ? lang === 'id'
                ? 'Akun siap untuk membuat karakter. Data keluarga lainnya tetap memerlukan verifikasi wali.'
                : 'Create a character with this account. Other family data still requires guardian verification.'
              : t.pendingGuardian}
          </p>
          <p className="la-note">{session.emailVerified ? w.verified : w.unverified}</p>
          <a className="la-link" href="/keluarga">
            {import.meta.env.DEV && session.emailVerified
              ? lang === 'id'
                ? 'Buat atau pilih karakter'
                : 'Create or choose a character'
              : lang === 'id'
                ? 'Ruang keluarga'
                : 'Family space'}
          </a>
          {!session.emailVerified && nav('resend-verification', w.resend)}
          {session.hasLocal ? nav('reauthenticate', w.reauth) : nav('add-password', w.add)}
          {session.googleEnabled && session.hasGoogle && (
            <SecondaryButton disabled={busy} onClick={() => run('google')}>
              {t.reauth}
            </SecondaryButton>
          )}
          {session.googleEnabled && !session.hasGoogle && session.emailVerified && (
            <>
              <p className="la-meta">{w.same}</p>
              <SecondaryButton disabled={busy} onClick={() => run('link')}>
                {w.link}
              </SecondaryButton>
            </>
          )}
          <SecondaryButton disabled={busy} onClick={() => run('logout')}>
            {t.logout}
          </SecondaryButton>
          <button className="la-link" disabled={busy} onClick={() => run('logout-all')}>
            {w.logoutAll}
          </button>
        </>
      ) : (
        <>
          {view === 'login' ? (
            <>
              <h3>{w.welcome}</h3>
              <p>{w.intro}</p>
              <SecondaryButton
                disabled={!session.googleEnabled || busy}
                onClick={() => run('google')}
              >
                {t.googleSignIn}
              </SecondaryButton>
              <p className="la-meta">{session.googleEnabled ? w.googleHint : w.disabled}</p>
              <div className="la-separator la-meta">{w.or}</div>
            </>
          ) : (
            <h3>{labels[view]}</h3>
          )}
          {view === 'verify-email' && <p>{w.check}</p>}
          {view === 'reset-password' && <p>{w.resetHint}</p>}
          {(view === 'resend-verification' || view === 'forgot-password') && <p>{w.help}</p>}
          <form key={view} onSubmit={submit}>
            {view === 'register' && (
              <TextInput
                required
                name="name"
                label={w.name}
                maxLength={120}
                autoComplete="name"
              />
            )}
            {requiresEmail && (
              <TextInput
                required
                name="email"
                label={w.email}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
                autoCapitalize="none"
                autoComplete="email"
              />
            )}
            {requiresPassword && (
              <div className="la-secret">
                <TextInput
                  required
                  name="password"
                  label={w.password}
                  value={password}
                  type={shown ? 'text' : 'password'}
                  autoComplete={newPassword ? 'new-password' : 'current-password'}
                  onChange={(e) => changePassword(e.target.value)}
                />
                <IconButton
                  label={shown ? w.hide : w.show}
                  icon="eye"
                  selected={shown}
                  onClick={() => show(!shown)}
                />
              </div>
            )}
            {newPassword && (
              <>
                <div className="la-meta">
                  {w.hint}
                  {password && (
                    <div aria-live="polite">
                      <meter min={0} max={3} value={strength} aria-label={w.strength[strength]} />
                      {w.strength[strength]}
                    </div>
                  )}
                </div>
                <TextInput
                  required
                  name="confirmation"
                  label={w.confirm}
                  autoComplete="new-password"
                  type={shown ? 'text' : 'password'}
                  value={confirmation}
                  onChange={(e) => confirm(e.target.value)}
                  error={confirmation && confirmation !== password ? w.mismatch : undefined}
                />
              </>
            )}
            {(view === 'register' || view === 'add-password') && (
              <>
                <details>
                  <summary>{w.terms}</summary>
                  <strong>{w.policyTitle}</strong>
                  <p>{w.policy}</p>
                </details>
                <Checkbox required name="accepted" label={w.agree} />
              </>
            )}
            <PrimaryButton
              icon={view === 'login' ? 'lock' : 'check'}
              type="submit"
              disabled={busy}
              loading={busy}
            >
              {busy ? w.wait : labels[view]}
            </PrimaryButton>
          </form>
          {view === 'login' ? (
            <>
              <div className="la-links">
                {nav('forgot-password', w.forgot)}
                {nav('register', w.join)}
              </div>
              {nav('resend-verification', w.resend)}
            </>
          ) : (
            <>
              {message?.error && view === 'reset-password' && nav('forgot-password', w.forgot)}
              {message?.error && view === 'verify-email' && nav('resend-verification', w.resend)}
              {nav('login', signedIn ? w.manage : view === 'register' ? w.existing : w.back)}
            </>
          )}
        </>
      )}
    </div>
  )
}
