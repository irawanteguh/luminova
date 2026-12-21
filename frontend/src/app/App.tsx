import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { ParentRoute } from './session'
import { brand } from './brand'
import LandingPage from '@/features/landing/LandingPage'
import { entrance } from '@/features/landing/story'
const Adventure = lazy(() => import('@/features/adventure/AdventurePage'))
const Creator = lazy(() => import('@/features/avatar/AvatarPage'))
const Family = lazy(() => import('@/features/family/FamilyPage'))
const Characters = import.meta.env.DEV ? lazy(() => import('@/studio/CharacterStudio')) : null
const Studies = import.meta.env.DEV ? lazy(() => import('@/studio/Studies')) : null
const Playground = import.meta.env.DEV ? lazy(() => import('@/studio/Playground')) : null
const Studio = import.meta.env.DEV ? lazy(() => import('@/studio/Studio')) : null
const Diagnostics = import.meta.env.DEV
  ? lazy(() => import('@/features/diagnostics/Diagnostics'))
  : null

export function App() {
  return (
    <Suspense
      fallback={
        <p className="p-8" role="status">
          Memuat…
        </p>
      }
    >
      <Routes>
        {Characters &&
          [
            '/dev/character-studio',
            '/dev/character-animation',
            '/dev/asset-gallery',
            '/dev/character-cinematic',
          ].map((path) => <Route key={path} path={path} element={<Characters />} />)}
        {Studies && <Route path="/dev/character-studies" element={<Studies />} />}
        {import.meta.env.DEV && <Route path="/dev/avatar" element={<Creator />} />}
        {import.meta.env.DEV &&
          ['/dev/adventure', '/dev/adventure/:trial'].map((path) => (
            <Route key={path} path={path} element={<Adventure key={path} />} />
          ))}
        <Route path="/petualangan" element={<Adventure />} />
        <Route path="/keluarga/karakter/:child" element={<Creator />} />
        <Route path="/keluarga" element={<Family />} />
        <Route path="/" element={<LandingPage />} />
        <Route path={entrance} element={<LandingPage />} />
        {Playground && (
          <>
            <Route path="/dev/3d-playground" element={<Playground />} />
            <Route path="/dev/cinematic" element={<Playground />} />
          </>
        )}
        {Studio && <Route path="/dev/*" element={<Studio />} />}
        {Diagnostics && <Route path="/diagnostics" element={<Diagnostics />} />}
        <Route element={<ParentRoute />}>
          <Route path="/parents/*" element={<Navigate to="/" replace />} />
        </Route>
        <Route
          path="*"
          element={
            <main className="p-8" role="alert">
              <p>{brand.shortName}</p>
              <h1 className="text-2xl">Halaman tidak ditemukan</h1>
              <a className="inline-flex items-center underline" href="/">
                Kembali
              </a>
            </main>
          }
        />
      </Routes>
    </Suspense>
  )
}
