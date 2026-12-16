import { lazy, Suspense, useEffect, useState } from 'react'
import { NavLink, useLocation, Navigate } from 'react-router'
import { brand, pageTitle } from '@/app/brand'
import { Experience, TransitionPage, useScene } from '@/engine/animation/experience'
import { Icon, IconButton, Jewel, LoadingIndicator, Drawer, SoundButton } from '@/components/ui'
import { Settings } from './Demos'
import './studio.css'
const Showcase = lazy(() => import('./Showcase'))
const MotionLab = lazy(() => import('./MotionLab'))
const Compositions = lazy(() => import('./Compositions'))
const links = [
  ['design-system', 'Sistem Desain', 'palette'],
  ['motion', 'Lab Gerak', 'orbit'],
  ['compositions', 'Komposisi', 'layers'],
] as const
function StudioShell() {
  const { pathname } = useLocation()
  const [, , route, slug] = pathname.split('/')
  const active = links.find(([key]) => key === route)
  const { play } = useScene()
  const [panel, set] = useState(false)
  useEffect(() => {
    document.title = pageTitle(active?.[1] ?? 'Studio')
  }, [active])
  if (!active) return <Navigate to="/dev/design-system" replace />
  return (
    <div className="studio">
      <a className="studio-skip" href="#studio-main">
        Ke konten
      </a>
      <header className="studio-top">
        <div className="lv-wrap studio-inner">
          <NavLink to="/dev/design-system" className="studio-brand">
            <Jewel size={45} />
            {brand.shortName}
          </NavLink>
          <nav aria-label="Studio" className="studio-links">
            {links.map(([key, label, icon]) => (
              <NavLink key={key} to={'/dev/' + key} onClick={() => play('navigate')}>
                <Icon name={icon} size={21} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="studio-tools">
            <SoundButton />
            <IconButton label="Pengaturan studio" icon="settings" onClick={() => set(true)} />
          </div>
        </div>
      </header>
      <main id="studio-main">
        <TransitionPage
          id={pathname}
          effect={slug === 'reward' ? 'cinematic' : slug === 'stages' ? 'portal' : 'fade'}
        >
          <Suspense
            fallback={
              <div className="lv-wrap studio-space">
                <LoadingIndicator />
              </div>
            }
          >
            {route === 'design-system' ? (
              <Showcase />
            ) : route === 'motion' ? (
              <MotionLab />
            ) : (
              <Compositions slug={slug} />
            )}
          </Suspense>
        </TransitionPage>
      </main>
      <Drawer open={panel} onClose={() => set(false)} title="Pengaturan studio">
        <Settings />
      </Drawer>
    </div>
  )
}
export default function Studio() {
  return (
    <Experience>
      <StudioShell />
    </Experience>
  )
}
