import type { Board } from './robo'
const glyph: Record<string, string> = {
  '.': '',
  '*': '★',
  X: '▦',
  C: '📦',
  H: '●',
  '=': '≡',
  S: '◎',
  s: '✓',
  D: '▥',
  d: '✓',
}
export function FlatBoard({
  board: { arena, frame, guide },
  lang,
}: {
  board: Board
  lang: string
}) {
  return (
    <div className="rr-flat" role="grid" aria-label={lang === 'id' ? 'Papan Lumi' : 'Lumi board'}>
      {Array.from({ length: 10 }, (_, r) => (
        <div role="row" key={r}>
          {[...frame.grid.slice(r * 10, r * 10 + 10)].map((c, j) => {
            const i = r * 10 + j,
              pair = arena.links.find((x) => x.button === i || x.gate === i)
            return (
              <span role="gridcell" data-cell={c} data-guide={guide?.cells.includes(i)} key={i}>
                {i === frame.pos
                  ? 'Lumi' + '→↓←↑'[guide?.dir ?? frame.dir]
                  : (glyph[c] ?? c) + (pair?.id ?? '')}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}
