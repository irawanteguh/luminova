import { useState, useEffect } from 'react'
import { brand } from '@/app/brand'
import * as UI from '@/components/ui'
import { graphics, useExperience, useScene, configure } from '@/engine/animation/experience'
import { copy, destinations } from './copy'
import { ParentSignIn } from './ParentSignIn'
import { chapter, saveChoice, type Language } from './story'
export function Wordmark() {
  return (
    <a className="la-word" href="#welcome" aria-label={brand.shortName}>
      <UI.Jewel size={43} />
      {brand.shortName}
    </a>
  )
}
export type DialogName = 'menu' | 'settings' | 'privacy' | 'access' | null
type Tools = {
  auth: boolean
  back: () => void
  lang: Language
  switchLanguage: () => void
  sound: boolean
  toggle: () => void
  pause: boolean
  freeze: () => void
  start: () => void
  modal: DialogName
  change: (m: DialogName) => void
}
export function Navigation({
  lang,
  auth,
  back,
  switchLanguage,
  sound,
  toggle,
  pause,
  freeze,
  start,
  modal,
  change,
}: Tools) {
  const t = copy[lang],
    { quality, mode } = useExperience(),
    { system } = useScene()
  const [active, at] = useState(0)
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('main section[id]'))
    function update() {
      const visible = sections
        .filter((e) => e.getBoundingClientRect().top <= innerHeight * 0.43)
        .at(-1)
      at(chapter(visible?.id ?? 'welcome'))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  const links = destinations.map((name, i) => (
    <a
      key={name}
      href={'#' + name}
      aria-current={active === i ? 'location' : undefined}
      onClick={() => change(null)}
    >
      {t.nav[i]}
    </a>
  ))
  const more = (
    <UI.IconButton label={t.settings} icon="settings" onClick={() => change('settings')} />
  )
  const sign = (
    <UI.SecondaryButton className="la-sign" icon="profile" onClick={start}>
      {t.sign}
    </UI.SecondaryButton>
  )
  return (
    <>
      <a className="la-skip" href="#welcome">
        {t.keyboard}
      </a>
      <header className="la-nav">
        <Wordmark />
        <nav aria-label={t.menu}>{links}</nav>
        <div className="la-tools">
          <button
            type="button"
            className="la-lang"
            aria-label={lang.toUpperCase() + ' · ' + t.lang}
            title={t.lang}
            onClick={switchLanguage}
          >
            <UI.Icon name="world" size={20} />
            {lang.toUpperCase()}
          </button>
          <UI.IconButton
            label={t.sound}
            icon={sound ? 'audio' : 'mute'}
            selected={sound}
            onClick={toggle}
          />
          <span className="la-wide">{more}</span>
          <span className="la-wide">{sign}</span>
          <span className="la-small">
            <UI.IconButton
              label={t.menu}
              icon="grid"
              aria-expanded={modal === 'menu'}
              onClick={() => change('menu')}
            />
          </span>
        </div>
      </header>
      <UI.Modal
        title={
          auth
            ? t.auth
            : modal === 'privacy'
              ? t.privacy
              : modal === 'access'
                ? t.access
                : modal === 'menu'
                  ? t.menu
                  : t.settings
        }
        closeLabel={t.close}
        open={auth || !!modal}
        onClose={auth ? back : () => change(null)}
      >
        {auth ? (
          <>
            <ParentSignIn t={t} lang={lang} />
            <UI.SecondaryButton icon="back" onClick={back}>
              {t.back}
            </UI.SecondaryButton>
          </>
        ) : modal === 'menu' ? (
          <>
            <nav className="la-menu" aria-label={t.menu}>
              {links}
            </nav>
            <div className="lv-row">
              {sign}
              {more}
            </div>
          </>
        ) : modal === 'privacy' ? (
          <p>{t.privacyText}</p>
        ) : modal === 'access' ? (
          <p>{t.help}</p>
        ) : (
          <>
            <UI.Select
              label={t.quality}
              options={t.levels}
              value={t.levels[graphics.indexOf(quality)]}
              onChange={(event) => {
                const value = graphics[event.target.selectedIndex]!
                configure({ quality: value })
                saveChoice('graphics', value)
              }}
            />
            <UI.Switch label={t.pause} checked={pause} onChange={freeze} />
            <UI.Switch
              label={t.motion}
              disabled={system}
              checked={system || mode !== 'Penuh'}
              onChange={(e) => {
                const value = e.target.checked ? 'Dikurangi' : 'Penuh'
                configure({ mode: value })
                saveChoice('motion', value)
              }}
            />
            <UI.Switch label={t.sound} checked={sound} onChange={toggle} />
          </>
        )}
      </UI.Modal>
    </>
  )
}
