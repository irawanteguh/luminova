import { useState } from 'react'
import * as UI from '@/components/ui'
import { useScene } from '@/engine/animation/experience'
import {
  bodies,
  brows,
  eyes,
  faces,
  clips,
  swatches,
  lod,
  morphFields,
  selected,
  compatible,
  type Part,
  type Lumi,
  type Clip,
  type Catalog,
  type Colour,
} from '@/engine/character/config'
import type { Controls } from '@/engine/character/LumiScene'
import { directions, expressions, visemes } from '@/engine/character/face'
import { portraits } from '@/engine/character/timeline'
import { looks } from '@/engine/lighting/rig'
import type { Quality } from '@/engine/rendering/config'

export const sections = [
  ['Rambut', 'wind', 'hair', 'hairColor'],
  ['Wajah', 'face', 'face'],
  ['Tubuh', 'body', 'body'],
  ['Kulit', 'palette', 'skin', 'skin'],
  ['Mata', 'iris', 'eye', 'eyeColor'],
  ['Alis', 'eye', 'brow'],
  ['Busana', 'wardrobe', 'outfit', 'fabric'],
  ['Sepatu', 'feet', 'shoes', 'shoeColor'],
  ['Aksesori', 'glasses', 'trim', 'trimColor'],
  ['Avatar', 'avatar', 'base'],
  ['Klip', 'film', 'clip'],
] as const
export type Section = (typeof sections)[number]
const shades: Record<Colour, string[]> = {
  skin: ['Persik', 'Madu', 'Karamel', 'Kayu manis', 'Kakao', 'Kopi'],
  eyeColor: ['Laguna', 'Langit', 'Kenari', 'Ambar', 'Daun', 'Ungu'],
  hairColor: ['Ceri', 'Arang', 'Cokelat', 'Tembaga', 'Mapel', 'Gandum', 'Plum', 'Biru malam'],
  fabric: ['Anggur', 'Toska', 'Jingga', 'Biru', 'Mawar', 'Langit'],
  shoeColor: ['Koral', 'Kayu', 'Ungu', 'Daun', 'Merah muda', 'Laut'],
  trimColor: ['Emas', 'Merah muda', 'Mint', 'Biru'],
}
const pigment = {
  skin: 'Warna kulit',
  hairColor: 'Warna rambut',
  eyeColor: 'Warna iris',
  fabric: 'Warna busana',
  shoeColor: 'Warna sepatu',
  trimColor: 'Warna aksen',
}
const choices = { face: faces, body: bodies.map((b) => b.name), eye: eyes, brow: brows }
type Settings = {
  s: Controls
  change: (v: Partial<Controls>) => void
  play: (clip: Clip) => void
}
export function Camera({ s, change }: Pick<Settings, 's' | 'change'>) {
  return (
    <>
      <UI.Select
        label="Sudut kamera"
        options={Object.keys(portraits).slice(0, -2)}
        disabled={s.world || s.duo}
        value={s.view}
        onChange={(e) => change({ view: e.target.value as Controls['view'], zoom: 1, angle: 0 })}
      />
      <UI.Select
        label="Pencahayaan"
        options={Object.keys(looks)}
        value={s.look}
        onChange={(e) => change({ look: e.target.value as Controls['look'] })}
      />
    </>
  )
}
function ChooseClip({ s, play }: Pick<Settings, 's' | 'play'>) {
  return (
    <UI.Select
      label="Klip animasi"
      options={clips}
      value={s.clip}
      onChange={(e) => play(e.target.value as Clip)}
    />
  )
}
function Expression({ s, change }: Pick<Settings, 's' | 'change'>) {
  return (
    <UI.Select
      label="Ekspresi"
      options={Object.keys(expressions)}
      value={s.expression}
      onChange={(e) => change({ expression: e.target.value })}
    />
  )
}
function preview(file: string) {
  return <img loading="lazy" src={'/__lumi/' + file} width="192" height="208" alt="" />
}
function Specs({
  asset,
  catalog,
  level,
  clip,
  variant,
}: {
  asset: Part
  catalog: Catalog
  level: Quality
  clip?: Clip
  variant: string
}) {
  const d = clip ? catalog.motion : asset.lod[lod[level]]
  return (
    <section className="lm-spec">
      <h3>{clip ?? asset.name}</h3>
      <span>
        {clip ? 'motion.glb · ' + clip : asset.id + ' · ' + asset.kind} · {variant}
      </span>
      <dl>
        {Object.entries({
          Kompatibilitas: asset.skeleton + (asset.socket ? ' · ' + asset.socket : ''),
          Segitiga: d.triangles.toLocaleString('id-ID'),
          'Ukuran berkas': d.bytes.toLocaleString('id-ID') + ' B',
          Material: d.materials.length,
          Animasi: Object.keys(d.clips).length,
          ...(clip ? { Durasi: d.clips[clip] + ' detik' } : {}),
          Validasi: catalog.validation.errors.length
            ? 'Gagal'
            : catalog.validation.warnings.length
              ? 'Perlu ditinjau'
              : 'Lulus',
        }).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {asset.excludes.length > 0 && (
        <p>Tidak dapat dipakai bersama {asset.excludes.join(', ')}.</p>
      )}
    </section>
  )
}
export function Customizer({
  section,
  c,
  catalog,
  edit,
  gallery,
  level,
  ...settings
}: Settings & {
  section: Section
  c: Lumi
  catalog: Catalog
  edit: (v: Lumi) => void
  gallery: boolean
  level: Quality
}) {
  const [title, icon, field, color] = section
  const [held, hold] = useState<string>()
  const { s, change, play } = settings
  const preset =
    field === 'face' || field === 'body' || field === 'eye' || field === 'brow'
      ? field
      : undefined
  const compatibleParts = catalog.assets.filter((a) => a.kind === field)
  const wear = field === 'outfit' || field === 'shoes' || field === 'trim'
  const Item = wear ? UI.WardrobeItem : UI.CharacterOption
  const ids = selected(c)
  const asset =
    compatibleParts.find((a) => a.id === held && ids.includes(a.id)) ??
    compatibleParts.find((a) => ids.includes(a.id)) ??
    compatibleParts[0] ??
    catalog.assets.find((a) => a.kind === 'base')!
  const active = preset
    ? choices[preset][c[preset]]
    : field === 'skin'
      ? shades.skin[c.skin]
      : field === 'clip'
        ? s.clip
        : undefined
  const size = active ? undefined : compatibleParts.length
  function costume(part: Part) {
    if (part.kind === 'base') return c
    if (part.kind !== 'trim') return { ...c, [part.kind]: part.index }
    return {
      ...c,
      trim: c.trim.includes(part.index)
        ? c.trim.filter((i) => i !== part.index)
        : [...c.trim, part.index],
    }
  }
  return (
    <div className="lm-stack">
      <div className="lm-heading">
        <i>
          <UI.Icon name={icon} size={25} />
        </i>
        <h2>{title}</h2>
        {size !== undefined && <span>{size} pilihan</span>}
      </div>
      {field === 'trim' && (
        <p className="lv-meta">Pilih hingga tiga. Lepas ransel sebelum memakai jubah.</p>
      )}
      {field === 'outfit' && c.trim.includes(1) && (
        <p className="lv-meta">Lepas ransel untuk memakai Pemandu senja.</p>
      )}
      {compatibleParts.length > 0 && (
        <div className="lm-items">
          {compatibleParts.map((part) => {
            const next = costume(part)
            return (
              <Item
                key={part.id}
                title={part.name}
                art={preview(part.preview)}
                selected={ids.includes(part.id)}
                disabled={next.trim.length > 3 || !compatible(next)}
                onClick={() => {
                  hold(part.id)
                  edit(next)
                  if (gallery)
                    change({
                      view:
                        part.socket === 'Back'
                          ? 'Punggung'
                          : field === 'shoes'
                            ? 'Sepatu'
                            : field === 'hair'
                              ? 'Rambut'
                              : 'Seluruh tubuh',
                      zoom: 1,
                      angle: 0,
                    })
                }}
              />
            )
          })}
        </div>
      )}
      {preset && (
        <div className={gallery ? 'lm-items' : 'lm-items lm-preset'}>
          {choices[preset].map((name, i) => (
            <UI.CharacterOption
              key={name}
              title={name}
              icon={icon}
              art={gallery ? preview(catalog.variants[preset + '-' + i]!) : undefined}
              selected={c[preset] === i}
              onClick={() => edit({ ...c, [preset]: i })}
            />
          ))}
        </div>
      )}
      {color && (
        <fieldset className="lm-colors">
          <legend>{pigment[color]}</legend>
          <div>
            {swatches[color].map((hex, i) => (
              <button
                key={hex}
                type="button"
                style={{ backgroundColor: hex }}
                aria-label={shades[color][i]}
                title={shades[color][i]}
                aria-pressed={c[color] === i}
                onClick={() => edit({ ...c, [color]: i })}
              >
                {c[color] === i && <UI.Icon name="check" size={19} />}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {field === 'face' && (
        <>
          {morphFields.map((k, i) => (
            <UI.Slider
              key={k}
              label={['Pipi', 'Dagu', 'Jarak mata', 'Hidung', 'Bibir'][i]!}
              min={0}
              max={1}
              step={0.05}
              value={c[k]}
              onChange={(e) => edit({ ...c, [k]: e.target.valueAsNumber })}
            />
          ))}
          <UI.Switch
            label="Bintik pipi"
            checked={c.freckles}
            onChange={(e) => edit({ ...c, freckles: e.target.checked })}
          />
        </>
      )}
      {field === 'clip' && <ChooseClip {...settings} />}
      {gallery ? (
        <Specs
          asset={asset}
          catalog={catalog}
          level={level}
          clip={field === 'clip' ? s.clip : undefined}
          variant={preset ? preset + '-' + c[preset] + ' · ' + active : (active ?? level)}
        />
      ) : (
        <details className="lm-more">
          <summary>
            <UI.Icon name="sliders" size={19} />
            Pratinjau &amp; kamera
            <UI.Icon name="down" size={19} />
          </summary>
          <div className="lm-stack">
            <ChooseClip s={s} play={play} />
            <Expression {...settings} />
            <Camera {...settings} />
          </div>
        </details>
      )}
      {field === 'clip' && (
        <div className="lm-items">
          {clips.map((name) => (
            <UI.CharacterOption
              key={name}
              title={name}
              art={preview(catalog.variants['clip-' + name.toLowerCase()]!)}
              selected={s.clip === name}
              onClick={() => play(name)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
export function AnimationPanel({
  clip,
  voice,
  weights,
  ...settings
}: Settings & { clip: Clip; voice: () => void; weights: Record<string, number> }) {
  const { s, change, play } = settings
  const { full } = useScene()
  const [tab, set] = useState('Gerak')
  return (
    <div className="lm-stack">
      <div className="lm-heading">
        <i>
          <UI.Icon name="film" />
        </i>
        <h2>Lab animasi</h2>
      </div>
      <UI.CharacterCategoryTab
        label="Panel animasi"
        options={['Gerak', 'Wajah', 'Rig']}
        value={tab}
        onChange={set}
      />
      {!full && <p>Gerak dibatasi. Pratinjau menggunakan pose diam.</p>}
      {tab === 'Gerak' ? (
        <>
          <ChooseClip {...settings} />
          <p role="status">Aktif · {clip}</p>
          <UI.SecondaryButton icon="replay" onClick={() => play(s.clip)}>
            Putar ulang
          </UI.SecondaryButton>
          <UI.Switch
            label="Ulangi klip"
            checked={s.loop}
            onChange={(e) => {
              change({ loop: e.target.checked })
              play(s.clip)
            }}
          />
          <UI.Slider
            label={'Kecepatan · ' + s.speed + '×'}
            min={0.25}
            max={2}
            step={0.25}
            value={s.speed}
            onChange={(e) => change({ speed: e.target.valueAsNumber })}
          />
          <UI.Slider
            label={'Transisi · ' + s.fade + ' dtk'}
            min={0}
            max={0.6}
            step={0.01}
            value={s.fade}
            onChange={(e) => change({ fade: e.target.valueAsNumber })}
          />
        </>
      ) : tab === 'Wajah' ? (
        <>
          <Expression {...settings} />
          <UI.Slider
            label={'Intensitas · ' + Math.round(s.intensity * 100) + '%'}
            min={0}
            max={1}
            step={0.05}
            value={s.intensity}
            onChange={(e) => change({ intensity: e.target.valueAsNumber })}
          />
          <UI.Select
            label="Arah pandang"
            options={directions}
            value={s.gaze}
            onChange={(e) => change({ gaze: e.target.value as Controls['gaze'] })}
          />
          <UI.Switch
            label="Kedipan alami"
            checked={s.blink}
            onChange={(e) => change({ blink: e.target.checked })}
          />
          <UI.SecondaryButton
            icon="iris"
            disabled={!full}
            onClick={() => change({ blinkId: s.blinkId + 1 })}
          >
            Kedip
          </UI.SecondaryButton>
          <UI.Select
            label="Bentuk mulut"
            options={Object.keys(visemes)}
            value={s.viseme}
            onChange={(e) => change({ viseme: e.target.value })}
          />
          <UI.SecondaryButton icon="audio" disabled={!full} onClick={voice}>
            Coba nada dan gerak bibir
          </UI.SecondaryButton>
        </>
      ) : (
        <>
          <UI.Switch
            label="Lihat kerangka"
            checked={s.rig}
            onChange={(e) => change({ rig: e.target.checked })}
          />
          <h3>Bobot wajah</h3>
          <dl className="lm-weights">
            {Object.entries(weights).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v.toFixed(2)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <Camera {...settings} />
    </div>
  )
}
