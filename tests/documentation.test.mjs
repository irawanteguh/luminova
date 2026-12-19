import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = (file) => readFileSync(posix.join(root, file), 'utf8')
const governance = 'docs/standards/DEVELOPMENT_GOVERNANCE.md'
const continuity = 'docs/standards/PROJECT_CONTINUITY.md'
const handover = 'docs/management/HANDOVER.md'
const progress = 'docs/management/PROGRESS.md'
const template = 'docs/templates/HANDOVER_TEMPLATE.md'
const entry = ['CONTRIBUTING.md', governance, continuity, handover, 'docs/templates', 'docs/prompts']
const required = [
  'AGENTS.md', 'README.md', ...entry.slice(0, 4), progress, template,
  'docs/management/ROADMAP.md', 'docs/management/DECISION_LOG.md', 'docs/management/CHANGELOG.md',
  'docs/templates/TASK_REPORT_TEMPLATE.md', 'docs/templates/PHASE_REPORT_TEMPLATE.md',
  'docs/prompts/PROJECT_HANDOVER.md', 'docs/prompts/DEVELOPMENT_RESUME.md',
]

test('Dokumen wajib tersedia dan berisi teks', () => {
  assert.deepEqual(required.filter((file) => !existsSync(posix.join(root, file)) || !read(file).trim()), [])
})

// Ikuti tautan Markdown relatif, termasuk gambar. Jangan membuka URL atau membaca isi aset.
function links(file) {
  const body = read(file).replace(/^```[^]*?^```.*$/gm, '')
  const paths = []
  for (const [, href] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(?:[a-z]+:|\/\/)/i.test(href)) continue
    const [path, fragment] = href.split('#')
    const target = path ? posix.join(dirname(file), decodeURIComponent(path.split('?')[0])) : file
    paths.push({ target, fragment })
  }
  return paths
}

test('Referensi internal mengarah ke berkas, direktori atau judul yang ada', (t) => {
  const errors = []
  let local = 0
  let count = 0
  const files = globSync(['*.md', 'docs/**/*.md', 'asset-pipeline/README.md', 'backend/README.md'], { cwd: root })
  for (const file of files) {
    for (const { target, fragment } of links(file)) {
      // Bukti hasil pengukuran lokal pada laporan lama memang diabaikan Git.
      if (/^docs\/management\/PHASE_\d+_REPORT\.md$/.test(file) &&
          /^(?:\.local\/|asset-pipeline\/exports\/)/.test(target)) {
        local++
        continue
      }
      count++
      if (target.startsWith('../') || posix.isAbsolute(target) || !existsSync(posix.join(root, target))) {
        errors.push(file + ' → ' + target)
      } else if (fragment && target.endsWith('.md')) {
        const headings = [...read(target).matchAll(/^#{1,6} +(.+)$/gm)].map(([, title]) =>
          title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-'))
        if (!headings.includes(decodeURIComponent(fragment))) errors.push(file + ' → ' + target + '#' + fragment)
      }
    }
  }
  t.diagnostic(files.length + ' dokumen, ' + count + ' rujukan diperiksa, ' + local + ' bukti lokal dikecualikan')
  assert.deepEqual(errors, [])
})

test('Panduan masuk menautkan tata kelola, SOP dan serah terima', () => {
  for (const file of ['AGENTS.md', 'README.md', 'CONTRIBUTING.md']) {
    const targets = links(file).map(({ target }) => target.replace(/\/$/, ''))
    const expected = file === 'AGENTS.md' ? entry : [governance, continuity, handover]
    assert.deepEqual(expected.filter((path) => !targets.includes(path)), [], file)
  }
})

test('Bagian serah terima sesuai templat dan terisi', () => {
  function sections(file) {
    return read(file).split(/^## /m).slice(1).map((part) => {
      const [title, ...body] = part.split('\n')
      assert.ok(body.join('').trim(), file + ' → ' + title)
      return title.trim()
    })
  }
  const expected = sections(template)
  assert.equal(expected.length, 31)
  assert.equal(new Set(expected).size, expected.length)
  assert.deepEqual(sections(handover), expected)
})

test('Fase dan status terkini konsisten dengan progres dan kosakata tata kelola', () => {
  const states = [...read(governance).matchAll(/^\| ([A-Z ]+) \|/gm)].map(([, state]) => state)
  const readiness = ['READY FOR HANDOVER', 'READY WITH LIMITATIONS', 'NOT READY']
  function checkpoint(file) {
    const match = read(file).match(/^\*\*Phase (\d{2}) · ([A-Z ]+) · ([A-Z ]+)\*\*$/m)
    assert.ok(match, 'Baris status tidak ditemukan di ' + file)
    const [, phase, status, transfer] = match
    assert.ok(read('docs/management/ROADMAP.md').includes('| ' + phase + ' ·'), file + ' → ' + phase)
    assert.ok(states.includes(status) && !readiness.includes(status), file + ' → ' + status)
    assert.ok(readiness.includes(transfer) && states.includes(transfer), file + ' → ' + transfer)
    return [phase, status, transfer]
  }
  assert.deepEqual(checkpoint(handover), checkpoint(progress))
})
