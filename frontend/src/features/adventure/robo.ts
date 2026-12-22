import type levels from '../../../../config/robo-rules.json'
export type Arena = (typeof levels)[number]
export type Frame = {
  grid: string
  pos: number
  dir: number
  moves: number
  index: number
  reason: string
}
export type Guide = { cells: number[]; dir: number; turn: boolean; pressed?: Set<number> }
export type Board = { arena: Arena; frame: Frame; feedback?: string; guide?: Guide }

export function previewRoute(arena: Arena, program: string[]): Guide | undefined {
  if (!program.length) return
  const start = initial(arena)
  const cells = [start.pos]
  let pressed: Set<number> | undefined
  let dir = start.dir,
    turn = false
  try {
    for (const frame of simulate(arena, program)) {
      if (frame.grid[frame.pos] === 's') {
        pressed ??= new Set()
        pressed.add(frame.pos)
      }
      if (frame.pos !== cells.at(-1)) {
        cells.push(frame.pos)
        turn = false
      } else if (frame.dir !== dir) turn = true
      dir = frame.dir
    }
  } catch {
    // An unfinished loop or condition has no executable route yet.
    return
  }
  return { cells, dir, turn, pressed }
}
export const control = (op: string) => /^(?:[BOGCS]|x(?:[1-9]|1[0-2]))$/.test(op)
export function initial(arena: Arena): Frame {
  const grid = arena.grid.join('')
  return {
    grid: grid.replace('R', '.'),
    pos: grid.indexOf('R'),
    dir: 0,
    moves: 0,
    index: -1,
    reason: '',
  }
}
export function parse(arena: Arena, program: string[]) {
  const ends = new Map<number, number>(),
    stack: { i: number; depth: number; condition: string }[] = []
  let depth = 0,
    condition = '',
    blocks = 0
  if (!Array.isArray(program) || !program.length || program.length > 128) throw Error('program')
  for (const [i, op] of program.entries()) {
    if (typeof op !== 'string') throw Error('program')
    if (op === 'end') {
      const start = stack.pop()
      if (!start || start.i === i - 1) throw Error('empty')
      ends.set(start.i, i)
      depth = start.depth
      condition = start.condition
      continue
    }
    if (++blocks > Math.min(64, arena.maxBlocks)) throw Error('blocks')
    if (control(op)) {
      stack.push({ i, depth, condition })
      if (op.startsWith('x')) {
        if (++depth > 2 || !arena.allowed.includes('REPEAT')) throw Error('depth')
      } else {
        if (!arena.allowed.some((x) => x.startsWith(op + ':'))) throw Error('condition')
        condition = op
      }
    } else if (
      !/^[MRLPA]$/.test(op) ||
      !(arena.allowed.includes(op) || arena.allowed.includes(condition + ':' + op))
    )
      throw Error('action')
  }
  if (stack.length) throw Error('end')
  return ends
}
export function simulate(arena: Arena, program: string[]) {
  const ends = parse(arena, program),
    loops = new Map<number, { left: number; start: number }>(),
    frames: Frame[] = []
  const state = initial(arena),
    grid = [...state.grid]
  function at(n: number) {
    const col = (state.pos % 10) + [1, 0, -1, 0][state.dir]! * n
    return col < 0 || col > 9 ? -1 : state.pos + [1, 10, -1, -10][state.dir]! * n
  }
  for (let i = 0; i < program.length; i++) {
    const op = program[i]!
    if (op === 'end') {
      const loop = loops.get(i)
      if (loop && --loop.left > 0) i = loop.start
      else loops.delete(i)
      continue
    }
    if (frames.length >= 512) {
      frames[511]!.reason = 'limit'
      break
    }
    state.index = i
    const next = at(1),
      ahead = grid[next] ?? '!',
      here = grid[state.pos]!
    if (op.startsWith('x')) loops.set(ends.get(i)!, { left: Number(op.slice(1)), start: i })
    else if (ends.has(i)) {
      if (!(op === 'C' ? ahead === 'C' : here.toUpperCase() === op)) i = ends.get(i)!
    } else if (here === '*') {
      state.reason = op === 'M' && ahead === '!' ? 'edge' : 'win'
    } else if (state.moves >= arena.maxMoves) state.reason = 'moves'
    else {
      state.moves++
      if (op === 'L' || op === 'R') state.dir = (state.dir + (op === 'R' ? 1 : 3)) % 4
      else if (op === 'A') {
        const pair = arena.links.find((x) => x.button === state.pos)
        if (!pair) state.reason = 'button'
        else {
          grid[state.pos] = 's'
          grid[pair.gate] = 'd'
        }
      } else if (here === 'S') {
        // Moving or pushing would leave the unpressed switch.
        state.reason = 'short'
      } else if (op === 'P') {
        const dest = at(2)
        if (ahead !== 'C' || !['.', 'H'].includes(grid[dest]!)) state.reason = 'push'
        else {
          grid[dest] = grid[dest] === 'H' ? '=' : 'C'
          grid[next] = '.'
          state.pos = next
        }
      } else if ('!XCDH'.includes(ahead))
        state.reason = ahead === '!' ? 'edge' : ahead === 'H' ? 'hole' : 'blocked'
      else state.pos = next
      // At a boundary goal, check the next executable command before awarding the star.
      if (grid[state.pos] === '*' && grid[at(1)] !== undefined) state.reason = 'win'
    }
    frames.push({ ...state, grid: grid.join('') })
    if (state.reason) break
  }
  frames.at(-1)!.reason ||= grid[state.pos] === '*' ? 'win' : 'short'
  return frames
}
