import { spawnSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'
import brand from '../config/brand.json' with { type: 'json' }
import project from '../package.json' with { type: 'json' }
import frontend from '../frontend/package.json' with { type: 'json' }
import backend from '../backend/composer.json' with { type: 'json' }
import { portNumber, apiPath } from '../frontend/src/app/environment.ts'
const php = '/opt/homebrew/opt/php@8.4/bin/php'
assert.equal(project.name,brand.id)
assert.equal(frontend.name,brand.id+'-frontend')
assert.equal(backend.name,brand.id+'/'+brand.id+'-backend')
console.log(brand.fullName)
function check(exe, args, pattern) {
  const out = spawnSync(exe, args, { encoding: 'utf8' })
  assert.equal(out.status, 0, 'Periksa ' + exe)
  assert.match(out.stdout, pattern)
  console.log(out.stdout.split('\n')[0])
}
check(
  php,
  [
    '-r',
    'echo PHP_VERSION, " ", mysqli_get_client_info(); foreach(["intl","mbstring","dom","xml","xmlwriter","curl"] as $e) if(!extension_loaded($e))exit(1);',
  ],
  /^8\.4\.\d+ mysqlnd/,
)
check(php, ['/opt/homebrew/bin/composer', '--version'], /Composer version 2/)
check(process.execPath, ['--version'], /^v26\./)
check('npm', ['--version'], /^11\./)
check('python3', ['--version'], /^Python 3\./)
check('/opt/homebrew/bin/blender', ['--version'], /Blender 5\./)
check('/opt/homebrew/opt/mysql-client@8.0/bin/mysql', ['--no-defaults', '--version'], /8\.0\./)
if (existsSync('frontend/.env')) process.loadEnvFile('frontend/.env')
apiPath(process.env.VITE_API_BASE)
assert.notEqual(
  portNumber(process.env.FRONTEND_PORT, 5173),
  portNumber(process.env.BACKEND_PORT, 8080),
)
assert.ok(existsSync('backend/.env'), 'Siapkan backend/.env dari contoh')
assert.equal(statSync('backend/.env').mode & 0o077, 0, 'Gunakan chmod 600 backend/.env')
assert.equal(spawnSync('git', ['check-ignore', '-q', 'backend/.env']).status, 0)
check(
  php,
  [
    '-r',
    `$e=parse_ini_file('backend/.env',false,INI_SCANNER_RAW); foreach(['hostname','username','database'] as $k) if(!trim($e['database.default.'.$k]??'',chr(39).chr(34).' '))exit(1); if(trim($e['database.default.database'],chr(39).chr(34))!==$argv[1])exit(1); if(!isset($e['database.default.password']) || (int)($e['database.default.port']??0)!==3306)exit(1); echo 'Konfigurasi lokal tersedia';`,
    brand.id,
  ],
  /tersedia/,
)
console.log('Pemeriksaan lokal selesai. Uji koneksi nyata terpisah melalui npm run test:api.')
