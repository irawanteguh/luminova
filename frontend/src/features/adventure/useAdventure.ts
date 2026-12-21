import { useEffect, useRef, useState } from 'react'
import { apiPath } from '@/app/environment'
import { compatible, designsPath, type Design } from '../family/demoProfiles'
import { storageKey } from '@/app/brand'
import { acceptsAvatar, catalog as avatarCatalog, starter } from '@/features/avatar/catalog'
import type { Lumi } from '@/engine/character/config'
import { catalog, readAtlas, type Atlas, type Language, type World } from './catalog'

type Child = {
  version?: number
  id: string
  alias: string
  avatar: number
  settings: {
    language: Language
    sound: boolean
    effects: boolean
    narration?: boolean
    reducedMotion: boolean
    contrast: boolean
    reminder: boolean
  }
}
type Clock = { remaining: number | null; ended: boolean }
type Bootstrap = { mode: string; csrf: string; active?: Child | null; clock?: Clock }
type Avatar = {
  rigVersion: string
  manifestVersion: string
  requiresReview: boolean
  selections: unknown
}
type Context = {
  child: Child
  avatar: Lumi
  worlds: World[]
  fallback: boolean
  remaining: number | null
}
const fixture: Context = {
  child: {
    id: 'preview',
    alias: 'Lumi',
    avatar: 0,
    settings: {
      language: 'id',
      sound: true,
      effects: true,
      narration: true,
      reducedMotion: false,
      contrast: false,
      reminder: false,
    },
  },
  avatar: starter,
  worlds: catalog.worlds,
  fallback: false,
  remaining: null,
}

export async function adventureRequest<T>(path: string, signal: AbortSignal, csrf?: string) {
  const response = await fetch(apiPath(import.meta.env.VITE_API_BASE) + path, {
    method: csrf ? 'POST' : 'GET',
    headers: csrf ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf } : undefined,
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(6500)]),
    body: csrf ? '{}' : undefined,
  })
  if (!response.ok) throw Error(String(response.status))
  return (await response.json()).data as T
}

export function useAdventure(demo: boolean, paused: boolean, trial?: string) {
  const custom = !!demo && !!trial && /^[a-f0-9]{32}$/.test(trial)
  const [state, setState] = useState<Context | null>(() => {
    if (!demo || custom) return null
    if (trial !== 'luna' && trial !== 'sora') return fixture
    return {
      ...fixture,
      child: {
        ...fixture.child,
        id: trial,
        alias: trial === 'luna' ? 'Luna' : 'Sora',
        avatar: trial === 'luna' ? 0 : 1,
      },
      avatar: trial === 'luna' ? starter : { ...starter, hair: 2, skin: 3, fabric: 1 },
    }
  })
  const [problem, fail] = useState('')
  const [generation, reload] = useState(0)
  const [suspended, suspend] = useState(false)
  const pause = useRef(paused)
  useEffect(() => {
    pause.current = paused
  }, [paused])
  useEffect(() => {
    if (demo && !custom) return
    const abort = new AbortController()
    const signal = abort.signal
    let timer = 0
    let checking = false
    let owner: string | null = null
    const messages =
      'BroadcastChannel' in window ? new BroadcastChannel(storageKey('auth')) : null
    function stop(key: string) {
      abort.abort()
      window.clearTimeout(timer)
      setState(null)
      fail(key)
    }
    async function check() {
      if (checking || document.hidden || signal.aborted) return
      checking = true
      window.clearTimeout(timer)
      try {
        if (custom && trial) {
          const profile = await adventureRequest<Design>(designsPath + '/' + trial, signal)
          if (signal.aborted) return
          const look = compatible(profile)
          if (profile.id !== trial || !look) {
            stop('restricted')
            return
          }
          setState((old) =>
            old && old.child.version === profile.version
              ? old
              : {
                  ...fixture,
                  child: {
                    ...fixture.child,
                    id: profile.id,
                    alias: profile.alias,
                    version: profile.version,
                  },
                  avatar: look,
                },
          )
          fail('')
          suspend(document.hidden)
          return
        }
        const identity = await adventureRequest<Bootstrap>('/session', signal)
        if (identity.mode !== 'child') {
          stop('restricted')
          return
        }
        if (identity.clock?.ended) {
          stop('limit')
          return
        }
        if (!identity.active || (owner !== null && owner !== identity.active.id)) {
          stop('expired')
          return
        }
        const session = pause.current
          ? identity
          : await adventureRequest<Bootstrap>('/family/pulse', signal, identity.csrf)
        if (session.clock?.ended) {
          stop('limit')
          return
        }
        if (session.mode !== 'child' || session.active?.id !== identity.active.id) {
          stop('expired')
          return
        }
        if (signal.aborted) return
        if (!owner) {
          const child = session.active
          const route = '/children/' + child.id
          const worlds = readAtlas(await adventureRequest<Atlas>(route + '/worlds', signal))
          let avatar = starter
          let fallback = true
          try {
            const selection = await adventureRequest<Avatar>(route + '/avatar', signal)
            if (
              !selection.requiresReview &&
              selection.manifestVersion === avatarCatalog.manifestVersion &&
              selection.rigVersion === avatarCatalog.rigVersion &&
              acceptsAvatar(selection.selections)
            ) {
              avatar = selection.selections
              fallback = false
            }
          } catch (error) {
            if (error instanceof Error && ['401', '403', '404'].includes(error.message))
              throw error
          }
          if (signal.aborted) return
          owner = child.id
          setState({
            child,
            avatar,
            worlds,
            fallback,
            remaining: session.clock?.remaining ?? null,
          })
        } else {
          setState((old) =>
            old ? { ...old, remaining: session.clock?.remaining ?? null } : null,
          )
        }
        fail('')
        suspend(document.hidden)
      } catch (error) {
        if (signal.aborted) return
        const message = error instanceof Error ? error.message : ''
        if (['401', '403', '404'].includes(message)) stop('expired')
        else {
          setState(null)
          owner = null
          fail(message === 'manifest' ? 'manifest' : 'network')
        }
      } finally {
        checking = false
        if (!signal.aborted && !document.hidden)
          timer = window.setTimeout(() => void check(), 4000)
      }
    }
    function visibility() {
      if (document.hidden) {
        window.clearTimeout(timer)
        suspend(true)
      } else void check()
    }
    const page = (event: PageTransitionEvent) => {
      if (event.persisted) void check()
    }
    if (messages) messages.onmessage = () => stop('expired')
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pageshow', page)
    window.addEventListener('online', visibility)
    void check()
    return () => {
      abort.abort()
      window.clearTimeout(timer)
      messages?.close()
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pageshow', page)
      window.removeEventListener('online', visibility)
    }
  }, [demo, generation, custom, trial])
  return {
    state: suspended ? null : state,
    suspended,
    problem,
    retry: () => {
      fail('')
      reload((n) => n + 1)
    },
  }
}
