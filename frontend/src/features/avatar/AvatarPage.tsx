import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { apiPath } from '@/app/environment'
import { storageKey } from '@/app/brand'
import {
  GlassPanel,
  Modal,
  PrimaryButton,
  SecondaryButton,
  Skeleton,
  TextInput,
} from '@/components/ui'
import { configure, Experience, useExperience } from '@/engine/animation/experience'
import {
  type Lumi,
  type Clip,
  swatches,
  faces,
  eyes,
  brows,
  bodies,
} from '@/engine/character/config'
import { initialControls, type Controls } from '@/engine/character/studioControls'
import { acceptsAvatar, catalog, starter, surprise } from './catalog'
import './avatar.css'

const Preview = lazy(() => import('./Preview'))
type Stored = { version: number; selections: Lumi | null; requiresReview: boolean }
type Session = {
  mode: string
  csrf: string
  active?: {
    id: string
    settings: { language: string; reducedMotion: boolean; sound: boolean; effects: boolean }
  }
}
const categories = [
  ['body', 'Tubuh', 'Body', 'body'],
  ['skin', 'Warna kulit', 'Skin', 'palette'],
  ['face', 'Wajah', 'Face', 'avatar'],
  ['eye', 'Mata', 'Eyes', 'iris'],
  ['brow', 'Alis', 'Eyebrows', 'face'],
  ['hair', 'Rambut', 'Hair', 'wind'],
  ['outfit', 'Pakaian', 'Outfit', 'wardrobe'],
  ['shoes', 'Sepatu', 'Shoes', 'feet'],
  ['trim', 'Aksesori', 'Accessories', 'star'],
] as const
type Category = (typeof categories)[number][0]
const colours = {
  skin: 'skin',
  eye: 'eyeColor',
  hair: 'hairColor',
  outfit: 'fabric',
  shoes: 'shoeColor',
  trim: 'trimColor',
} as const
const same = (a: Lumi, b: Lumi) => JSON.stringify(a) === JSON.stringify(b)
const initial: Stored = { version: 0, selections: starter, requiresReview: false }

async function api<T>(
  path: string,
  signal: AbortSignal,
  save?: { csrf: string; version: number; selections: Lumi },
) {
  const response = await fetch(apiPath(import.meta.env.VITE_API_BASE) + path, {
    method: save ? 'PUT' : 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
    headers: save
      ? {
          'Content-Type': 'application/json',
          'X-CSRF-Token': save.csrf,
          'If-Match': '"' + save.version + '"',
        }
      : undefined,
    body: save
      ? JSON.stringify({
          selections: save.selections,
          manifestVersion: catalog.manifestVersion,
          rigVersion: catalog.rigVersion,
        })
      : undefined,
  })
  if (!response.ok) throw Error(String(response.status))
  return (await response.json()).data as T
}

export default function AvatarPage() {
  const { child } = useParams()
  const demo = import.meta.env.DEV && !child
  return (
    <Experience>
      <Creator key={child ?? 'preview'} child={child} demo={demo} />
    </Experience>
  )
}

