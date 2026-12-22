import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import * as UI from '@/components/ui'
import { brand } from '@/app/brand'
import { palette, token } from '@/design/palette'
import { materials, swatch, typeScale, worlds } from '@/design/system'
import {
  CharacterDemo,
  HudDemo,
  LearningDemo,
  MotionSettings,
  ParentDemo,
  PrizeDemo,
  ScreenDemo,
  StageDemo,
  WorldDemo,
} from './Demos'
import { PreviewLabel, Section } from './Shared'
import sky from './gerbang.webp'
const groups = [
  'Fondasi',
  'Komponen',
  'Navigasi',
  'Petualangan',
  'Keluarga',
  'Aksesibilitas',
] as const
const semantic = [
  'primary',
  'secondary',
  'accent',
  'background',
  'surface',
  'elevated',
  'text',
  'secondary-text',
  'muted',
  'border',
  'focus',
  'success',
  'warning',
  'danger',
  'information',
  'reward-color',
  'disabled',
  'overlay',
]
function Foundation() {
  const { notice, show } = UI.useNotice()
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      show(value + ' disalin')
    } catch {
      show('Salin manual · ' + value)
    }
  }
  return (
    <>
      <Section
        id="palette"
        icon="palette"
        title="Palet warna"
        aside={
          <span className="studio-tip">
            <UI.Icon name="copy" size={17} /> Ketuk warna untuk menyalin
          </span>
        }
      >
        <div className="studio-palette">
          {Object.entries(palette).map(([key, name]) => {
            const hex = token('color-' + key).toUpperCase()
            return (
              <button
                className="studio-sample lv-lift"
                key={key}
                onClick={() => void copy(hex)}
                aria-label={'Salin ' + name + ' ' + hex}
              >
                <span style={{ backgroundColor: swatch('color-' + key) }} />
                <strong>{name}</strong>
                <small>{hex}</small>
              </button>
            )
          })}
        </div>
        {notice}
      </Section>
      <Section id="semantic" icon="swatch" title="Warna semantik">
        <div className="studio-semantic">
          {semantic.map((name) => (
            <span key={name}>
              <i style={{ background: swatch(name) }} />
              {name}
            </span>
          ))}
        </div>
      </Section>
      <Section id="type" icon="learning" title="Tipografi">
        <UI.GlassPanel className="studio-type">
          {typeScale.map((name, i) => (
            <div key={name}>
              <span className="lv-meta">{name}</span>
              <span data-type={name}>
                {
                  [
                    'Luminova',
                    'Ayo bermain!',
                    'Dunia Awan',
                    'Pilih dunia',
                    'Jembatan Bentuk',
                    'Selamat datang!',
                    'Berpetualang bersama.',
                    'Contoh aktivitas',
                    'Petunjuk',
                    'Mulai',
                    'Cari bentuk yang sama.',
                    '120 XP',
                    '1 6 9',
                    'A a b d I l',
                  ][i]
                }
              </span>
            </div>
          ))}
        </UI.GlassPanel>
      </Section>
      <Section id="spacing" icon="sliders" title="Jarak">
        <div className="lv-row">
          {['xs', 's', 'm', 'l', 'xl'].map((k) => (
            <div className="lv-center" key={k}>
              <i className="studio-space-sample" style={{ width: swatch('space-' + k) }} />
              {k.toUpperCase()}
            </div>
          ))}
        </div>
      </Section>
      <Section id="shape" icon="layers" title="Bentuk dan elevasi">
        <div className="lv-grid">
          {['small', 'control', 'card', 'dialog', 'pill'].map((k, i) => (
            <UI.GlassPanel
              material="solid"
              key={k}
              style={{
                borderRadius: swatch('radius-' + k),
                boxShadow: swatch('shadow-' + ['card', 'soft', 'raised', 'float', 'dialog'][i]),
              }}
            >
              {k}
            </UI.GlassPanel>
          ))}
        </div>
      </Section>
      <Section id="materials" icon="gem" title="Kaca dan material">
        <MaterialSamples />
      </Section>
    </>
  )
}
function MaterialSamples() {
  const [bg, set] = useState('Ilustrasi')
  return (
    <>
      <UI.SegmentedControl
        options={['Ilustrasi', 'Terang', 'Gelap']}
        label="Latar bahan"
        value={bg}
        onChange={set}
      />
      <div
        className={'studio-scene lv-grid ' + (bg === 'Ilustrasi' ? 'studio-art' : '')}
        style={{ backgroundColor: bg === 'Gelap' ? swatch('title') : swatch('surface') }}
      >
        {materials.map((m) => (
          <UI.GlassPanel key={m} material={m}>
            <h3>{m}</h3>
            <p>Taman cahaya</p>
          </UI.GlassPanel>
        ))}
      </div>
    </>
  )
}
function GlyphGrid({ names }: { names: UI.Glyph[] }) {
  return (
    <div className="studio-icons">
      {names.map((k) => (
        <div key={k}>
          <UI.Icon name={k} />
          <small>{k}</small>
        </div>
      ))}
    </div>
  )
}
function Components() {
  const { show, notice } = UI.useNotice()
  const [choice, set] = useState('Pagi')
  const [card, pick] = useState('')
  const [query, search] = useState('')
  const options = ['Pagi', 'Sore']
  const clicked = () => show('Tombol ditekan')
  const common = { value: choice, onChange: set, options }
  function props(title: string) {
    return { title, selected: title === card, onClick: () => pick(title) }
  }
  return (
    <>
      <Section id="buttons" icon="pointer" title="Tombol">
        <div className="lv-row">
          <UI.PrimaryButton onClick={clicked}>Mulai</UI.PrimaryButton>
          <UI.SecondaryButton onClick={clicked}>Lanjut</UI.SecondaryButton>
          <UI.GhostButton onClick={clicked}>Lewati</UI.GhostButton>
          <UI.IconButton label="Buka bantuan" icon="help" onClick={clicked} />
          <UI.FloatingActionButton label="Tambah" icon="plus" onClick={clicked} />
          <UI.PlayButton onClick={clicked} />
          <UI.BackButton onClick={clicked} />
          <UI.CloseButton onClick={clicked} />
          <UI.WorldButton world={worlds[2]} onClick={clicked} />
          <UI.RewardButton onClick={clicked} />
        </div>
        {notice}
      </Section>
      <Section id="inputs" icon="sliders" title="Input">
        <UI.GlassPanel className="lv-stack">
          <div className="lv-grid">
            <UI.TextInput label="Nama benda" placeholder="Bintang" />
            <UI.SearchInput
              label="Cari ikon"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <UI.Select
              label="Waktu"
              options={options}
              value={choice}
              onChange={(e) => set(e.target.value)}
            />
            <UI.NumberInput label="Jumlah" min={0} defaultValue={3} />
            <UI.PINInput label="PIN contoh" hint="Hanya angka uji" maxLength={4} />
            <UI.Slider label="Kecerahan contoh" defaultValue={55} />
          </div>
          <div className="lv-row">
            <UI.Checkbox label="Petunjuk" />
            <UI.Switch label="Tampilkan teks" defaultChecked />
            <UI.RadioGroup label="Suasana" {...common} />
            <UI.SegmentedControl label="Pilih waktu" {...common} />
          </div>
        </UI.GlassPanel>
      </Section>
      <Section id="icons" icon="star" title="Ikon">
        <GlyphGrid
          names={(Object.keys(UI.icons) as UI.Glyph[]).filter((k) =>
            query ? k.includes(query.toLowerCase()) : !Object.hasOwn(UI.characterIcons, k),
          )}
        />
        {!Object.keys(UI.icons).some((k) => k.includes(query.toLowerCase())) && (
          <UI.EmptyState>Ikon tidak ditemukan.</UI.EmptyState>
        )}
      </Section>
      <Section id="cards" icon="blocks" title="Kartu">
        <div className="lv-grid">
          <UI.GlassPanel>Panel kaca</UI.GlassPanel>
          <UI.GlassCard>Kartu kaca</UI.GlassCard>
          <UI.FloatingPanel>Panel mengambang</UI.FloatingPanel>
          <UI.GameCard {...props('Main')} />
          <UI.WorldCard
            world={worlds[3]}
            selected={card === 'Math'}
            onClick={() => pick('Math')}
          />
          <UI.StageCard {...props('Tahap 1')} />
          <UI.ProfileCard {...props('Bintang')} />
          <UI.AvatarCard {...props('Avatar')} />
          <UI.RewardCard {...props('Hadiah')} />
          <UI.AchievementCard {...props('Pencapaian')} />
        </div>
      </Section>
      <Section id="states" icon="check" title="Status komponen">
        <div className="lv-row">
          <UI.PrimaryButton onClick={clicked}>Siap</UI.PrimaryButton>
          <UI.PrimaryButton loading>Memuat</UI.PrimaryButton>
          <UI.SecondaryButton disabled>Nonaktif</UI.SecondaryButton>
          <UI.SecondaryButton
            selected={card === 'Yes'}
            onClick={() => pick(card === 'Yes' ? '' : 'Yes')}
          >
            Pilihan
          </UI.SecondaryButton>
          <UI.PrimaryButton locked>Terkunci</UI.PrimaryButton>
          <UI.PrimaryButton status="success" onClick={clicked}>
            Berhasil
          </UI.PrimaryButton>
          <UI.SecondaryButton status="error" onClick={clicked}>
            Periksa
          </UI.SecondaryButton>
          <UI.TextInput label="Contoh kesalahan" error="Masukkan jumlah." />
        </div>
      </Section>
      {!query && (
        <Section id="character-icons" icon="face" title="Ikon karakter">
          <GlyphGrid names={Object.keys(UI.characterIcons) as UI.Glyph[]} />
        </Section>
      )}
    </>
  )
}
function Navigation() {
  const [value, set] = useState('Rumah')
  const [panel, open] = useState('')
  const [world, visit] = useState<string>(worlds[0][0])
  const { show, notice } = UI.useNotice()
  const nav = {
    options: ['Rumah', 'Dunia', 'Profil'],
    value,
    onChange: set,
    icons: ['home', 'adventure', 'avatar'] as const,
  }
  const close = () => open('')
  const props = (title: string) => ({ title, open: panel === title, onClose: close })
  const retry = () => show('Simulasi pemulihan selesai')
  return (
    <>
      <Section id="navigation" icon="navigation" title="Navigasi">
        <UI.FloatingNavigation label="Navigasi melayang" {...nav} />
        <UI.BottomNavigation label="Menu bawah" {...nav} />
        <UI.Breadcrumb
          items={nav.options.slice(0, nav.options.indexOf(value) + 1)}
          onChange={(i) => set(nav.options[i]!)}
        />
        <UI.Tabs label="Bagian" {...nav} />
        <UI.WorldNavigation value={world} onChange={visit} />
        <UI.BackNavigation onClick={() => set('Rumah')} />
      </Section>
      <Section id="dialogs" icon="preview" title="Dialog">
        <div className="lv-row">
          {['Modal', 'Dialog', 'Konfirmasi'].map((n) => (
            <UI.PrimaryButton key={n} onClick={() => open(n)}>
              {n}
            </UI.PrimaryButton>
          ))}
        </div>
        <UI.Modal {...props('Modal')}>
          <UI.GameInstruction>Jeda sejenak</UI.GameInstruction>
          <UI.PlayButton onClick={close}>Lanjut</UI.PlayButton>
        </UI.Modal>
        <UI.Dialog {...props('Dialog')}>
          <UI.TextInput label="Nama warna" placeholder="Biru langit" />
          <UI.PrimaryButton onClick={close}>Selesai</UI.PrimaryButton>
        </UI.Dialog>
        <UI.ConfirmationDialog
          {...props('Konfirmasi')}
          onConfirm={() => {
            set('Rumah')
            visit(worlds[0][0])
            show('Pilihan dikembalikan')
          }}
        >
          Kembalikan contoh ini ke awal?
        </UI.ConfirmationDialog>
      </Section>
      <Section id="overlays" icon="layers" title="Lapisan antarmuka">
        <div className="lv-row">
          <UI.SecondaryButton onClick={() => open('Panel samping')}>
            Panel samping
          </UI.SecondaryButton>
          <UI.SecondaryButton onClick={() => open('Layar penuh')}>Layar penuh</UI.SecondaryButton>
          <UI.Popover label="Informasi">Pilih dunia yang ingin dijelajahi.</UI.Popover>
          <UI.Dropdown label="Tujuan" {...nav} />
          <UI.Tooltip label="Info gerak">Kurangi gerak melalui pengaturan.</UI.Tooltip>
        </div>
        <UI.Drawer {...props('Panel samping')}>
          <MotionSettings />
        </UI.Drawer>
        <UI.FullscreenOverlay {...props('Layar penuh')}>
          <UI.GlassPanel material="reward">
            <UI.AchievementUnlock title="Bintang pertama" />
          </UI.GlassPanel>
        </UI.FullscreenOverlay>
      </Section>
      <Section id="feedback" icon="heart" title="Umpan balik">
        <div className="lv-grid">
          <UI.PrimaryButton onClick={() => show('Petunjuk aktif')}>
            Tampilkan pesan
          </UI.PrimaryButton>
          <UI.InlineFeedback>Pilih satu bintang</UI.InlineFeedback>
          <UI.SuccessFeedback>Hebat!</UI.SuccessFeedback>
          <UI.EncouragementFeedback>Ayo coba lagi!</UI.EncouragementFeedback>
          <UI.ErrorFeedback>Contoh belum tersedia</UI.ErrorFeedback>
          <UI.LoadingIndicator />
          <UI.Skeleton />
          <UI.EmptyState>Belum ada aktivitas</UI.EmptyState>
          <UI.OfflineState>Mode luring</UI.OfflineState>
          <UI.ErrorState retry={retry}>Gambar belum tampil</UI.ErrorState>
          <UI.ConnectionLostState retry={retry}>Koneksi terputus</UI.ConnectionLostState>
        </div>
        {notice}
      </Section>
    </>
  )
}
function Adventure() {
  return (
    <>
      <Section id="hud" icon="game" title="HUD permainan">
        <div className="studio-art studio-scene">
          <HudDemo />
        </div>
      </Section>
      <Section id="stages" icon="flag" title="Tahap">
        <StageDemo />
        <div className="lv-row">
          <UI.LockedStage stage={4} reason="Selesaikan tahap 3" />
          <UI.ProgressRing value={60} />
        </div>
        <LearningDemo />
      </Section>
      <Section id="worlds" icon="world" title="Enam dunia">
        <WorldDemo />
      </Section>
      <Section id="rewards" icon="trophy" title="Hadiah dan pencapaian">
        <PrizeDemo />
      </Section>
    </>
  )
}
function Family() {
  return (
    <>
      <Section id="character" icon="avatar" title="Ruang karakter">
        <CharacterDemo />
      </Section>
      <Section id="parents" icon="parents" title="Pendamping">
        <ParentDemo />
      </Section>
    </>
  )
}
function Access() {
  return (
    <>
      <Section id="access" icon="access" title="Aksesibilitas">
        <UI.GlassPanel className="lv-stack">
          <MotionSettings quality={false} />
          <p>Gunakan Tab untuk berpindah, Enter untuk memilih, dan Esc untuk menutup dialog.</p>
          <UI.SoundButton />
        </UI.GlassPanel>
      </Section>
      <Section id="responsive" icon="monitor" title="Tampilan responsif">
        <ScreenDemo>
          <HudDemo />
        </ScreenDemo>
      </Section>
      <Section id="quality" icon="sliders" title="Kualitas grafis">
        <MotionSettings motion={false} />
        <PrizeDemo />
      </Section>
    </>
  )
}
const pages = [Foundation, Components, Navigation, Adventure, Family, Access]
export default function Showcase() {
  const [group, set] = useState<string>(groups[0])
  const Panel = pages[groups.findIndex((v) => v === group)]!
  const nav = useNavigate()
  const container = useRef<HTMLDivElement>(null)
  return (
    <>
      <section className="studio-hero" data-section="brand">
        <img src={sky} alt="" fetchPriority="high" width={2172} height={724} />
        <div className="lv-wrap studio-caption">
          <PreviewLabel />
          <h1>
            Creative <span>Studio</span>
          </h1>
          <p>
            Jelajahi warna, komponen, dan gerak
            <br className="studio-break" /> di dunia {brand.shortName}.
          </p>
          <div className="lv-row">
            <UI.PrimaryButton
              icon="blocks"
              onClick={() => {
                set('Komponen')
                container.current?.scrollIntoView({ block: 'start' })
                container.current?.focus({ preventScroll: true })
              }}
            >
              Lihat komponen
            </UI.PrimaryButton>
            <UI.SecondaryButton icon="play" onClick={() => nav('/dev/motion')}>
              Coba gerak
            </UI.SecondaryButton>
          </div>
        </div>
      </section>
      <div className="lv-wrap studio-catalog" tabIndex={-1} ref={container}>
        <UI.Tabs
          label="Kategori desain"
          options={groups}
          value={group}
          onChange={set}
          icons={['swatch', 'blocks', 'navigation', 'game', 'parents', 'access']}
        />
        <Panel />
        <div className="studio-signature">
          <UI.Jewel size={24} />
          {brand.fullName} · {brand.tagline}
        </div>
      </div>
    </>
  )
}
