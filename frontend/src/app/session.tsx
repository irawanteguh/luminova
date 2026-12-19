import { Navigate, Outlet } from 'react-router'
import { create } from 'zustand'
import { apiPath } from './environment'

export type SignInSession = {
  mode: 'guest' | 'pending_guardian'
  csrf: string
  googleEnabled: boolean
  hasGoogle: boolean
  hasLocal: boolean
  emailVerified: boolean
  notice: 'denied' | 'failed' | 'expired' | 'verified' | null
}
type Bootstrap = SignInSession | { mode: 'unavailable' }
type Session = Bootstrap | { mode: 'parent' } | { mode: 'child'; child: string }

export type AccountAction =
  | 'register'
  | 'login'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'resend-verification'
  | 'reauthenticate'
  | 'add-password'
  | 'logout-all'
export interface AuthenticationService {
  local(
    action: Exclude<AccountAction, 'logout-all'>,
    body: Record<string, string | boolean>,
    session: SignInSession,
    signal: AbortSignal,
  ): Promise<Record<string, unknown>>
  current(signal: AbortSignal): Promise<Bootstrap>
  authorize(session: SignInSession, signal: AbortSignal, link?: boolean): Promise<string>
  logout(session: SignInSession, signal: AbortSignal, all?: boolean): Promise<void>
}

async function request(path: string, signal: AbortSignal, csrf?: string, body = {}) {
  const response = await fetch(apiPath(import.meta.env.VITE_API_BASE) + path, {
    method: csrf ? 'POST' : 'GET',
    headers: csrf ? { 'X-CSRF-Token': csrf, 'Content-Type': 'application/json' } : undefined,
    body: csrf ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  })
  if (!response.ok) throw new Error(String(response.status))
  return response
}

async function data(response: Response): Promise<Record<string, unknown>> {
  const json: unknown = await response.json()
  if (
    json &&
    typeof json === 'object' &&
    'data' in json &&
    json.data &&
    typeof json.data === 'object'
  )
    return json.data as Record<string, unknown>
  throw new Error('Invalid response')
}

export const authentication: AuthenticationService = {
  async current(signal) {
    const {
      mode,
      csrf,
      notice,
      guardianVerified,
      hasConsent,
      googleEnabled,
      hasGoogle,
      hasLocal,
      emailVerified,
    } = await data(await request('/session', signal))
    if (mode === 'unavailable') return { mode }
    if (
      (mode !== 'guest' && mode !== 'pending_guardian') ||
      typeof csrf !== 'string' ||
      !/^[a-f0-9]{32}$/.test(csrf) ||
      typeof googleEnabled !== 'boolean' ||
      typeof hasGoogle !== 'boolean' ||
      typeof hasLocal !== 'boolean' ||
      typeof emailVerified !== 'boolean' ||
      guardianVerified !== false ||
      hasConsent !== false ||
      (notice !== null &&
        notice !== 'denied' &&
        notice !== 'failed' &&
        notice !== 'expired' &&
        notice !== 'verified')
    )
      throw new Error('Invalid session')
    return { mode, csrf, notice, googleEnabled, hasGoogle, hasLocal, emailVerified }
  },
  async local(action, body, session, signal) {
    const result = await data(await request('/auth/' + action, signal, session.csrf, body))
    const expected = {
      register: 'accepted',
      login: 'authenticated',
      'forgot-password': 'accepted',
      'resend-verification': 'accepted',
      'reset-password': 'reset',
      'verify-email': 'verified',
      reauthenticate: 'authenticated',
      'add-password': 'linked',
    }
    if (result.result !== expected[action]) throw new Error('Invalid response')
    return result
  },
  async authorize(session, signal, link = false) {
    const intent = link ? 'link' : session.mode === 'guest' ? 'login' : 'reauth'
    const { authorizationUrl } = await data(
      await request('/auth/google/start', signal, session.csrf, { intent }),
    )
    if (typeof authorizationUrl !== 'string') throw new Error('Invalid sign-in URL')
    const url = new URL(authorizationUrl)
    if (
      url.origin !== 'https://accounts.google.com' ||
      url.pathname !== '/o/oauth2/v2/auth' ||
      url.username ||
      url.password ||
      url.hash ||
      url.searchParams.get('redirect_uri') !==
        window.location.origin + apiPath(import.meta.env.VITE_API_BASE) + '/auth/google/callback'
    )
      throw new Error('Invalid sign-in URL')
    return url.href
  },
  async logout(session, signal, all = false) {
    const response = await request(
      all ? '/auth/logout-all' : '/auth/logout',
      signal,
      session.csrf,
    )
    if (response.status !== 204) throw new Error('Logout failed')
  },
}

// Identitas akun belum memberikan mode pengelolaan orang tua.
export const useSession = create<Session>(() => ({ mode: 'unavailable' }))
export function ParentRoute() {
  const mode = useSession((s) => s.mode)
  return mode === 'parent' ? <Outlet /> : <Navigate to="/" replace />
}
