import { Navigate, Outlet } from 'react-router'
import { create } from 'zustand'

type Session =
  { mode: 'guest' | 'unavailable' } | { mode: 'parent' } | { mode: 'child'; child: string }
export interface AuthenticationService {
  current(signal: AbortSignal): Promise<Session>
  authorize(): Promise<void>
  logout(): Promise<void>
}
// Tanpa adapter OIDC, tidak ada jalur untuk memberikan akses.
const useSession = create<Session>(() => ({ mode: 'unavailable' }))
export function ParentRoute() {
  const mode = useSession((s) => s.mode)
  return mode === 'parent' ? <Outlet /> : <Navigate to="/" replace />
}
