import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
process.chdir(resolve(import.meta.dirname, '../backend'))
function run(args, quiet = false) {
  const result = spawnSync('/opt/homebrew/opt/php@8.4/bin/php', args, {
    encoding: 'utf8',
    stdio: quiet ? 'pipe' : 'inherit',
  })
  if (result.status !== 0) {
    if (quiet) console.error(result.stderr || result.stdout)
    process.exit(1)
  }
}
if (process.argv[2] === 'test') run(['vendor/bin/phpunit', '-c', 'phpunit.dist.xml'])
else if (process.argv[2] === 'lint') {
  const files = ['app', 'tests', 'public'].flatMap((dir) =>
    readdirSync(dir, { recursive: true })
      .filter((file) => file.endsWith('.php'))
      .map((file) => dir + '/' + file),
  )
  for (const file of [...files, 'spark']) run(['-l', file], true)
  console.log('PHP lint OK (' + (files.length + 1) + ' files)')
} else process.exit(1)
