import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { brand } from '@/app/brand'
import {
  Experience,
  useScene,
  useExperience,
  configure,
  graphics,
  modes,
} from '@/engine/animation/experience'
import type { Spatial } from '@/engine/audio/Spatial'
import { initialQuality } from '@/engine/rendering/profiles'
import type { Quality } from '@/engine/rendering/config'
import { Icon, PlayButton, Jewel, IconButton, ErrorFeedback } from '@/components/ui'
import { copy } from './copy'
import {
  entrance,
  languages,
  outfits,
  readChoice,
  saveChoice,
  shouldOpen,
  resolveStage,
  type Phase,
} from './story'
import { Navigation, type DialogName } from './Navigation'
import { Sky } from './Sky'
import { Theatre } from './Theatre'
import type { Cue } from './Scene'
import './landing.css'
import { Chapters, Footer } from './Chapters'
export default function LandingPage() {
  return (
    <Experience>
      <Landing />
    </Experience>
  )
}
function Landing() {
  const { level, visible, full, overlay } = useScene()
  const quality = useExperience((s) => s.quality)
  const [lang, language] = useState(() => readChoice('language', languages, 'id'))
  const t = copy[lang],
    location = useLocation(),
    navigate = useNavigate()
  const auth = location.pathname === entrance
  const [modal, change] = useState<DialogName>(null)
  const [paused, freeze] = useState(false),
    [sound, audible] = useState(false),
    [audioError, audioFailed] = useState(false)
  const audio = useRef<Spatial | undefined>(undefined)
  const [activeAudio, setActiveAudio] = useState<Spatial>()
  const [phase, mark] = useState<Phase>('loading')
  const [adaptive, lower] = useState<Quality>()
  const [intro, open] = useState(() =>
    shouldOpen(
      !full || auth,
      readChoice('welcome', ['yes', 'no'], 'no', true) === 'yes',
      location.hash,
    ),
  )
  const [cue, pose] = useState<Cue>({ id: 0, clip: 'Idle' })
  const [look, setLook] = useState(outfits[0]!)
  const [angle, rotate] = useState(0)
  const last = useRef(-Infinity)
  const done = useCallback(() => {
    open(false)
    saveChoice('welcome', 'yes', true)
  }, [])
  const failed = useCallback(() => {
    mark((s) => resolveStage(s, 'error'))
    done()
  }, [done])
  const drawn = useCallback(() => mark((s) => resolveStage(s, 'draw')), [])
  const animate = useCallback((clip: Cue['clip']) => pose((c) => ({ id: c.id + 1, clip })), [])
  useEffect(() => {
    configure({
      quality: readChoice('graphics', graphics, 'Otomatis'),
      mode: readChoice('motion', modes, 'Penuh'),
      sound: false,
    })
    return () => {
      audio.current?.dispose()
      audio.current = undefined
      configure({ quality: 'Otomatis', mode: 'Penuh', sound: false })
    }
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    const title = auth ? t.auth + ' · ' + brand.shortName : brand.fullName + ' · ' + t.intro
    document.title = title
    const meta = {
      'meta[name="description"]': t.description,
      'meta[property="og:title"]': title,
      'meta[property="og:description"]': t.description,
      'meta[property="og:locale"]': lang === 'id' ? 'id_ID' : 'en_US',
      'meta[name="robots"]': import.meta.env.DEV || auth ? 'noindex, nofollow' : 'index, follow',
    }
    for (const [selector, content] of Object.entries(meta))
      document.querySelector(selector)?.setAttribute('content', content)
  }, [lang, t, auth])
  useEffect(() => {
    if (!full || paused || auth) done()
  }, [full, paused, auth, done])
  useEffect(() => {
    if (location.hash && !auth) {
      const frame = requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView(),
      )
      return () => cancelAnimationFrame(frame)
    }
  }, [location.hash, auth])
  useEffect(() => {
    audio.current?.mix(
      visible && sound && !overlay ? 0.36 : 0,
      { music: 0.55, effects: 0.75, voice: 0 },
      true,
    )
  }, [sound, visible, overlay])
  async function toggle() {
    if (sound) {
      audible(false)
      return
    }
    try {
      if (!audio.current) audio.current = new (await import('@/engine/audio/Spatial')).Spatial()
      await audio.current.unlock()
      setActiveAudio(audio.current)
      audio.current.cue('star', [0, 1, 2])
      audible(true)
      audioFailed(false)
    } catch {
      audible(false)
      audioFailed(true)
    }
  }
  function start() {
    done()
    change(null)
    animate('Cheer')
    if (sound) audio.current?.cue('portal', [0, 1, 1])
    navigate(entrance, { state: { fromLanding: true } })
  }
  function back() {
    if (location.state?.fromLanding) navigate(-1)
    else navigate('/', { replace: true })
  }
  function switchLanguage() {
    const next = lang === 'id' ? 'en' : 'id'
    language(next)
    saveChoice('language', next)
  }
  function wave() {
    if (performance.now() - last.current < 1300) return
    last.current = performance.now()
    done()
    animate('Wave')
    if (sound) audio.current?.cue('star', [0, 1, 1])
  }
  const automatic = quality === 'Otomatis'
  const [touchDisplay] = useState(() => matchMedia('(pointer: coarse)').matches)
  const current = automatic
    ? (adaptive ?? initialQuality(level, touchDisplay, devicePixelRatio))
    : level
  return (
    <div
      className="la"
      data-stage={phase}
      data-intro={intro}
      data-mode={current}
      data-still={!full || paused || !visible || overlay}
      data-quiet={!full || paused || !visible}
    >
      <Navigation
        {...{
          lang,
          auth,
          back,
          switchLanguage,
          sound,
          toggle,
          pause: paused,
          freeze: () => freeze(!paused),
          start,
          modal,
          change,
        }}
      />
      <main>
        <section id="welcome" aria-labelledby="welcome-title" tabIndex={-1}>
          <Sky />
          <div className="la-hero la-width">
            <div className="la-copy">
              <p className="la-kicker">
                <Icon name="spark" size={21} />
                {t.intro}
              </p>
              <h1 id="welcome-title">
                {t.title[0]}
                <br />
                <em>
                  {t.title[1]}
                  <br />
                  <span>
                    {t.title[2]}
                    <svg aria-hidden="true" viewBox="0 0 308 24" preserveAspectRatio="none">
                      <path
                        d="M4 20Q128 -14 302 14Q306 17 301 18Q128 6 7 24Q1 25 4 20Z"
                        fill="currentColor"
                      />
                    </svg>
                  </span>
                </em>
              </h1>
              <p className="la-desc">{t.description}</p>
              <div className="la-actions">
                <PlayButton onClick={start}>{t.start}</PlayButton>
                <a href="#worlds" className="la-explore" onClick={done}>
                  <Icon name="adventure" size={23} />
                  {t.explore}
                </a>
              </div>
            </div>
            <div className="la-slot" data-slot="island">
              <img
                className="la-poster"
                alt={t.ready}
                fetchPriority="high"
                src="/adventure/arrival.webp"
                srcSet="/adventure/arrival-sm.webp 800w, /adventure/arrival.webp 1125w"
                sizes="(max-width: 52rem) 100vw, 60vw"
                width={1125}
                height={1013}
              />
              {phase === 'live' && (
                <button className="la-touch" onClick={wave} aria-label={t.greet} />
              )}
            </div>
          </div>
          <a className="la-scroll" href="#worlds" onClick={done}>
            {t.scroll}
            <Icon name="down" size={20} />
          </a>
          <div className="la-status">
            {phase === 'loading' && (
              <span role="status">
                <Jewel size={21} />
                {t.wait}
              </span>
            )}
            {phase === 'fallback' ? (
              <button title={t.fallback} onClick={() => mark('loading')}>
                <Icon name="replay" size={17} />
                {t.retry}
              </button>
            ) : (
              intro && (
                <button onClick={done}>
                  {t.skip}
                  <Icon name="next" size={17} />
                </button>
              )
            )}
          </div>
        </section>
        {audioError && (
          <div className="lv-toast lv-row">
            <ErrorFeedback>{t.audioError}</ErrorFeedback>
            <IconButton icon="close" label={t.close} onClick={() => audioFailed(false)} />
          </div>
        )}
        <Chapters
          {...{
            t,
            look,
            setLook,
            angle,
            rotate,
            animate,
            start,
            phase,
            switchLanguage,
            change,
            lang,
            paused,
            chime: () => {
              if (sound) audio.current?.cue('star', [0, 1, 2])
            },
          }}
        />
      </main>
      <Footer {...{ t, switchLanguage, change, lang }} />
      {phase !== 'fallback' && (
        <Theatre
          {...{
            phase,
            paused,
            level: current,
            look,
            angle,
            cue,
            intro,
            automatic,
            slow: lower,
            drawn,
            failed,
            done,
            audio: activeAudio,
          }}
        />
      )}
    </div>
  )
}
