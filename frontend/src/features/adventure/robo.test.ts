import { execFileSync } from 'node:child_process'
import { expect, test } from 'vitest'
import levels from '../../../../config/robo-rules.json'
import programs from '../../../../backend/app/Learning/robo-solutions.json'
import { previewRoute, simulate } from './robo'
const php = String.raw`require "../backend/app/Learning/RoboRules.php";
foreach(json_decode(stream_get_contents(STDIN),true) as [$l,$p]){
try{App\Learning\RoboRules::validate($l);$out[]=App\Learning\RoboRules::run($l,$p);}
catch(DomainException){$out[]=null;}}
echo json_encode($out);`
const arena = {
  ...levels[0]!,
  allowed: ['M', 'R', 'L', 'P', 'A', 'B:R', 'REPEAT'],
  maxMoves: 512,
}
const cases = [
  'L R M',
  'B R end M',
  'x12 x12 B M M M end B M end B M end B M end end end',
  'x2 x2 x2 M end end end',
  'P',
  'A',
  'x13 M end',
  'x0 M end',
  'x1 end',
  'x2 M',
  'end',
  '__proto__',
  'M '.repeat(65).trim(),
  'M M M M M M M M M M',
  'L M M M M M',
  'M M M M M M M M M bad',
].map((x) => [arena, x.split(' ')] as const)
const pairs = [
  ...levels.map((l, i) => [l, programs[i]!] as const),
  ...cases,
  [{ ...arena, maxMoves: 1 }, ['M', 'M']] as const,
  [levels[10]!, ['M', 'M', 'M', 'M']] as const,
  [levels[7]!, 'M M M M R M M M M'.split(' ')] as const,
  [levels[14]!, 'M M M M A A'.split(' ')] as const,
]
const results = JSON.parse(
  execFileSync('/opt/homebrew/opt/php@8.4/bin/php', ['-r', php], {
    input: JSON.stringify(pairs),
  }).toString(),
)
test.each(pairs.map(([a, p], i) => ({ a, p, i })))('RoboRules parity $i', ({ a, p, i }) => {
  const run = () => simulate(a, [...p]).at(-1)
  if (i < 20) expect(results[i].reason).toBe('win')
  if (results[i] === null) expect(run).toThrow()
  else expect(run()).toMatchObject(results[i])
})
test('reject duplicate target and incorrect gate pairing', () => {
  const bad = [
    { ...arena, grid: Array(10).fill('R........*') },
    { ...levels[7]!, links: [{ id: 1, button: 24, gate: 53 }] },
  ]
  expect(
    JSON.parse(
      execFileSync('/opt/homebrew/opt/php@8.4/bin/php', ['-r', php], {
        input: JSON.stringify(bad.map((l) => [l, ['M']])),
      }).toString(),
    ),
  ).toEqual([null, null])
})

test('limits, alternate routes, bridges and independent gates', () => {
  expect(levels.map((l) => [l.maxMoves, l.maxBlocks])).toEqual([
    [9, 64],
    [17, 64],
    [12, 64],
    [14, 64],
    [20, 64],
    [12, 64],
    [13, 64],
    [17, 64],
    [18, 64],
    [24, 64],
    [9, 3],
    [32, 5],
    [10, 4],
    [18, 64],
    [20, 64],
    [56, 16],
    [22, 64],
    [24, 64],
    [18, 6],
    [26, 64],
  ])
  expect(results.at(-2)).toMatchObject({ pos: 24, reason: 'short' })
  expect(results.at(-2).grid[54]).toBe('D')
  expect(results[22].reason).toBe('limit')
  expect(results[6].grid[4]).toBe('=')
  expect(results.at(-1).grid[34]).toBe('d')
  expect(results.at(-1).grid[57]).toBe('D')
  expect(simulate(levels[10]!, ['x8', 'M', 'end', 'M']).at(-1)?.reason).toBe('win')
  expect(simulate(arena, ['M', 'M', 'M', 'M', 'M', 'M', 'M', 'M', 'M', 'L']).at(-1)?.moves).toBe(
    9,
  )
})

test('an extra forward step off the goal falls instead of winning, including repeats', () => {
  const pairs = [
    [levels[0]!, Array(10).fill('M')],
    [levels[10]!, ['x10', 'M', 'end']],
    [levels[1]!, Array(10).fill('M')],
  ] as const
  const server = JSON.parse(
    execFileSync('/opt/homebrew/opt/php@8.4/bin/php', ['-r', php], {
      input: JSON.stringify(pairs),
    }).toString(),
  )
  for (const [i, [level, program]] of pairs.entries()) {
    const frames = simulate(level, [...program])
    expect(frames.at(-1)?.reason).toBe('edge')
    expect(frames.at(-1)).toMatchObject(server[i])
    expect(frames.some((f) => f.reason === 'win')).toBe(false)
  }
})

test('Bantuan mengikuti belokan, pengulangan dan batas papan', () => {
  const approach = 'M M M M R M M'.split(' ')
  expect(previewRoute(levels[7]!, [...approach, 'M'])?.cells.at(-1)).toBe(24)
  expect(previewRoute(levels[7]!, [...approach, 'S', 'A', 'end', 'M'])?.cells.slice(-2)).toEqual([
    24, 34,
  ])
  expect(previewRoute(arena, [])).toBeUndefined()
  expect(previewRoute(arena, ['x2', 'M', 'end', 'R', 'M'])?.cells).toEqual([40, 41, 42, 52])
  expect(previewRoute(arena, ['M', 'L'])).toEqual({ cells: [40, 41], dir: 3, turn: true })
  expect(previewRoute(arena, ['L', 'L', 'M'])?.cells).toEqual([40])
  expect(previewRoute(arena, ['x2', 'M'])).toBeUndefined()
})
