import { defineConfig } from 'vitest/config'
import { brandPlugin } from './brandPlugin.ts'
import { loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { readFile } from 'node:fs/promises'
import { apiPath, portNumber } from './src/app/environment.ts'

const smoke: Plugin = {
  name: 'local-smoke-asset',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (req.url !== '/__smoke/bintang.glb') return next()
      res.setHeader('Cache-Control', 'no-store')
      try {
        const glb = await readFile(
          new URL('../asset-pipeline/exports/smoke/bintang.glb', import.meta.url),
        )
        res.setHeader('Content-Type', 'model/gltf-binary')
        res.end(glb)
      } catch {
        res.statusCode = 404
        res.end()
      }
    })
  },
}
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  apiPath(env.VITE_API_BASE)
  const backend = portNumber(env.BACKEND_PORT, 8080)
  const frontend = portNumber(env.FRONTEND_PORT, 5173)
  if (backend === frontend) throw new Error('Port frontend dan backend harus berbeda')
  return {
    plugins: [react(), tailwind(), brandPlugin(), smoke],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      host: '127.0.0.1',
      port: frontend,
      strictPort: true,
      cors: false,
      fs: {
        strict: true,
        allow: [
          import.meta.dirname,
          fileURLToPath(new URL('../config/brand.json', import.meta.url)),
        ],
      },
      proxy: { '/api/': { target: 'http://127.0.0.1:' + backend, changeOrigin: true } },
    },
    build: { sourcemap: false },
    test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'], css: true },
  }
})
