import CharacterCard from './CharacterCard'
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { apiPath } from '@/app/environment'
import { storageKey } from '@/app/brand'
import {
  Checkbox,
  GlassPanel,
  Icon,
  Modal,
  ProfileCard,
  PrimaryButton,
  SecondaryButton,
  Skeleton,
  TextInput,
} from '@/components/ui'
import { configure, Experience, useExperience } from '@/engine/animation/experience'
import DemoProfiles from './DemoProfilePanel'
import './family.css'
import { compatible, designsPath, type Design } from './demoProfiles'
import { catalog as avatarCatalog } from '../avatar/catalog'
const DesignCreator = lazy(() =>
  import('../avatar/AvatarPage').then((m) => ({ default: m.Creator })),
)

const defaults = {
  language: 'id',
  sound: false,
  music: false,
  effects: false,
  narration: true,
  reducedMotion: false,
  contrast: false,
  visual: true,
  audio: false,
  reminder: true,
  breaks: true,
  musicVolume: 50,
  effectsVolume: 50,
  narrationVolume: 70,
  limitSeconds: null as number | null,
}
type Preferences = typeof defaults
type Profile = { id: string; alias: string; avatar: number; version: number }
type Active = Profile & { settings: Preferences; settingsVersion: number }
type Job = { public_id: string; status: string }
type Session = {
  mode: 'guest' | 'unavailable' | 'pending_guardian' | 'parent' | 'child'
  csrf: string
  guardianVerified?: boolean
  emailVerified?: boolean
  hasConsent?: boolean
  active?: Active | null
  clock?: { remaining: number | null; ended: boolean; leaseSeconds: number }
}
type Intent = 'enter' | 'switch' | 'grant' | 'withdraw' | 'delete'
type Gate = { intent: Intent; id?: string; key: string; challenge?: string }
const art = (avatar: number) => '/adventure/portrait-' + avatar + '-sm.webp'
const channels = storageKey('auth')

async function request<T>(
  path: string,
  signal: AbortSignal,
  csrf?: string,
  method = 'GET',
  body = {},
  headers = {},
): Promise<T> {
  const response = await fetch(apiPath(import.meta.env.VITE_API_BASE) + path, {
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(9000)]),
    method,
    headers: csrf
      ? { 'X-CSRF-Token': csrf, 'Content-Type': 'application/json', ...headers }
      : headers,
    body: method === 'GET' ? undefined : JSON.stringify(body),
  })
  if (!response.ok) throw new Error(String(response.status))
  return (await response.json()).data as T
}

export default function FamilyPage() {
  return (
    <Experience>
      <Family />
    </Experience>
  )
}

