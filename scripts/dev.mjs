import { spawn } from 'node:child_process'
import { createConnection, createServer } from 'node:net'
import { existsSync, mkdirSync, chmodSync, unlinkSync } from 'node:fs'
import { resolve } from 'node:path'
import { portNumber } from '../frontend/src/app/environment.ts'

process.chdir(resolve(import.meta.dirname, '..'))
if (existsSync('frontend/.env')) process.loadEnvFile('frontend/.env')
const php = process.env.LUMINOVA_PHP ?? (process.platform === 'win32'
  ? 'E:/runtime/php84/php.exe'
  : '/opt/homebrew/opt/php@8.4/bin/php')
const host = '127.0.0.1'
const web = portNumber(process.env.FRONTEND_PORT, 5173)
const api = portNumber(process.env.BACKEND_PORT, 8080)
const mode = process.argv[2] ?? 'all'
const services = {
  backend: [
    api,
    php,
    [
      '-d',
      'expose_php=0',
      '-d',
      'display_errors=0',
      '-S',
      host + ':' + api,
      '-t',
      'public',
      'public/index.php',
    ],
  ],
  frontend: [web, process.execPath, ['node_modules/vite/bin/vite.js']],
}
const socketPath = (name) => process.platform === 'win32'
  ? '\\\\.\\pipe\\luminova-' + Buffer.from(process.cwd()).toString('hex') + '-' + name
  : resolve('.local', name + '.sock')
const sockets = []
const children = new Set()
let stopping = false
function stop(code = 0) {
  if (stopping) return
  stopping = true
  process.exitCode = code
  for (const ctl of sockets) ctl.close()
  for (const child of children) child.kill('SIGTERM')
}
function contact(name, shutdown = false) {
  return new Promise((done, reject) => {
    const client = createConnection(socketPath(name))
    client.once('error', (err) =>
      ['ENOENT', 'ECONNREFUSED'].includes(err.code) ? done(false) : reject(err),
    )
    client.once('connect', () => client.end(shutdown ? 'stop' : 'check'))
    client.once('end', () => done(true))
  })
}
function listen(server, address) {
  return new Promise((done, reject) => {
    server.once('error', reject)
    server.listen(address, () => {
      server.off('error', reject)
      done()
    })
  })
}
async function start(name) {
  const [port, cmd, args] = services[name]
  if (await contact(name)) throw new Error(name + ' proyek sudah berjalan')
  const check = createServer()
  const serviceHost = name === 'frontend' ? process.env.FRONTEND_HOST || host : host
  await listen(check, { host: serviceHost, port })
  await new Promise((done) => check.close(done))
  const path = socketPath(name)
  if (existsSync(path)) unlinkSync(path)
  const ctl = createServer({ allowHalfOpen: true }, (client) => {
    let message = ''
    client.setTimeout(2000, () => client.destroy())
    client.on('data', (part) => {
      message += part
      if (message.length > 10) client.destroy()
    })
    client.on('end', () => {
      if (message === 'stop') stop()
      client.end()
    })
    client.on('error', () => client.destroy())
  })
  await listen(ctl, path)
  sockets.push(ctl)
  if (process.platform !== 'win32') chmodSync(path, 0o600)
  const child = spawn(cmd, args, {
    cwd: name,
    stdio: ['ignore', 'inherit', name === 'backend' ? 'pipe' : 'inherit'],
    env: { ...process.env, FRONTEND_PORT: String(web), BACKEND_PORT: String(api) },
  })
  // Log bawaan PHP dapat memuat URI. Jangan teruskan query atau pesan exception.
  child.stderr?.on('data', (chunk) => {
    if (/Failed to listen|Fatal error|Parse error/i.test(String(chunk)))
      console.error('Backend bermasalah. Periksa port, konfigurasi dan PHP lint.')
  })
  children.add(child)
  child.once('error', () => {
    console.error(name + ' gagal dimulai')
    stop(1)
  })
  child.once('exit', (code) => {
    children.delete(child)
    if (!stopping) stop(code ?? 1)
  })
  const scheme = name === 'frontend' && process.env.LUMINOVA_TLS_KEY && process.env.LUMINOVA_TLS_CERT ? 'https' : 'http'
  console.log(name + ' → ' + scheme + '://' + serviceHost + ':' + port)
}
mkdirSync('.local', { recursive: true, mode: 0o700 })
if (mode === 'stop') {
  for (const name of Object.keys(services)) {
    if (await contact(name, true)) console.log('Menghentikan ' + name)
  }
} else {
  process.once('SIGINT', () => stop())
  process.once('SIGTERM', () => stop())
  try {
    if (web === api) throw new Error('Port bentrok')
    for (const name of mode === 'all' ? Object.keys(services) : [mode]) await start(name)
  } catch (error) {
    console.error(error.message)
    stop(1)
  }
}
