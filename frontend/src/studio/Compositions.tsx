import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { brand } from '@/app/brand'
import * as UI from '@/components/ui'
import {
  CharacterDemo,
  HudDemo,
  LearningDemo,
  ParentDemo,
  ScreenDemo,
  StageDemo,
  WorldDemo,
} from './Demos'
import { PreviewLabel } from './Shared'
import './previews.css'
export const compositions = [
  ['landing', 'Pembuka', 'home'],
  ['login', 'Masuk', 'lock'],
  ['profiles', 'Pilih profil', 'profile'],
  ['character', 'Ruang karakter', 'wardrobe'],
  ['adventure', 'HUD petualangan', 'adventure'],
  ['worlds', 'Pilih dunia', 'world'],
  ['stages', 'Pilih tahap', 'flag'],
  ['gameplay', 'Aktivitas', 'game'],
  ['reward', 'Perayaan', 'trophy'],
  ['parents', 'Ringkasan orang tua', 'parents'],
] as const
function Login() {
  const [dialog, open] = useState(true)
  return (
    <div className="studio-art comp-landing">
      <UI.PrimaryButton icon="lock" onClick={() => open(true)}>
        Buka dialog masuk
      </UI.PrimaryButton>
      <UI.Modal title="Masuk sebagai orang tua" open={dialog} onClose={() => open(false)}>
        <PreviewLabel />
        <p>Contoh tampilan. Tidak ada akun yang terhubung.</p>
        <UI.PrimaryButton icon="lock" disabled>
          Masuk
        </UI.PrimaryButton>
        <UI.GhostButton onClick={() => open(false)}>Kembali</UI.GhostButton>
      </UI.Modal>
    </div>
  )
}
function Preview({ slug, go }: { slug: string; go: (s: string) => void }) {
  const [profile, set] = useState('')
  switch (slug) {
    case 'landing':
      return (
        <div className="studio-art comp-landing">
          <UI.GlassPanel className="lv-stack" material="elevated">
            <UI.Jewel size={66} />
            <h2>{brand.shortName}</h2>
            <p>{brand.tagline}</p>
            <UI.PlayButton onClick={() => go('profiles')}>Mulai</UI.PlayButton>
          </UI.GlassPanel>
        </div>
      )
    case 'login':
      return <Login />
    case 'profiles':
      return (
        <UI.GlassPanel className="lv-stack">
          <UI.GameInstruction>Siapa yang bermain?</UI.GameInstruction>
          <div className="lv-grid">
            {(['Bintang', 'Awan', 'Mentari'] as const).map((name, i) => (
              <UI.ProfileCard
                key={name}
                title={name}
                art={<UI.AvatarFrame icon={(['star', 'gem', 'sun'] as const)[i]} label={name} />}
                selected={name === profile}
                onClick={() => set(name)}
              />
            ))}
          </div>
          <div className="lv-center">
            <UI.PrimaryButton icon="forward" disabled={!profile} onClick={() => go('character')}>
              Lanjut
            </UI.PrimaryButton>
          </div>
        </UI.GlassPanel>
      )
    case 'character':
      return <CharacterDemo />
    case 'adventure':
      return (
        <ScreenDemo>
          <div className="studio-art comp-scene">
            <HudDemo back={() => go('worlds')} />
            <UI.PrimaryButton icon="map" onClick={() => go('worlds')}>
              Peta dunia
            </UI.PrimaryButton>
          </div>
        </ScreenDemo>
      )
    case 'worlds':
      return <WorldDemo enter={() => go('stages')} />
    case 'stages':
      return (
        <div className="studio-art comp-scene">
          <StageDemo enter={() => go('gameplay')} />
        </div>
      )
    case 'gameplay':
      return (
        <HudDemo back={() => go('stages')}>
          <LearningDemo />
        </HudDemo>
      )
    case 'reward':
      return (
        <div className="studio-art comp-scene">
          <UI.GameResultPanel stars={3} coins={12} xp={75} onContinue={() => go('stages')} />
        </div>
      )
    case 'parents':
      return <ParentDemo />
  }
}
export default function Compositions({ slug }: { slug?: string }) {
  const navigate = useNavigate()
  const go = (s: string) => navigate('/dev/compositions/' + s)
  const i = compositions.findIndex((c) => c[0] === slug)
  if (slug && i < 0) return <Navigate to="/dev/compositions" replace />
  return (
    <div className="lv-wrap studio-space lv-stack comp-shell">
      <PreviewLabel />
      <div className="lv-row lv-spread comp-heading">
        <h1>{compositions[i]?.[1] ?? 'Komposisi'}</h1>
        {slug && (
          <UI.BackButton
            aria-label="Semua komposisi"
            onClick={() => navigate('/dev/compositions')}
          >
            <span className="comp-back-label">Semua komposisi</span>
          </UI.BackButton>
        )}
      </div>
      {slug ? (
        <>
          <Preview key={slug} slug={slug} go={go} />
          <nav className="lv-row lv-spread" aria-label="Urutan pratinjau">
            <UI.BackButton disabled={!i} onClick={() => go(compositions[i - 1]![0])}>
              Sebelumnya
            </UI.BackButton>
            <span className="lv-meta">
              {i + 1} / {compositions.length}
            </span>
            <UI.SecondaryButton
              icon="forward"
              disabled={i === compositions.length - 1}
              onClick={() => go(compositions[i + 1]![0])}
            >
              Berikutnya
            </UI.SecondaryButton>
          </nav>
        </>
      ) : (
        <div className="comp-index">
          {compositions.map(([key, label, icon], n) => (
            <UI.GameCard
              key={key}
              title={label}
              material={n === 8 ? 'reward' : 'floating'}
              art={
                <span className="comp-symbol">
                  <UI.Icon name={icon} size={38} />
                </span>
              }
              onClick={() => go(key)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