function Family() {
  const [language, setLanguage] = useState(() =>
    document.documentElement.lang === 'en' ? 'en' : 'id',
  )
  const [session, setSession] = useState<Session | null>(null)
  const [designs, setDesigns] = useState<Design[]>([])
  const [draft, customize] = useState<{ profile?: Design; key: string } | null>(null)
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [history, setHistory] = useState<
    { action: string; policy_version: string; recorded_at: string }[]
  >([])
  const [notice, setNotice] = useState('')
  const [consent, showConsent] = useState(false)
  const [editor, edit] = useState<{
    profile?: Profile
    settings: Preferences
    settingsVersion?: number
    key: string
  } | null>(null)
  const [gate, setGate] = useState<Gate | null>(null)
  const [busy, setBusy] = useState(false)
  const pending = useRef<AbortController | null>(null)
  const channel = useRef<BroadcastChannel | null>(null)
  const trial =
    import.meta.env.DEV && session?.mode === 'pending_guardian' && session.emailVerified
  const active = session?.active
  const child = session?.mode === 'child'
  const lang = active?.settings.language ?? language
  const text = (id: string, en: string) => (lang === 'en' ? en : id)

  function failure(error: unknown) {
    const code = error instanceof Error ? error.message : ''
    setNotice(
      code === '403'
        ? 'restricted'
        : code === '412'
          ? 'conflict'
          : code === '401'
            ? 'expired'
            : code === '422'
              ? 'validation'
              : 'connection',
    )
  }

  async function load(signal: AbortSignal) {
    const next = await request<Session>('/session', signal)
    if (signal.aborted) return
    if (next.mode === 'child' && !next.clock?.ended) {
      next.active = null
    }
    if (import.meta.env.DEV && next.mode === 'pending_guardian' && next.emailVerified) {
      const result = await request<{ profiles: Design[] }>(designsPath, signal)
      if (signal.aborted) return
      setDesigns(result.profiles)
    }
    if (next.mode === 'parent' && next.hasConsent) {
      const list = await request<{ profiles: Profile[]; jobs: Job[] }>('/children', signal)
      if (signal.aborted) return
      setProfiles(list.profiles)
      setJobs(list.jobs)
    }
    if (!signal.aborted) setSession(next)
  }

  function clear() {
    setSession(null)
    customize(null)
    setDesigns([])
    setProfiles([])
    setJobs([])
    setHistory([])
    edit(null)
    setGate(null)
    showConsent(false)
  }

  useEffect(() => {
    const sync = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(channels)
    channel.current = sync
    function restore() {
      pending.current?.abort()
      const controller = new AbortController()
      pending.current = controller
      clear()
      setBusy(false)
      setNotice('')
      void load(controller.signal).catch((error) => {
        if (!controller.signal.aborted) failure(error)
      })
    }
    function visibility() {
      if (document.visibilityState === 'hidden') {
        pending.current?.abort()
        clear()
      } else restore()
    }
    restore()
    if (sync) sync.onmessage = restore
    window.addEventListener('pageshow', restore)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('online', restore)
    return () => {
      pending.current?.abort()
      sync?.close()
      window.removeEventListener('pageshow', restore)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('online', restore)
    }
  }, [])

  useEffect(() => {
    if (!child || session.clock?.ended) return
    const controller = new AbortController()
    let renew = 0
    let expire = 0
    async function pulse() {
      if (document.hidden || controller.signal.aborted || busy) return
      try {
        const current = await request<Session>('/session', controller.signal)
        if (controller.signal.aborted) return
        if (current.mode !== 'child') {
          setSession(current)
          return
        }
        const next = await request<Pick<Session, 'active' | 'clock'>>(
          '/family/pulse',
          controller.signal,
          current.csrf,
          'POST',
        )
        if (controller.signal.aborted) return
        window.clearTimeout(expire)
        setSession((old) =>
          old?.mode === 'child' ? { ...old, ...next, csrf: current.csrf } : old,
        )
        if (!next.clock?.ended) {
          expire = window.setTimeout(
            () => setSession((old) => old && { ...old, active: null }),
            (next.clock?.leaseSeconds ?? 1) * 1000,
          )
          renew = window.setTimeout(
            () => void pulse(),
            Math.min(4000, (next.clock?.leaseSeconds ?? 1) * 1000),
          )
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSession((old) => old && { ...old, active: null })
          failure(error)
        }
      }
    }
    if (!gate && !busy && !notice) void pulse()
    return () => {
      controller.abort()
      window.clearTimeout(renew)
      window.clearTimeout(expire)
    }
  }, [child, session?.clock?.ended, busy, gate, notice, session?.mode])

  const reduced = active?.settings.reducedMotion ?? false
  const sound =
    active?.settings.sound && active.settings.effects && active.settings.effectsVolume > 0
  useEffect(() => {
    const { mode, sound: priorSound } = useExperience.getState()
    if (child) configure({ mode: reduced ? 'Dikurangi' : mode, sound: !!sound })
    return () => {
      if (child) configure({ mode, sound: priorSound })
    }
  }, [child, reduced, sound])

  function run(work: (signal: AbortSignal) => Promise<void>) {
    if (busy) return
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setNotice('')
    setBusy(true)
    void work(controller.signal)
      .catch((error) => {
        if (!controller.signal.aborted) {
          if (error instanceof Error && ['401', '403'].includes(error.message)) {
            setProfiles([])
            edit(null)
            void load(controller.signal).catch(() => setSession(null))
          }
          failure(error)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false)
      })
  }

  const mutate = async <T,>(
    path: string,
    signal: AbortSignal,
    method: string,
    body = {},
    headers = {},
  ) => {
    const live = await request<Session>('/session', signal)
    if (live.mode !== session?.mode || !live.csrf) throw new Error('401')
    return request<T>(path, signal, live.csrf, method, body, headers)
  }

  function beginGate(intent: Intent, id?: string) {
    setGate({ intent, id, key: crypto.randomUUID() })
    if (child) setSession((old) => old && { ...old, active: null })
  }

  function submitGate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!gate) return
    const proof = new FormData(event.currentTarget).get('proof')
    const binding = { intent: gate.intent, target: gate.id ?? '' }
    run(async (signal) => {
      if (!gate.challenge) {
        const data = await mutate<{ challenge: string }>(
          '/auth/guardian/challenge',
          signal,
          'POST',
          binding,
        )
        if (!signal.aborted) setGate({ ...gate, challenge: data.challenge })
        return
      }
      const base = '/auth/guardian/verify'
      await mutate(base, signal, 'POST', { ...binding, challenge: gate.challenge, proof })
      if (gate.intent === 'grant' || gate.intent === 'withdraw' || gate.intent === 'delete') {
        const parent = await request<Session>('/session', signal)
        if (parent.mode !== 'parent') throw new Error('403')
        if (gate.intent === 'delete') {
          await request(
            '/children/' + gate.id,
            signal,
            parent.csrf,
            'DELETE',
            { confirm: true },
            { 'Idempotency-Key': gate.key },
          )
        } else {
          await request('/consents', signal, parent.csrf, 'POST', {
            purpose: 'child_profiles',
            policyVersion: 'family-preview-1',
            action: gate.intent,
          })
        }
      }
      if (signal.aborted) return
      clear()
      channel.current?.postMessage('changed')
      await load(signal)
    })
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editor) return
    const data = new FormData(event.currentTarget)
    const alias = String(data.get('alias')).trim()
    if (!/^\p{L}[\p{L}\p{M} '’-]{0,23}$/u.test(alias)) {
      setNotice('validation')
      return
    }
    const fields = { alias, avatar: Number(data.get('avatar')) }
    const settings: Preferences = { ...defaults }
    for (const key of Object.keys(defaults) as (keyof Preferences)[]) {
      const value = data.get(key)
      if (typeof defaults[key] === 'boolean') Object.assign(settings, { [key]: value === 'on' })
      else if (key === 'language') settings.language = String(value)
      else
        Object.assign(settings, { [key]: value === '' || value === null ? null : Number(value) })
    }
    run(async (signal) => {
      const path = editor.profile && '/children/' + editor.profile.id
      if (path && editor.profile) {
        const version = await mutate<{ version: number }>(path, signal, 'PATCH', fields, {
          'If-Match': '"' + editor.profile.version + '"',
        })
        if (!signal.aborted)
          edit({ ...editor, profile: { ...editor.profile, ...fields, version: version.version } })
        await mutate(path + '/settings', signal, 'PUT', settings, {
          'If-Match': '"' + editor.settingsVersion + '"',
        })
      } else {
        await mutate(
          '/children',
          signal,
          'POST',
          { ...fields, settings },
          { 'Idempotency-Key': editor.key },
        )
      }
      if (signal.aborted) return
      edit(null)
      await load(signal)
    })
  }

  const flags = [
    ['sound', 'Suara utama', 'Master sound'],
    ['music', 'Musik', 'Music'],
    ['effects', 'Efek suara', 'Sound effects'],
    ['narration', 'Narasi', 'Narration'],
    ['reducedMotion', 'Kurangi gerak', 'Reduce motion'],
    ['contrast', 'Kontras tinggi', 'High contrast'],
    ['visual', 'Panduan visual', 'Visual guidance'],
    ['audio', 'Panduan audio', 'Audio guidance'],
    ['reminder', 'Pengingat waktu', 'Time reminder'],
    ['breaks', 'Saran beristirahat', 'Break suggestions'],
  ] as const
  const message = {
    restricted: text(
      'Akses ditahan. Verifikasi wali diperlukan.',
      'Access is restricted. Guardian verification is required.',
    ),
    expired: text(
      'Sesi berakhir. Silakan masuk kembali.',
      'Your session ended. Please sign in again.',
    ),
    conflict: text(
      'Pengaturan sudah berubah. Muat ulang sebelum menyimpan.',
      'These settings changed. Reload before saving.',
    ),
    validation: text(
      'Gunakan alias hingga 24 huruf, spasi, apostrof, atau tanda hubung.',
      'Use an alias of up to 24 letters, spaces, apostrophes, or hyphens.',
    ),
    connection: text(
      'Koneksi terganggu. Coba muat ulang.',
      'Connection interrupted. Please reload.',
    ),
  }[notice]

  if (trial && draft) {
    const p = draft.profile
    return (
      <Suspense fallback={<Skeleton label="Lumi" />}>
        <DesignCreator
          demo
          design={{
            language: lang,
            alias: p?.alias ?? '',
            look: p ? compatible(p) : null,
            busy,
            error: message,
            back: () => {
              customize(null)
              setNotice('')
            },
            submit: (alias, selections) =>
              run(async (signal) => {
                const result = await mutate<Design>(
                  designsPath + (p ? '/' + p.id : ''),
                  signal,
                  p ? 'PUT' : 'POST',
                  {
                    alias,
                    selections,
                    manifestVersion: avatarCatalog.manifestVersion,
                    rigVersion: avatarCatalog.rigVersion,
                  },
                  p ? { 'If-Match': '"' + p.version + '"' } : { 'Idempotency-Key': draft.key },
                )
                if (signal.aborted) return
                setDesigns((rows) =>
                  p ? rows.map((row) => (row.id === p.id ? result : row)) : [...rows, result],
                )
                customize(null)
                channel.current?.postMessage('changed')
                window.scrollTo(0, 0)
              }),
          }}
        />
      </Suspense>
    )
  }
  return (
    <main className="lf" lang={lang} data-contrast={active?.settings.contrast}>
      <div className="lf-shell">
        <nav
          className="lf-actions justify-between"
          aria-label={text('Navigasi keluarga', 'Family navigation')}
        >
          {child ? <strong>Luminova</strong> : <a href="/">Luminova</a>}
          {!child && (
            <SecondaryButton onClick={() => setLanguage(lang === 'id' ? 'en' : 'id')}>
              {lang === 'id' ? 'English' : 'Bahasa Indonesia'}
            </SecondaryButton>
          )}
        </nav>
        <header className="lf-hero">
          <div>
            <p>
              {child ? text('Mode anak', 'Child mode') : text('Ruang keluarga', 'Family space')}
            </p>
            <h1>
              {child
                ? (active?.alias ?? text('Petualanganmu', 'Your adventure'))
                : text(
                    'Siapa yang ingin berpetualang hari ini?',
                    "Who's ready for an adventure today?",
                  )}
            </h1>
          </div>
          <img src={active ? art(active.avatar) : art(0)} alt="" width="144" height="144" />
        </header>
        {message && (
          <div className="lf-actions">
            <p role="alert">{message}</p>
            <SecondaryButton
              onClick={() =>
                run(async (signal) => {
                  clear()
                  await load(signal)
                })
              }
            >
              {text('Muat ulang', 'Reload')}
            </SecondaryButton>
          </div>
        )}
        {!session && !message && (
          <Skeleton label={text('Memuat keluarga', 'Loading your family')} />
        )}
        {session && ['guest', 'unavailable', 'pending_guardian'].includes(session.mode) && (
          <GlassPanel className="lf-panel lv-stack" material="solid">
            <h2>
              {trial
                ? text('Pilih profil uji', 'Choose a demo profile')
                : session.mode === 'pending_guardian'
                  ? text('Verifikasi wali', 'Guardian verification')
                  : text('Masuk sebagai orang tua', 'Parent sign-in')}
            </h2>
            <p>
              {trial
                ? text(
                    'Masukkan nama panggilan dan buat karakter sendiri. Karaktermu tersimpan di akun orang tua.',
                    'Enter a nickname and design your own character. Your character is saved to the parent account.',
                  )
                : session.mode === 'pending_guardian'
                  ? text(
                      'Akses keluarga menunggu metode verifikasi wali yang disetujui. Email terverifikasi belum memberikan akses profil anak.',
                      'Family access requires an approved guardian verification method. A verified email alone does not unlock child profiles.',
                    )
                  : text(
                      'Gunakan akun orang tua Luminova untuk mengakses ruang keluarga.',
                      'Use your Luminova parent account to access the family space.',
                    )}
            </p>
            {trial && (
              <>
                <DemoProfiles
                  list={designs}
                  text={text}
                  edit={(profile) => {
                    setNotice('')
                    customize({ profile, key: crypto.randomUUID() })
                    window.scrollTo(0, 0)
                  }}
                />
                <p>
                  {text(
                    'Profil anak nyata tetap memerlukan verifikasi wali.',
                    'Real child profiles still require guardian verification.',
                  )}
                </p>
              </>
            )}
            <a href="/masuk">
              {text('Ke halaman masuk dan keamanan akun', 'Sign-in and account security')}
            </a>
            {!trial && session.mode === 'pending_guardian' && session.emailVerified && (
              <SecondaryButton disabled={busy} onClick={() => beginGate('enter')}>
                {text('Periksa verifikasi wali', 'Check guardian verification')}
              </SecondaryButton>
            )}
          </GlassPanel>
        )}
        {session?.mode === 'parent' && (
          <>
            <div className="lf-actions mb-4">
              <SecondaryButton
                disabled={busy}
                onClick={() =>
                  run(async (signal) => {
                    const result = await request<{ history: typeof history }>('/consents', signal)
                    if (!signal.aborted) {
                      setHistory(result.history)
                      showConsent(true)
                    }
                  })
                }
              >
                {text('Privasi dan persetujuan', 'Privacy and consent')}
              </SecondaryButton>
            </div>
            {!session.hasConsent ? (
              <p>
                {text(
                  'Tinjau pemberitahuan privasi dan beri izin sebelum membuat profil.',
                  'Review the privacy notice and grant consent before creating a profile.',
                )}
              </p>
            ) : (
              <>
                {profiles.length === 0 && (
                  <p>
                    {text(
                      'Mulai dengan menambahkan profil pertama. Cukup gunakan nama panggilan.',
                      'Add a first profile using a nickname.',
                    )}
                  </p>
                )}
                <section
                  className="lf-cards"
                  aria-label={text('Pilih profil', 'Select a profile')}
                >
                  {profiles.map((profile) => (
                    <CharacterCard
                      key={profile.id}
                      profile={profile}
                      text={text}
                      detail={text('Pilih profil', 'Select profile')}
                      disabled={busy}
                      onPlay={() =>
                        run(async (signal) => {
                          await mutate('/children/' + profile.id + '/activate', signal, 'POST')
                          if (!signal.aborted) {
                            clear()
                            channel.current?.postMessage('changed')
                            await load(signal)
                          }
                        })
                      }
                      onEdit={() =>
                        run(async (signal) => {
                          const data = await request<{
                            settings: Preferences
                            settingsVersion: number
                          }>('/children/' + profile.id + '/settings', signal)
                          if (!signal.aborted)
                            edit({ profile, ...data, key: crypto.randomUUID() })
                        })
                      }
                    />
                  ))}
                  <ProfileCard
                    title={text('Tambah Profil Anak', 'Add Child Profile')}
                    art={<Icon name="parents" size={48} />}
                    disabled={busy}
                    onClick={() => edit({ settings: defaults, key: crypto.randomUUID() })}
                  />
                </section>
                {jobs.length > 0 && (
                  <details className="mt-6">
                    <summary>{text('Status penghapusan', 'Deletion status')}</summary>
                    {jobs.map((job) => (
                      <div key={job.public_id} className="lf-actions">
                        <p role="status">
                          {
                            {
                              pending: text('Menunggu pemrosesan', 'Awaiting processing'),
                              failed: text('Perlu dicoba ulang', 'Retry required'),
                              completed: text('Selesai', 'Completed'),
                            }[job.status]
                          }
                        </p>
                        <SecondaryButton
                          disabled={busy}
                          onClick={() =>
                            run(async (signal) => {
                              const next = await request<Job>(
                                '/deletions/' + job.public_id,
                                signal,
                              )
                              if (!signal.aborted)
                                setJobs((old) =>
                                  old.map((item) =>
                                    item.public_id === next.public_id ? next : item,
                                  ),
                                )
                            })
                          }
                        >
                          {text('Perbarui status', 'Refresh status')}
                        </SecondaryButton>
                      </div>
                    ))}
                  </details>
                )}
              </>
            )}
          </>
        )}
        {child && (
          <GlassPanel className="lf-panel lv-stack" material="solid">
            {session.clock?.ended ? (
              <p role="status">
                {text(
                  'Hebat sekali petualanganmu! Sekarang waktunya beristirahat sebentar.',
                  'Great adventure! It is time for a short break.',
                )}
              </p>
            ) : active ? (
              <>
                <p>{text('Profil aktif', 'Active profile')}</p>
                <a href="/petualangan">
                  {text('Buka Peta Petualangan', 'Open the Adventure Map')}
                </a>
                <a href={'/keluarga/karakter/' + active.id}>
                  {text('Buat atau ubah karakter', 'Create or edit your character')}
                </a>
                {active.settings.reminder && session.clock?.remaining != null && (
                  <p>
                    {Math.ceil(session.clock.remaining / 60)}{' '}
                    {text('menit tersisa', 'minutes left')}
                  </p>
                )}
              </>
            ) : (
              <p role="status">{text('Menunggu sesi aktif', 'Waiting for an active session')}</p>
            )}
            <SecondaryButton icon="lock" disabled={busy} onClick={() => beginGate('switch')}>
              {text(
                'Ganti profil atau kembali ke orang tua',
                'Switch profile or return to parent mode',
              )}
            </SecondaryButton>
          </GlassPanel>
        )}
        {consent && (
          <Modal
            open
            title={text('Privasi dan persetujuan', 'Privacy and consent')}
            closeLabel={text('Tutup', 'Close')}
            onClose={() => showConsent(false)}
          >
            <div className="lv-stack">
              <p>
                {text(
                  'Izin ini mencakup alias, avatar, preferensi, dan batas waktu profil untuk mengelola keluarga. Penarikan izin menutup akses profil dan mengakhiri sesi seluruh perangkat.',
                  'This consent covers profile aliases, avatars, preferences and time limits for family management. Withdrawal blocks profile access and ends sessions on all devices.',
                )}
              </p>
              <p>
                {text('Versi pratinjau kebijakan', 'Preview policy version')} family-preview-1
              </p>
              <p>
                {session?.hasConsent
                  ? text('Izin aktif', 'Consent granted')
                  : text('Izin belum aktif', 'Consent inactive')}
              </p>
              {history.map((entry, index) => (
                <p key={index}>
                  {entry.action === 'grant'
                    ? text('Diberikan', 'Granted')
                    : text('Dicabut', 'Withdrawn')}{' '}
                  · {entry.policy_version} · {entry.recorded_at} UTC
                </p>
              ))}
              <PrimaryButton
                disabled={busy}
                onClick={() => {
                  showConsent(false)
                  beginGate(session?.hasConsent ? 'withdraw' : 'grant')
                }}
              >
                {session?.hasConsent
                  ? text('Cabut izin', 'Withdraw consent')
                  : text('Beri izin', 'Grant consent')}
              </PrimaryButton>
            </div>
          </Modal>
        )}
        {editor && (
          <Modal
            open
            title={
              editor.profile
                ? text('Edit Profil Anak', 'Edit Child Profile')
                : text('Tambah Profil Anak', 'Add Child Profile')
            }
            closeLabel={text('Tutup', 'Close')}
            onClose={() => {
              if (!busy) edit(null)
            }}
          >
            <form className="lv-stack" onSubmit={save}>
              {message && <p role="alert">{message}</p>}
              <TextInput
                name="alias"
                label={text('Nama panggilan', 'Nickname')}
                defaultValue={editor.profile?.alias}
                required
                maxLength={24}
              />
              <label>
                {text('Avatar', 'Avatar')}{' '}
                <select name="avatar" defaultValue={editor.profile?.avatar ?? 0}>
                  {[0, 1, 2].map((value) => (
                    <option key={value} value={value}>
                      Lumi {value + 1}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {text('Bahasa profil', 'Profile language')}{' '}
                <select name="language" defaultValue={editor.settings.language}>
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </label>
              <fieldset className="lf-fieldset">
                <legend>{text('Preferensi profil', 'Profile preferences')}</legend>
                {flags.map(([key, id, en]) => (
                  <Checkbox
                    key={key}
                    name={key}
                    label={text(id, en)}
                    defaultChecked={editor.settings[key]}
                  />
                ))}
              </fieldset>
              {(
                [
                  ['musicVolume', 'Volume musik', 'Music volume'],
                  ['effectsVolume', 'Volume efek', 'Effects volume'],
                  ['narrationVolume', 'Volume narasi', 'Narration volume'],
                ] as const
              ).map(([key, id, en]) => (
                <TextInput
                  key={key}
                  name={key}
                  type="number"
                  min={0}
                  max={100}
                  label={text(id, en)}
                  defaultValue={editor.settings[key]}
                  required
                />
              ))}
              <TextInput
                name="limitSeconds"
                type="number"
                min={1}
                max={28800}
                label={text('Batas sesi dalam detik', 'Session limit in seconds')}
                hint={text(
                  'Kosongkan untuk tanpa batas tambahan.',
                  'Leave blank for no additional limit.',
                )}
                defaultValue={editor.settings.limitSeconds ?? ''}
              />
              <p>
                {text(
                  'Musik, narasi, panduan, dan saran istirahat disimpan untuk aktivitas mendatang.',
                  'Music, narration, guidance and break suggestions are saved for future activities.',
                )}
              </p>
              <div className="lf-actions">
                <PrimaryButton type="submit" loading={busy}>
                  {text('Simpan', 'Save')}
                </PrimaryButton>
                {editor.profile && (
                  <SecondaryButton
                    disabled={busy}
                    onClick={() => {
                      beginGate('delete', editor.profile?.id)
                      edit(null)
                    }}
                  >
                    {text('Hapus profil', 'Delete profile')}
                  </SecondaryButton>
                )}
              </div>
            </form>
          </Modal>
        )}
        {gate && (
          <Modal
            open
            title={text('Gerbang orang tua', 'Parental gate')}
            closeLabel={text('Tutup', 'Close')}
            onClose={() => {
              if (!busy) setGate(null)
            }}
          >
            <form className="lv-stack" onSubmit={submitGate}>
              {message && <p role="alert">{message}</p>}
              <p>
                {gate.intent === 'delete'
                  ? text(
                      'Permintaan ini segera memblokir profil yang dipilih. Profil lain tetap tersedia.',
                      'This request immediately blocks the selected profile. Other profiles will remain available.',
                    )
                  : text(
                      'Verifikasi wali diperlukan untuk melanjutkan.',
                      'Guardian verification is required to continue.',
                    )}
              </p>
              {gate.challenge && (
                <TextInput
                  type="password"
                  name="proof"
                  required
                  autoComplete="off"
                  label={text('Bukti verifikasi', 'Verification proof')}
                />
              )}
              <PrimaryButton type="submit" loading={busy}>
                {gate.challenge
                  ? text('Verifikasi dan konfirmasi', 'Verify and confirm')
                  : text('Lanjutkan verifikasi', 'Continue verification')}
              </PrimaryButton>
            </form>
          </Modal>
        )}
      </div>
    </main>
  )
}