type DesignForm = {
  alias: string
  language: string
  look: Lumi | null
  busy: boolean
  error?: string
  back: () => void
  submit: (alias: string, look: Lumi) => void
}
export function Creator({
  child,
  demo,
  design,
}: {
  child?: string
  demo: boolean
  design?: DesignForm
}) {
  const [lang, setLang] = useState(design?.language ?? 'id')
  const [alias, setAlias] = useState(design?.alias ?? '')
  const validAlias = /^\p{L}[\p{L}\p{M} '’-]{0,23}$/u.test(alias.trim())
  const start = design?.look ?? starter
  const [stored, setStored] = useState<Stored | null>(
    demo ? { ...initial, selections: start } : null,
  )
  const [steps, setSteps] = useState<Lumi[]>([start])
  const [position, setPosition] = useState(0)
  const [controls, setControls] = useState(initialControls)
  const [category, choose] = useState<Category>('body')
  const [dialog, show] = useState<'reset' | 'cancel' | null>(null)
  const [notice, say] = useState('')
  const [blocked, deny] = useState(false)
  const [fault, setFault] = useState(false)
  const [busy, loading] = useState(false)
  const [settings, setSettings] = useState<Session['active']>()
  const [reload, refresh] = useState(0)
  const saveRequest = useRef<AbortController | null>(null)
  const activePulse = useRef<Promise<Response> | null>(null)
  const [verified, setVerified] = useState(demo)
  const version = stored?.version ?? 0
  const value = steps[position] ?? starter
  const dirty = !!stored && !same(value, stored.selections ?? starter)
  const path = '/children/' + child + '/avatar'
  const t = (id: string, en: string) => (lang === 'en' ? en : id)
  const change = (patch: Partial<Controls>) => setControls((o) => ({ ...o, ...patch }))
  const play = (clip: Clip) => setControls((o) => ({ ...o, clip, playId: o.playId + 1 }))

  useEffect(() => {
    if (demo) return
    const abort = new AbortController()
    const signal = abort.signal
    const channel =
      typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(storageKey('auth'))
    let loaded = false
    let checking = false
    let timer = 0

    function clear() {
      abort.abort()
      saveRequest.current?.abort()
      setStored(null)
      setSteps([starter])
      setPosition(0)
      setControls(initialControls)
      setVerified(false)
      deny(true)
    }
    if (channel) channel.onmessage = clear

    async function verify() {
      if (signal.aborted || document.hidden || checking) return
      checking = true
      window.clearTimeout(timer)
      try {
        if (!child || !/^[a-f0-9]{32}$/.test(child)) throw Error('403')
        if (saveRequest.current) return
        const session = await api<Session>('/session', signal)
        const active = session.active
        if (session.mode !== 'child' || active?.id !== child) throw Error('403')
        if (saveRequest.current) return
        activePulse.current = fetch(apiPath(import.meta.env.VITE_API_BASE) + '/family/pulse', {
          method: 'POST',
          credentials: 'same-origin',
          cache: 'no-store',
          redirect: 'error',
          headers: { 'X-CSRF-Token': session.csrf, 'Content-Type': 'application/json' },
          body: '{}',
          signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
        })
        const pulse = await activePulse.current
        if (!pulse.ok) throw Error(String(pulse.status))
        const frame = (await pulse.json()).data
        if (frame.active?.id !== child || frame.clock?.ended) throw Error('403')
        if (signal.aborted) return
        if (!loaded) {
          const record = await api<Stored>(path, signal)
          if (signal.aborted) return
          if (record.selections !== null && !acceptsAvatar(record.selections))
            throw Error('format')
          setStored(record)
          setSteps([record.selections ?? starter])
          setPosition(0)
          setLang(active.settings.language)
          setSettings(active)
          loaded = true
        }
        setVerified(!document.hidden)
        setFault(false)
      } catch (error) {
        if (!signal.aborted) {
          if (error instanceof Error && ['401', '403', '404'].includes(error.message)) clear()
          else {
            setVerified(false)
            setFault(true)
          }
        }
      } finally {
        activePulse.current = null
        checking = false
        if (!signal.aborted && !document.hidden)
          timer = window.setTimeout(() => void verify(), 4000)
      }
    }
    function visibility() {
      if (document.hidden) {
        window.clearTimeout(timer)
        setVerified(false)
      } else void verify()
    }
    function page(event: PageTransitionEvent) {
      if (event.persisted) visibility()
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pageshow', page)
    window.addEventListener('online', visibility)
    void verify()
    return () => {
      abort.abort()
      saveRequest.current?.abort()
      window.clearTimeout(timer)
      channel?.close()
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pageshow', page)
      window.removeEventListener('online', visibility)
    }
  }, [child, demo, path, reload])

  useEffect(() => {
    const before = (event: BeforeUnloadEvent) => {
      if (dirty) event.preventDefault()
    }
    window.addEventListener('beforeunload', before)
    return () => window.removeEventListener('beforeunload', before)
  }, [dirty])
  useEffect(() => {
    if (!settings) return
    const sound = useExperience.getState().sound
    configure({ sound: settings.settings.sound && settings.settings.effects })
    return () => configure({ sound })
  }, [settings])

  function edit(next: Lumi) {
    if (busy || same(value, next)) return
    if (!acceptsAvatar(next)) {
      say('incompatible')
      return
    }
    say('')
    const previous = steps.slice(Math.max(0, position - 47), position + 1)
    setSteps([...previous, next])
    setPosition(previous.length)
    if (next.outfit !== value.outfit) play('Outfit')
  }

  async function save() {
    if (demo || busy || !verified || !stored || !acceptsAvatar(value)) return
    const abort = new AbortController()
    const signal = abort.signal
    saveRequest.current?.abort()
    saveRequest.current = abort
    loading(true)
    say('')
    try {
      await activePulse.current?.catch(() => undefined)
      signal.throwIfAborted()
      const session = await api<Session>('/session', signal)
      if (session.mode !== 'child' || session.active?.id !== child) throw Error('403')
      const result = await api<Stored>(path, signal, {
        csrf: session.csrf,
        version,
        selections: value,
      })
      if (signal.aborted) return
      if (!acceptsAvatar(result.selections)) throw Error('format')
      setStored(result)
      setSteps([result.selections])
      setPosition(0)
      say('saved')
      play('Cheer')
    } catch (error) {
      if (!signal.aborted) {
        if (error instanceof Error && ['401', '403', '404'].includes(error.message)) {
          setStored(null)
          setSteps([starter])
          setPosition(0)
          deny(true)
        } else {
          say(error instanceof Error && error.message === '412' ? 'conflict' : 'failed')
        }
      }
    } finally {
      if (saveRequest.current === abort) saveRequest.current = null
      if (!signal.aborted) loading(false)
    }
  }

  const options =
    category === 'body'
      ? bodies.map((_, i) => i)
      : category === 'face'
        ? faces.map((_, i) => i)
        : category === 'eye'
          ? eyes.map((_, i) => i)
          : category === 'brow'
            ? brows.map((_, i) => i)
            : category === 'skin'
              ? []
              : category === 'trim'
                ? [-1, ...catalog.models.trim]
                : catalog.models[category]
  const palette = colours[category as keyof typeof colours]
  const status = {
    saved: t('Karakter tersimpan!', 'Character saved!'),
    incompatible: t(
      'Aksesori ini bertabrakan dengan rambut. Pilih aksesori lain atau ganti rambut.',
      'This accessory overlaps the hair. Choose another accessory or hairstyle.',
    ),
    conflict: t(
      'Karakter berubah di perangkat lain. Pilihan Anda masih ada. Muat ulang untuk membaca versi terbaru.',
      'The character changed on another device. Your choices are still here. Reload to read the latest version.',
    ),
    failed: t(
      'Penyimpanan gagal. Pilihan masih ada dan bisa dicoba lagi.',
      'Save failed. Your choices are still here. Try again.',
    ),
    canceled: t('Pilihan dikembalikan.', 'Changes reverted.'),
  }[notice]
  return (
    <main className="la-avatar-editor" lang={lang}>
      <div className="la-avatar-shell">
        <nav
          className="la-avatar-row justify-between"
          aria-label={t('Navigasi karakter', 'Character navigation')}
        >
          {design ? (
            <SecondaryButton disabled={design.busy} onClick={design.back}>
              {t('Ruang keluarga', 'Family space')}
            </SecondaryButton>
          ) : (
            <a href={import.meta.env.DEV && demo ? '/dev/character-studio' : '/keluarga'}>
              {demo ? t('Studio Lumi', 'Lumi Studio') : t('Ruang keluarga', 'Family space')}
            </a>
          )}
          <SecondaryButton onClick={() => setLang(lang === 'id' ? 'en' : 'id')}>
            {lang === 'id' ? 'English' : 'Bahasa Indonesia'}
          </SecondaryButton>
        </nav>
        <h1>{t('Yuk, Buat Karaktermu!', "Let's Create Your Character!")}</h1>
        {blocked && (
          <GlassPanel className="la-avatar-controls" material="solid">
            <p role="alert">
              {t(
                'Aktifkan profil melalui ruang keluarga setelah verifikasi wali.',
                'Activate a profile in the family space after guardian verification.',
              )}
            </p>
          </GlassPanel>
        )}
        {(!stored || !verified) &&
          !blocked &&
          (fault ? (
            <SecondaryButton
              onClick={() => {
                setFault(false)
                refresh((n) => n + 1)
              }}
            >
              {t('Gagal memuat. Coba lagi', 'Load failed. Retry')}
            </SecondaryButton>
          ) : (
            <Skeleton label={t('Memuat karakter', 'Loading character')} />
          ))}
        {stored && verified && (
          <>
            {design ? (
              <div className="mb-4 lv-stack">
                <TextInput
                  label={t('Nama panggilan', 'Nickname')}
                  autoComplete="off"
                  required
                  maxLength={24}
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  error={
                    alias && !validAlias
                      ? t(
                          'Gunakan huruf, spasi, apostrof atau tanda hubung.',
                          'Use letters, spaces, apostrophes or hyphens.',
                        )
                      : undefined
                  }
                />
                <p>
                  {t(
                    'Gunakan nama panggilan saja. Nama dan desain karakter akan disimpan di akun orang tua untuk digunakan di perangkat lain.',
                    'Use a nickname only. Your nickname and design will be saved to the parent account for use on other devices.',
                  )}
                </p>
              </div>
            ) : (
              demo && (
                <p className="mb-4">
                  {t(
                    'Pratinjau lokal. Pilihan hanya berlaku selama halaman terbuka.',
                    'Local preview. Choices last while this page is open.',
                  )}
                </p>
              )
            )}
            {stored.requiresReview && (
              <p role="status">
                {t(
                  'Avatar lama memakai katalog berbeda. Pratinjau dasar tersedia sampai Anda menyimpan pilihan pengganti.',
                  'The saved avatar uses a different catalog. The starter is shown until you save a replacement.',
                )}
              </p>
            )}
            <div className="la-avatar-grid">
              <section
                className="la-avatar-stage"
                aria-label={t('Panggung karakter', 'Character stage')}
              >
                <Suspense fallback={<Skeleton />}>
                  <Preview
                    avatar={value}
                    controls={controls}
                    change={change}
                    reduced={settings?.settings.reducedMotion ?? false}
                    lang={lang}
                  />
                </Suspense>
                <div className="la-avatar-row">
                  <SecondaryButton
                    icon="replay"
                    onClick={() => change({ angle: (controls.angle + 315) % 360 })}
                  >
                    {t('Putar kiri', 'Turn left')}
                  </SecondaryButton>
                  <SecondaryButton
                    icon="rotate"
                    onClick={() => change({ angle: (controls.angle + 45) % 360 })}
                  >
                    {t('Putar kanan', 'Turn right')}
                  </SecondaryButton>
                  <SecondaryButton
                    icon="zoomOut"
                    onClick={() => change({ zoom: Math.max(0.7, controls.zoom - 0.1) })}
                  >
                    {t('Perkecil', 'Zoom out')}
                  </SecondaryButton>
                  <SecondaryButton
                    icon="zoomIn"
                    onClick={() => change({ zoom: Math.min(1.7, controls.zoom + 0.1) })}
                  >
                    {t('Perbesar', 'Zoom in')}
                  </SecondaryButton>
                  <SecondaryButton icon="orbit" onClick={() => change({ zoom: 1, angle: 0 })}>
                    {t('Reset kamera', 'Reset camera')}
                  </SecondaryButton>
                </div>
                <div className="la-avatar-row">
                  {(
                    [
                      [0, 'Depan', 'Front'],
                      [90, 'Samping', 'Side'],
                      [180, 'Belakang', 'Back'],
                    ] as const
                  ).map(([angle, id, en]) => (
                    <SecondaryButton
                      key={angle}
                      selected={controls.angle === angle}
                      onClick={() => change({ angle })}
                    >
                      {t(id, en)}
                    </SecondaryButton>
                  ))}
                  <SecondaryButton icon="wave" onClick={() => play('Wave')}>
                    {t('Sapa', 'Say hello')}
                  </SecondaryButton>
                  <SecondaryButton icon="avatar" onClick={() => play('Thinking')}>
                    {t('Ekspresi', 'Expression')}
                  </SecondaryButton>
                  <SecondaryButton onClick={() => change({ blinkId: controls.blinkId + 1 })}>
                    {t('Kedip', 'Blink')}
                  </SecondaryButton>
                </div>
              </section>
              <GlassPanel className="la-avatar-controls lv-stack" material="solid">
                <div className="la-avatar-row" aria-label={t('Kategori', 'Categories')}>
                  {categories.map(([key, id, en, icon]) => (
                    <SecondaryButton
                      key={key}
                      icon={icon}
                      selected={category === key}
                      onClick={() => choose(key)}
                    >
                      {t(id, en)}
                    </SecondaryButton>
                  ))}
                </div>
                <div
                  className="la-avatar-options"
                  aria-label={t('Pilihan bentuk', 'Shape options')}
                >
                  {options.map((index) => {
                    const option = {
                      ...value,
                      [category]: category === 'trim' ? (index < 0 ? [] : [index]) : index,
                    }
                    const selected =
                      category === 'trim'
                        ? index < 0
                          ? value.trim.length === 0
                          : value.trim.includes(index)
                        : value[category] === index
                    const name =
                      index < 0
                        ? t('Tanpa aksesori', 'No accessory')
                        : t('Pilihan', 'Option') +
                          ' ' +
                          (options.indexOf(index) + (category === 'trim' ? 0 : 1))
                    return (
                      <SecondaryButton
                        key={index}
                        selected={selected}
                        onClick={() => edit(option)}
                      >
                        {name}
                      </SecondaryButton>
                    )
                  })}
                </div>
                {palette && (
                  <div className="la-avatar-row" aria-label={t('Pilihan warna', 'Color options')}>
                    {swatches[palette].map((color, index) => (
                      <SecondaryButton
                        key={color}
                        selected={value[palette] === index}
                        aria-label={t('Warna', 'Color') + ' ' + (index + 1)}
                        onClick={() => edit({ ...value, [palette]: index })}
                      >
                        <span className="la-avatar-swatch" style={{ backgroundColor: color }} />
                      </SecondaryButton>
                    ))}
                  </div>
                )}
                <div className="la-avatar-row">
                  <SecondaryButton
                    icon="dice"
                    disabled={busy}
                    onClick={() => edit(surprise(crypto.getRandomValues(new Uint32Array(1))[0]!))}
                  >
                    {t('Acak', 'Randomize')}
                  </SecondaryButton>
                  <SecondaryButton
                    icon="undo"
                    disabled={busy || !position}
                    onClick={() => setPosition(position - 1)}
                  >
                    {t('Urungkan', 'Undo')}
                  </SecondaryButton>
                  <SecondaryButton
                    icon="rotate"
                    disabled={busy || position >= steps.length - 1}
                    onClick={() => setPosition(position + 1)}
                  >
                    {t('Ulangi', 'Redo')}
                  </SecondaryButton>
                  <SecondaryButton icon="replay" disabled={busy} onClick={() => show('reset')}>
                    {t('Reset', 'Reset')}
                  </SecondaryButton>
                </div>
                <div className="la-avatar-row">
                  <PrimaryButton
                    icon="check"
                    loading={busy || design?.busy}
                    disabled={
                      design
                        ? !validAlias || !acceptsAvatar(value) || design.busy
                        : demo || (version > 0 && !dirty && !stored.requiresReview)
                    }
                    onClick={() => (design ? design.submit(alias.trim(), value) : void save())}
                  >
                    {t('Simpan karakter', 'Save character')}
                  </PrimaryButton>
                  <SecondaryButton disabled={busy || !dirty} onClick={() => show('cancel')}>
                    {t('Batal', 'Cancel')}
                  </SecondaryButton>
                </div>
                {design?.error && <p role="alert">{design.error}</p>}
                {status && (
                  <p role={notice === 'saved' || notice === 'canceled' ? 'status' : 'alert'}>
                    {status}
                  </p>
                )}
              </GlassPanel>
            </div>
          </>
        )}
        {dialog && (
          <Modal
            open
            title={
              dialog === 'reset'
                ? t('Reset karakter?', 'Reset character?')
                : t('Batalkan perubahan?', 'Discard changes?')
            }
            closeLabel={t('Tutup', 'Close')}
            onClose={() => show(null)}
          >
            <div className="la-avatar-row">
              <PrimaryButton
                onClick={() => {
                  if (dialog === 'reset') edit(starter)
                  else {
                    setSteps([stored?.selections ?? starter])
                    setPosition(0)
                    say('canceled')
                  }
                  show(null)
                }}
              >
                {t('Konfirmasi', 'Confirm')}
              </PrimaryButton>
              <SecondaryButton onClick={() => show(null)}>
                {t('Lanjut mengedit', 'Keep editing')}
              </SecondaryButton>
            </div>
          </Modal>
        )}
      </div>
    </main>
  )
}
