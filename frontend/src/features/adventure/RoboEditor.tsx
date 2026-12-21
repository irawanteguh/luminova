import { useEffect, useRef, useState } from 'react'
import { SecondaryButton as Button } from '@/components/ui'
import { control, type Arena } from './robo'

function after(p: string[], i: number) {
  let depth = 0
  do {
    const op = p[i++]!
    if (control(op)) depth++
    if (op === 'end') depth--
  } while (depth > 0 && i < p.length)
  return i
}
export function RoboEditor({
  arena,
  program: p,
  change,
  active,
  locked,
  en,
}: {
  arena: Arena
  program: string[]
  change: (p: string[]) => void
  active: number
  locked: boolean
  en: boolean
}) {
  const [undo, save] = useState<string[][]>([]),
    [cursor, select] = useState(-1),
    [times, count] = useState(2)
  const t = (id: string, eng: string) => (en ? eng : id)
  const labels: Record<string, string> = {
    M: t('Maju', 'Move'),
    R: t('Kanan', 'Turn right'),
    L: t('Kiri', 'Turn left'),
    A: t('Aktifkan', 'Activate'),
    P: t('Dorong', 'Push'),
    B: t('B biru', 'B blue'),
    O: t('O oranye', 'O orange'),
    G: t('G hijau', 'G green'),
    S: t('di tombol', 'on button'),
    C: t('peti di depan', 'crate ahead'),
    end: t('Selesai', 'End'),
  }
  const repeat = t('Ulangi', 'Repeat'),
    test = t('Jika', 'If')
  function name(op: string): string {
    if (op.startsWith('x')) return repeat + ' ×' + op.slice(1)
    if (op.includes(':')) return test + ' ' + labels[op[0]!] + ' → ' + labels[op[2]!]
    return (control(op) ? test + ' ' : '') + labels[op]
  }
  const blocks = p.filter((x) => x !== 'end').length
  function commit(next: string[], i = -1) {
    if (locked || next.filter((x) => x !== 'end').length > arena.maxBlocks) return
    save([...undo.slice(-63), p])
    change(next)
    select(i)
  }
  function add(op: string) {
    const items =
      op === 'REPEAT'
        ? ['x' + times, 'M', 'end']
        : op.includes(':')
          ? [...op.split(':'), 'end']
          : [op]
    const i = cursor < 0 ? p.length : cursor
    commit([...p.slice(0, i), ...items, ...p.slice(i)], cursor < 0 ? -1 : i + items.length)
  }
  function move(from: number, to: number) {
    if (!Number.isInteger(from) || from < 0 || !p[from] || p[from] === 'end') return
    const end = after(p, from)
    if (to >= from && to <= end) return
    const next = [...p],
      items = next.splice(from, end - from)
    const at = to > from ? to - items.length : to
    next.splice(at, 0, ...items)
    commit(next, at)
  }
  const op = p[cursor],
    end = op ? after(p, cursor) : 0
  const options = [...new Set(arena.allowed.flatMap((x) => (x === 'REPEAT' ? [] : x.split(':'))))]
  const code = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (code.current && cursor === -1) code.current.scrollTop = code.current.scrollHeight
  }, [p, cursor])
  useEffect(() => {
    const box = code.current,
      element = box?.children[active]
    if (box && element instanceof HTMLElement) {
      const top = element.getBoundingClientRect().top - box.getBoundingClientRect().top
      if (top < 0 || top + element.offsetHeight > box.clientHeight) box.scrollTop += top
    }
  }, [active])
  let depth = 0
  return (
    <fieldset disabled={locked} className="rr-editor">
      <legend>
        {t('Susun perintah', 'Build your program')}{' '}
        {blocks > 0 && (
          <span aria-live="polite">
            · {blocks}
            {arena.maxBlocks - blocks <= 10 && '/' + arena.maxBlocks}
          </span>
        )}
      </legend>
      <div className="aw-row">
        {arena.allowed.map((x) => (
          <Button
            key={x}
            disabled={blocks + (x === 'REPEAT' || x.includes(':') ? 2 : 1) > arena.maxBlocks}
            onClick={() => add(x)}
          >
            {x === 'REPEAT' ? repeat : name(x)}
          </Button>
        ))}
        {arena.allowed.includes('REPEAT') && (
          <select aria-label={repeat} value={times} onChange={(e) => count(+e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                ×{i + 1}
              </option>
            ))}
          </select>
        )}
      </div>
      {arena.allowed.some((x) => x.includes(':') || x === 'REPEAT') && (
        <p>{t('Pilih Selesai untuk mengisi blok.', 'Select End to add inside a block.')}</p>
      )}
      <div
        ref={code}
        className="rr-code"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          move(Number(e.dataTransfer.getData('application/x-robo')), p.length)
        }}
      >
        {!p.length && <span>{t('Ketuk tombol perintah di atas.', 'Tap a command above.')}</span>}
        {p.map((x, i) => {
          if (x === 'end') depth--
          const indent = depth
          if (control(x)) depth++
          return (
            <button
              type="button"
              key={i}
              data-active={active === i}
              aria-pressed={cursor === i}
              style={{ marginInlineStart: indent * 5 }}
              draggable={!locked && x !== 'end'}
              onDragStart={(e) => e.dataTransfer.setData('application/x-robo', String(i))}
              onDrop={(e) => {
                e.stopPropagation()
                e.preventDefault()
                move(Number(e.dataTransfer.getData('application/x-robo')), i)
              }}
              onClick={() => select(cursor === i ? -1 : i)}
            >
              {i + 1} · {name(x)}
            </button>
          )
        })}
      </div>
      <div className="aw-row">
        {undo.length > 0 && (
          <Button
            onClick={() => {
              change(undo.at(-1)!)
              save(undo.slice(0, -1))
              select(-1)
            }}
          >
            {t('Urungkan', 'Undo')}
          </Button>
        )}
        {op && <Button onClick={() => select(-1)}>{t('Ke akhir', 'Append')}</Button>}
        {op && op !== 'end' && (
          <>
            <select
              aria-label={t('Ubah', 'Edit')}
              value={op}
              onChange={(e) =>
                commit(
                  p.map((x, i) => (i === cursor ? e.target.value : x)),
                  cursor,
                )
              }
            >
              {(op.startsWith('x')
                ? Array.from({ length: 12 }, (_, i) => 'x' + (i + 1))
                : options.filter((x) => control(x) === control(op))
              ).map((x) => (
                <option key={x} value={x}>
                  {name(x)}
                </option>
              ))}
            </select>
            <Button disabled={!cursor} onClick={() => move(cursor, cursor - 1)}>
              ←
            </Button>
            <Button disabled={end === p.length} onClick={() => move(cursor, end + 1)}>
              →
            </Button>
            <Button onClick={() => commit([...p.slice(0, cursor), ...p.slice(end)])}>
              {t('Hapus', 'Delete')}
            </Button>
          </>
        )}
      </div>
    </fieldset>
  )
}
