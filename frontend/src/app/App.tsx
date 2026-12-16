import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { ParentRoute } from './session'
import { brand } from './brand'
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
        <Route
          path="/"
          element={
            Diagnostics ? (
              <Navigate to="/diagnostics" replace />
            ) : (
              <main className="p-8">
                <h1 className="text-2xl">{brand.applicationName}</h1>
                <p>{brand.tagline}</p>
                <p>Aplikasi belum tersedia.</p>
              </main>
            )
          }
        />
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
