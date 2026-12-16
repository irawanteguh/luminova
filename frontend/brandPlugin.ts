import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { brand } from './src/app/brand.ts'

// Nilai HEX tetap berasal dari token visual bersama.
function tokenColor(name: string) {
  const css = readFileSync(new URL('./src/design/tokens.css', import.meta.url), 'utf8')
  const color = css.match(new RegExp('--color-' + name + ':\\s*(#[0-9a-f]{6})\\s*;', 'i'))?.[1]
  if (!color) throw new Error('Token warna merek tidak tersedia: ' + name)
  return color.toUpperCase()
}

export function brandPlugin(): Plugin {
  const manifestPath = 'manifest.webmanifest'
  const theme = tokenColor(brand.themeColor)
  const manifest = JSON.stringify(
    {
      ...brand.pwa,
      id: brand.id,
      name: brand.applicationName,
      short_name: brand.shortName,
      lang: brand.locale,
      description: brand.description,
      theme_color: theme,
      background_color: tokenColor(brand.backgroundColor),
      icons: [{ src: brand.assets.icon, sizes: 'any', type: 'image/svg+xml' }],
    },
    null,
    2,
  )
  return {
    name: 'application-brand',
    transformIndexHtml() {
      return [
        { tag: 'title', children: brand.browserTitle, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'application-name', content: brand.applicationName } },
        { tag: 'meta', attrs: { name: 'description', content: brand.description } },
        { tag: 'meta', attrs: { name: 'theme-color', content: theme } },
        { tag: 'meta', attrs: { property: 'og:title', content: brand.fullName } },
        { tag: 'meta', attrs: { property: 'og:description', content: brand.tagline } },
        { tag: 'link', attrs: { rel: 'icon', href: brand.assets.icon, type: 'image/svg+xml' } },
        { tag: 'link', attrs: { rel: 'manifest', href: '/' + manifestPath } },
      ]
    },
    configureServer(server) {
      server.middlewares.use('/' + manifestPath, (_req, res) => {
        res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8')
        res.end(manifest)
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: manifestPath, source: manifest })
    },
  }
}
