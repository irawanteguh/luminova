import { useState, type CSSProperties } from 'react'
import { motion } from 'motion/react'
import { brand } from '@/app/brand'
import { Icon, Jewel, SecondaryButton, PlayButton, RewardReveal } from '@/components/ui'
import { useScene, motionTransition } from '@/engine/animation/experience'
import type { Lumi } from '@/engine/character/config'
import { swatches } from '@/engine/character/config'
import { worldNames, fields, type Words } from './copy'
import { angleStep, outfits, type Language, type Phase } from './story'
import type { Cue } from './Scene'
import { Wordmark, type DialogName } from './Navigation'
import './chapters.css'

type Props = {
  t: Words
  look: Lumi
  setLook: (c: Lumi) => void
  angle: number
  rotate: (angle: number) => void
  animate: (name: Cue['clip']) => void
  phase: Phase
  start: () => void
  switchLanguage: () => void
  change: (m: DialogName) => void
  lang: Language
  paused: boolean
  chime: () => void
}
const tones = ['coral', 'sky', 'mint', 'sun', 'magic', 'peach']
const accents = (i: number) => ({ '--isle': 'var(--color-' + tones[i] + ')' }) as CSSProperties
const glyphs = ['avatar', 'map', 'puzzle', 'flag', 'star'] as const
const photo = (i: number) => '/adventure/portrait-' + i + '.webp'
const photos = (i: number) => '/adventure/portrait-' + i + '-sm.webp 384w, ' + photo(i) + ' 793w'
const miniature = (i: number) => '/adventure/world-' + i + '.webp'
function Discovery({ t, chime, paused }: Pick<Props, 't' | 'chime' | 'paused'>) {
  const [index, pick] = useState(0)
  const { mode, full } = useScene()
  const motionOK = full && !paused
  return (
    <section
      id="worlds"
      className="la-discovery la-chapter"
      aria-labelledby="world-head"
      style={accents(index)}
    >
      <div className="la-width">
        <div className="la-center">
          <p className="la-kicker">
            <Icon name="map" />
            {t.nav[1]}
          </p>
          <h2 id="world-head">{t.worlds}</h2>
          <p>{t.select}</p>
        </div>
        <div className="la-atlas">
          <div className="la-map" role="group" aria-label={t.nav[1]}>
            <svg viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M80 107Q112 33 300 92T522 85Q617 194 510 281T295 297Q200 384 95 299T80 107Z"
                fill="none"
                stroke="var(--color-magic)"
                opacity=".5"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="6 14"
              />
            </svg>
            {worldNames.map((name, i) => (
              <button
                key={name}
                style={accents(i)}
                aria-pressed={index === i}
                onClick={() => {
                  pick(i)
                  chime()
                }}
              >
                <img width="480" height="480" loading="lazy" src={miniature(i)} alt="" />
                <span>
                  {index === i && <Icon name="check" size={18} />}
                  {name}
                </span>
              </button>
            ))}
          </div>
          <div className="la-focus" aria-live="polite" aria-atomic="true">
            <motion.div
              key={index}
              initial={motionOK ? { opacity: 0.35, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={motionTransition('panel', mode, 'panel')}
            >
              <div className="la-portal" aria-hidden="true">
                <img src={miniature(index)} loading="lazy" width="480" height="480" alt="" />
                <Jewel size={46} />
                <Jewel size={30} />
              </div>
              <p className="la-world-label">{t.categories[index]}</p>
              <h3>{worldNames[index]}</h3>
              <p>{t.ideas[index]}</p>
            </motion.div>
            <small>
              <Icon name="info" size={16} /> {t.planned}
            </small>
          </div>
        </div>
      </div>
    </section>
  )
}
const menu = {
  skin: [1, 3, 4],
  hair: [0, 2, 4],
  hairColor: [0, 3, 1],
  outfit: [0, 1, 2],
  eyeColor: [0, 3, 5],
  trim: [-1, 0, 2],
}
function Wardrobe({ t, look, setLook, angle, rotate, animate, phase }: Props) {
  const [index, choose] = useState(0)
  const [category, select] = useState(1)
  const field = fields[category]!
  const live = phase === 'live'
  function edit(i: number) {
    const value = menu[field][i]!
    const patch =
      field === 'trim'
        ? { trim: value === -1 ? [] : [value] }
        : field === 'outfit'
          ? { outfit: value, fabric: [0, 1, 4][i]! }
          : { [field]: value }
    setLook({ ...look, ...patch })
    animate('Outfit')
  }
  return (
    <section id="lumi" className="la-chapter la-dress" aria-labelledby="dress-head">
      <div className="la-width la-split">
        <div className="la-model">
          <div className="la-slot" data-slot="portrait">
            <img
              className="la-poster"
              loading="lazy"
              src={photo(index)}
              srcSet={photos(index)}
              sizes="(max-width: 52rem) 90vw, 40vw"
              width="700"
              height="760"
              alt={t.photo}
            />
          </div>
          {live && (
            <div className="la-controls">
              <SecondaryButton icon="rotate" onClick={() => rotate(angleStep(angle, 45))}>
                {t.rotate}
              </SecondaryButton>
              <SecondaryButton icon="wave" onClick={() => animate('Wave')}>
                {t.wave}
              </SecondaryButton>
              <SecondaryButton icon="hint" onClick={() => animate('Thinking')}>
                {t.think}
              </SecondaryButton>
            </div>
          )}
        </div>
        <div className="la-fit">
          <p className="la-kicker">
            <Icon name="wardrobe" />
            {t.dress}
          </p>
          <h2 id="dress-head">{t.meet}</h2>
          <p>{live ? t.try : t.imageOnly}</p>
          <div className="la-controls" role="group" aria-label={t.styles}>
            {t.looks.map((name, i) => (
              <button
                className="la-preset"
                aria-pressed={index === i}
                key={name}
                onClick={() => {
                  choose(i)
                  setLook(outfits[i]!)
                  rotate(0)
                  animate('Outfit')
                }}
              >
                <img
                  width="52"
                  height="52"
                  loading="lazy"
                  src={photo(i)}
                  srcSet={photos(i)}
                  sizes="52px"
                  alt=""
                />
                {name}
                {index === i && <Icon name="check" size={16} />}
              </button>
            ))}
          </div>
          {live && (
            <>
              <div className="la-filter" role="group" aria-label={t.dress}>
                {t.labels.map((name, i) => (
                  <button key={name} aria-pressed={i === category} onClick={() => select(i)}>
                    {name}
                  </button>
                ))}
              </div>
              <div
                className="la-controls la-choices"
                role="group"
                aria-label={t.labels[category]}
              >
                {t.options[category]!.map((name, i) => {
                  const value = menu[field][i]!
                  const color =
                    field === 'eyeColor' || field === 'hairColor' || field === 'skin'
                      ? swatches[field][value]
                      : undefined
                  const chosen =
                    field === 'trim'
                      ? (!look.trim.length && value === -1) || look.trim.includes(value)
                      : look[field] === value
                  return (
                    <button key={name} aria-pressed={chosen} onClick={() => edit(i)}>
                      {color ? (
                        <i style={{ backgroundColor: color }} />
                      ) : (
                        <Icon
                          name={
                            field === 'hair'
                              ? 'wind'
                              : field === 'outfit'
                                ? 'wardrobe'
                                : 'glasses'
                          }
                          size={19}
                        />
                      )}
                      {name}
                      {chosen && <Icon name="check" size={16} />}
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
function Trail({ t, paused, chime }: Pick<Props, 't' | 'paused' | 'chime'>) {
  const [selected, select] = useState(0),
    [stars, celebrate] = useState(0)
  const { full } = useScene()
  return (
    <>
      <section id="journey" className="la-path la-chapter" aria-labelledby="path-head">
        <div className="la-width la-center">
          <p className="la-kicker">
            <Icon name="adventure" />
            {t.path}
          </p>
          <h2 id="path-head">{t.journey}</h2>
          <p>{t.roadmap}</p>
          <div className="la-steps">
            <svg aria-hidden="true" viewBox="0 0 1000 180" preserveAspectRatio="none">
              <path
                d="M90 126 C245 126 157 37 305 37 S362 126 500 126 S565 37 700 37 S755 126 910 126"
                stroke="var(--accent)"
                strokeWidth="5"
                strokeDasharray="7 14"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            <ol>
              {t.steps.map((name, i) => (
                <li key={name}>
                  <button
                    onClick={() => {
                      select(i)
                      chime()
                    }}
                    aria-pressed={selected === i}
                    style={accents([4, 1, 2, 5, 3][i]!)}
                  >
                    <span>
                      <Icon name={glyphs[i]!} size={38} />
                      <b>{i + 1}</b>
                    </span>
                    {name}
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <p className="la-milestone" aria-live="polite">
            <Icon name="spark" size={21} />
            {t.stepText[selected]}
          </p>
        </div>
      </section>
      <section id="stars" className="la-stars la-chapter" aria-labelledby="stars-title">
        <div className="la-width">
          <div className="la-prize">
            {stars && full && !paused ? (
              <RewardReveal key={stars} title={t.thanks} />
            ) : (
              <>
                <Jewel size={104} />
                <b role="status">{stars ? t.thanks : t.example}</b>
              </>
            )}
          </div>
          <div>
            <h2 id="stars-title">{t.reward}</h2>
            <p>{t.stars}</p>
          </div>
          <SecondaryButton
            icon="spark"
            onClick={() => {
              celebrate(stars + 1)
              chime()
            }}
          >
            {t.celebrate}
          </SecondaryButton>
        </div>
      </section>
    </>
  )
}
function Parents({ t }: { t: Words }) {
  return (
    <section id="parents" className="la-chapter la-family" aria-labelledby="parents-title">
      <div className="la-width la-split">
        <div>
          <p className="la-kicker">
            <Icon name="parents" />
            {t.parents}
          </p>
          <h2 id="parents-title">{t.parentTitle}</h2>
          <p>{t.family}</p>
          <div className="la-questions">
            {t.questions.map((q, i) => (
              <details key={i}>
                <summary>
                  {q}
                  <Icon name="down" size={21} />
                </summary>
                <p>{t.answers[i]}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="la-siblings" role="img" aria-label={t.group}>
          <img
            loading="lazy"
            src={photo(1)}
            srcSet={photos(1)}
            sizes="(max-width: 52rem) 46vw, 26vw"
            width="700"
            height="760"
            alt=""
          />
          <img
            loading="lazy"
            src={photo(2)}
            srcSet={photos(2)}
            sizes="(max-width: 52rem) 46vw, 26vw"
            width="700"
            height="760"
            alt=""
          />
          <Jewel size={70} />
          <Jewel size={39} />
        </div>
      </div>
    </section>
  )
}
export function Chapters(props: Props) {
  const { t, start } = props
  return (
    <>
      <Discovery {...props} />
      <Wardrobe {...props} />
      <Trail {...props} />
      <Parents t={t} />
      <section id="adventure" className="la-end la-chapter" aria-labelledby="end-title">
        <div className="la-width la-split">
          <div className="la-slot" data-slot="gate">
            <div role="img" aria-label={t.portal} className="la-poster" />
          </div>
          <div>
            <Jewel size={58} />
            <h2 id="end-title">{t.end}</h2>
            <p>{t.final}</p>
            <PlayButton onClick={start}>{t.start}</PlayButton>
          </div>
        </div>
      </section>
    </>
  )
}
export function Footer({
  t,
  switchLanguage,
  change,
  lang,
}: Pick<Props, 't' | 'switchLanguage' | 'change' | 'lang'>) {
  return (
    <footer className="la-footer">
      <div className="la-width">
        <div>
          <Wordmark />
          <p>{t.footer}</p>
        </div>
        <div className="la-links">
          <a href="#worlds">{t.nav[1]}</a>
          <a href="#parents">{t.parents}</a>
          <button onClick={() => change('privacy')}>{t.privacy}</button>
          <button onClick={() => change('access')}>{t.access}</button>
          <button aria-label={lang.toUpperCase() + ' · ' + t.lang} onClick={switchLanguage}>
            <Icon name="world" size={20} /> {lang.toUpperCase()}
          </button>
        </div>
        <small>
          © {new Date().getFullYear()} {brand.fullName}
        </small>
      </div>
    </footer>
  )
}
