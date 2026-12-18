import * as UI from '@/components/ui'
import type { Lab } from '@/engine/scene/registry'
import { scenes } from '@/engine/scene/registry'
import { cameraModes, presets, lens } from '@/engine/camera/Director'
import { looks } from '@/engine/lighting/rig'
import { surfaces, type Surface } from '@/engine/materials/library'
import { spells } from '@/engine/shaders/magic'
import { particles } from '@/engine/particles/emitter'
import { models } from '@/engine/assets/kit'
import { poses } from '@/engine/animation/Animator'
import { effects } from '@/engine/effects/effects'
import { mappings } from '@/engine/rendering/finish'
import type { Options } from '@/engine/scene/options'
import type { Info } from '@/engine/rendering/Driver'
import type { Quality } from '@/engine/rendering/config'
import {
  configure,
  graphics,
  modes,
  useExperience,
  useScene,
} from '@/engine/animation/experience'
import { usePreferences } from '@/stores/preferences'
import type { Mix } from '@/engine/audio/Spatial'

export function Comfort({ level }: { level: Quality }) {
  const { mode, quality, intensity } = useExperience(),
    resolved = useScene()
  return (
    <>
      <UI.Select
        label="Kualitas grafis"
        value={quality}
        options={graphics}
        onChange={(e) => configure({ quality: e.target.value as typeof quality })}
      />
      <UI.Select
        label="Mode gerak"
        options={modes}
        value={mode}
        onChange={(e) => configure({ mode: e.target.value as typeof mode })}
      />
      <UI.Slider
        label={'Intensitas efek · ' + intensity + '%'}
        min={0}
        max={100}
        step={5}
        value={intensity}
        onChange={(e) => configure({ intensity: e.target.valueAsNumber })}
      />
      <p className="lv-meta">
        Aktif · {level} · {resolved.mode}
        {resolved.system ? ' mengikuti perangkat' : ''}
      </p>
    </>
  )
}
export function AudioMix({ mix, set }: { mix: Mix; set: (mix: Mix) => void }) {
  const volume = usePreferences((s) => s.volume)
  return (
    <>
      <UI.Slider
        label="Volume utama"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(e) => usePreferences.setState({ volume: e.target.valueAsNumber })}
      />
      {(['music', 'effects', 'voice'] as const).map((key, i) => (
        <UI.Slider
          key={key}
          label={['Musik dan suasana', 'Efek spasial', 'Narasi (tanpa trek)'][i]!}
          min={0}
          max={1}
          step={0.05}
          value={mix[key]}
          onChange={(e) => set({ ...mix, [key]: e.target.valueAsNumber })}
        />
      ))}
    </>
  )
}
export function Controls3D({
  lab,
  o,
  change,
  level,
  info,
  mix,
  setMix,
}: {
  lab: Lab
  o: Options
  change: (p: Partial<Options>) => void
  level: Quality
  info?: Info
  mix: Mix
  setMix: (m: Mix) => void
}) {
  function select(field: keyof Options, label: string, options: readonly string[]) {
    return (
      <UI.Select
        label={label}
        options={options}
        value={String(o[field])}
        onChange={(e) => change({ [field]: e.target.value })}
      />
    )
  }
  function slider(field: keyof Options, label: string, min = 0, max = 2, step = 0.05) {
    return (
      <UI.Slider
        min={min}
        max={max}
        step={step}
        value={Number(o[field])}
        label={label + ' · ' + Number(o[field]).toFixed(2)}
        onChange={(e) => change({ [field]: e.target.valueAsNumber })}
      />
    )
  }
  function toggle(field: keyof Options, label: string) {
    return (
      <UI.Switch
        label={label}
        checked={Boolean(o[field])}
        onChange={(e) => change({ [field]: e.target.checked })}
      />
    )
  }
  const camera = o.lens
  const kind = scenes[lab].kind
  const lensControl = (
    key: 'yaw' | 'zoom' | 'dolly' | 'truck' | 'crane' | 'pan',
    label: string,
    min: number,
    max: number,
  ) => (
    <UI.Slider
      label={label}
      min={min}
      max={max}
      step={0.05}
      value={camera[key]}
      onChange={(e) => change({ lens: { ...camera, [key]: e.target.valueAsNumber } })}
    />
  )
  return (
    <div className="lv-stack">
      {lab === 'material' && (
        <>
          <UI.Select
            label="Material"
            options={Object.keys(surfaces)}
            value={o.material}
            onChange={(e) => {
              const material = e.target.value as Surface
              const { roughness, metalness, emission } = surfaces[material]
              change({ material, roughness, metalness, emission })
            }}
          />
          {slider('roughness', 'Kekasaran', 0, 1)}
          {slider('metalness', 'Logam', 0, 1)}
          {slider('emission', 'Pendar')}
        </>
      )}
      {lab === 'assets' && (
        <>
          {select('model', 'Model GLB', models)}
          <p className="lv-meta">
            {info?.bytes
              ? info.bytes.toLocaleString('id-ID') + ' byte · ' + info.loadMs + ' ms · GLB v1'
              : 'Pratinjau cadangan'}
          </p>
        </>
      )}
      {lab === 'shader' && select('shader', 'Shader', spells)}
      {lab === 'particle' && select('particle', 'Jenis partikel', Object.keys(particles))}
      {lab === 'effects' && select('effect', 'Efek', effects)}
      {lab === 'animation' && (
        <>
          {select('pose', 'Gerak proxy', poses)}
          {toggle('loop', 'Ulangi gerak')}
          {slider('fade', 'Crossfade (detik)', 0, 0.35, 0.01)}
        </>
      )}
      {lab === 'physics' && (
        <>
          {slider('gravity', 'Gravitasi', 1, 20, 0.1)}
          {slider('bounce', 'Pantulan', 0, 1)}
          {slider('friction', 'Gesekan', 0, 1)}
        </>
      )}
      {lab === 'audio' && <AudioMix mix={mix} set={setMix} />}
      {lab === 'quality' && <Comfort level={level} />}
      {lab === 'rendering' && (
        <>
          {select('tone', 'Pemetaan warna', Object.keys(mappings))}
          {select('aa', 'Antialias', ['Profil', 'Aktif', 'Mati'])}
          {toggle('clear', 'Latar transparan')}
        </>
      )}
      {['rendering', 'quality', 'performance'].includes(lab) && (
        <>
          {slider('scale', 'Skala resolusi', 0.55, 1.25)}
          {select('post', 'Pascaproses', ['Profil', 'Aktif', 'Mati'])}
        </>
      )}
      {lab !== 'physics' && (
        <>
          {slider('speed', 'Kecepatan', 0.25, 2, 0.25)}
          {['gallery', 'assets', 'proxy', 'exhibit'].includes(kind) &&
            slider('turn', 'Putar objek', -3.15, 3.15)}
          {['island', 'exhibit'].includes(kind) && (
            <>
              {slider('power', 'Kekuatan shader')}
              {slider('density', 'Kepadatan partikel', 0, 1)}
            </>
          )}
        </>
      )}
      {lab !== 'particle' && (
        <>
          <UI.Select
            label="Mode kamera"
            value={camera.mode}
            options={cameraModes}
            onChange={(e) =>
              change({ lens: { ...camera, mode: e.target.value as typeof camera.mode } })
            }
          />
          <UI.Select
            label="Sudut kamera"
            value={camera.preset}
            options={Object.keys(presets)}
            onChange={(e) => change({ lens: lens(e.target.value) })}
          />
          {lensControl('zoom', 'Zoom', 0.7, 1.7)}
          {lab === 'camera' && (
            <>
              {lensControl('yaw', 'Orbit', -3.15, 3.15)}
              {lensControl('pan', 'Pan', -2, 2)}
              {lensControl('dolly', 'Dolly', -0.35, 0.5)}
              {lensControl('truck', 'Truck', -2, 2)}
              {lensControl('crane', 'Crane', -1, 2)}
            </>
          )}
        </>
      )}
      {select('look', 'Pencahayaan', Object.keys(looks))}
      {['lighting', 'material', 'rendering'].includes(lab) && (
        <>
          {slider('sun', 'Cahaya utama')}
          {slider('azimuth', 'Arah cahaya', -3.15, 3.15)}
          {slider('ambient', 'Cahaya lingkungan')}
          <UI.Select
            label="Bayangan"
            options={['Profil', 'Mati', '512', '1024', '2048']}
            value={o.shadow < 0 ? 'Profil' : o.shadow === 0 ? 'Mati' : String(o.shadow)}
            onChange={(e) =>
              change({ shadow: e.target.value === 'Profil' ? -1 : Number(e.target.value) || 0 })
            }
          />
        </>
      )}
      {['shader', 'rendering', 'environment'].includes(lab) && toggle('safe', 'Material standar')}
      {lab === 'environment' && (
        <UI.SecondaryButton icon="forest" onClick={() => change({ seed: o.seed + 1 })}>
          Variasi taman
        </UI.SecondaryButton>
      )}
      {lab !== 'quality' && <Comfort level={level} />}
    </div>
  )
}
