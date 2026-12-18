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
    transformIndexHtml(_, ctx) {
      return [
        { tag: 'title', children: brand.browserTitle },
        ...Object.keys(ctx.bundle ?? {})
          .filter((name) => /\/(fredoka|nunito)-latin-wght-normal-.*\.woff2$/.test(name))
          .map((name) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: '/' + name,
              crossorigin: 'anonymous',
            },
          })),
        ...(!ctx.server
          ? [
              {
                tag: 'link',
                attrs: {
                  rel: 'preload',
                  as: 'image',
                  fetchpriority: 'high',
                  href: '/adventure/arrival.webp',
                  imagesrcset: '/adventure/arrival-sm.webp 800w, /adventure/arrival.webp 1125w',
                  imagesizes: '(max-width: 52rem) 100vw, 60vw',
                },
              },
            ]
          : []),
        {
          tag: 'meta',
          attrs: { name: 'robots', content: ctx.server ? 'noindex, nofollow' : 'index, follow' },
        },
        { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
        { tag: 'meta', attrs: { property: 'og:locale', content: 'id_ID' } },
        { tag: 'meta', attrs: { property: 'og:site_name', content: brand.shortName } },
        { tag: 'meta', attrs: { property: 'og:image', content: '/adventure/social.jpg' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: brand.fullName } },
        { tag: 'meta', attrs: { name: 'application-name', content: brand.applicationName } },
        { tag: 'meta', attrs: { name: 'description', content: brand.description } },
        { tag: 'meta', attrs: { name: 'theme-color', content: theme } },
        { tag: 'meta', attrs: { property: 'og:title', content: brand.fullName } },
        { tag: 'meta', attrs: { property: 'og:description', content: brand.tagline } },
        { tag: 'link', attrs: { rel: 'icon', href: brand.assets.icon, type: 'image/svg+xml' } },
        { tag: 'link', attrs: { rel: 'manifest', href: '/' + manifestPath } },
      ].map((tag) => ({ ...tag, injectTo: 'head' as const }))
    },
    configureServer(server) {
      server.middlewares.use('/' + manifestPath, (_req, res) => {
        res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8')
        res.end(manifest)
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: manifestPath, source: manifest })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source:
          'User-agent: *\nAllow: /$\nDisallow: /dev/\nDisallow: /api/\nDisallow: /diagnostics\nDisallow: /parents/\nDisallow: /masuk\n',
      })
    },
  }
}
