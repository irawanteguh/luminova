import { useState } from 'react'
import { PrimaryButton, SecondaryButton } from '@/components/ui'
import type { Challenge, PuzzleKind } from './learning'
import type { Language } from './catalog'
import './puzzles.css'

function lesson(names: string[], prompts: string[], hints: string[], example: string) {
  return { names, prompts, hints, example }
}
export const lessons = {
  count: {
    id: lesson(
      ['Keranjang kecil', 'Bekal berlayar', 'Panen besar'],
      [
        'Berapa apel di dermaga?',
        'Hitung semua apel untuk kapal.',
        'Berapa apel di dalam kotak?',
      ],
      [
        'Sentuh setiap apel sambil berhitung.',
        'Mulai dari kiri, satu per satu.',
        'Sentuh tiap apel sekali agar tidak terhitung dua kali.',
      ],
      '🍎 🍎 → 2',
    ),
    en: lesson(
      ['Little basket', 'Boat supplies', 'Big harvest'],
      [
        'How many apples are on the pier?',
        'Count all the apples for the boat.',
        'How many apples are in the box?',
      ],
      [
        'Touch each apple as you count.',
        'Start at the left, one at a time.',
        'Tap each apple once so none is counted twice.',
      ],
      '🍎 🍎 → 2',
    ),
  },
  letter: {
    id: lesson(
      ['Jejak huruf', 'Daun kembar', 'Huruf tersembunyi'],
      [
        'Cari bentuk huruf ini.',
        'Pasangkan huruf yang sama.',
        'Huruf mana yang terlihat di balik daun?',
      ],
      [
        'Lihat garis dan lengkungnya.',
        'Bandingkan bagian atas dan bawah.',
        'Ikuti garis huruf di antara daun.',
      ],
      'H → H',
    ),
    en: lesson(
      ['Letter trail', 'Twin leaves', 'Hidden letter'],
      ['Find this letter shape.', 'Match the same letter.', 'Which letter is behind the leaves?'],
      [
        'Look at the lines and curves.',
        'Compare the top and bottom.',
        'Trace the lines between the leaves.',
      ],
      'H → H',
    ),
  },
  shape: {
    id: lesson(
      ['Batu pertama', 'Celah jembatan', 'Susun jembatan'],
      [
        'Temukan bentuk yang sama.',
        'Bentuk mana yang pas di celah?',
        'Isi celah dari kiri ke kanan.',
      ],
      [
        'Perhatikan sisi dan sudutnya.',
        'Bandingkan tepi batu dengan celah.',
        'Pilih satu keping untuk setiap celah.',
      ],
      '△ □ → ▲ ■',
    ),
    en: lesson(
      ['First stone', 'Bridge gap', 'Build the bridge'],
      ['Find the same shape.', 'Which piece fits the gap?', 'Fill the gaps from left to right.'],
      [
        'Notice the corners and sides.',
        'Compare the edge with the gap.',
        'Pick one piece for each gap.',
      ],
      '△ □ → ▲ ■',
    ),
  },
  robot: {
    id: lesson(
      ['Satu langkah', 'Ikuti jalan', 'Perbaiki rute'],
      [
        'Pilih arah menuju paket.',
        'Susun panah mengikuti jalan.',
        'Ketuk panah yang keliru, lalu ganti arahnya.',
      ],
      [
        'Robot mulai di kiri bawah.',
        'Ikuti petak terang sesuai nomor.',
        'Ketuk panah yang salah, lalu pilih penggantinya.',
      ],
      '🤖 ⬜ 📦 → ➜ ➜',
    ),
    en: lesson(
      ['One step', 'Follow the road', 'Fix the route'],
      [
        'Choose the direction to the parcel.',
        'Arrange arrows along the road.',
        'Tap the wrong arrow and change its direction.',
      ],
      [
        'Start at the bottom left.',
        'Follow the bright squares in order.',
        'Tap the wrong arrow, then choose a replacement.',
      ],
      '🤖 ⬜ 📦 → ➜ ➜',
    ),
  },
  pattern: {
    id: lesson(
      ['Dua ubin', 'Sepasang ubin', 'Tiga ubin'],
      [
        'Ubin apa yang datang berikutnya?',
        'Lengkapi kelompok yang berulang.',
        'Cari ubin terakhir yang hilang.',
      ],
      [
        'Lihat dua ubin pertama.',
        'Dua sama, lalu satu berbeda.',
        'Lihat urutan tiga ubin pertama.',
      ],
      '★ ● ★ ? → ●',
    ),
    en: lesson(
      ['Two tiles', 'Paired tiles', 'Three tiles'],
      ['Which tile comes next?', 'Complete the repeating group.', 'Find the last missing tile.'],
      [
        'Look at the first two tiles.',
        'Two alike, then one different.',
        'Look at the first three tiles.',
      ],
      '★ ● ★ ? → ●',
    ),
  },
}
const symbols: Record<string, string[]> = {
  circle: ['●', 'Lingkaran', 'Circle'],
  triangle: ['▲', 'Segitiga', 'Triangle'],
  square: ['■', 'Persegi', 'Square'],
  right: ['→', 'Kanan', 'Right'],
  left: ['←', 'Kiri', 'Left'],
  up: ['↑', 'Atas', 'Up'],
  down: ['↓', 'Bawah', 'Down'],
}
export function PuzzlePanel({
  question: q,
  kind,
  lang,
  busy,
  intro,
  start,
  feedback,
  next,
  hint,
  answer,
  interact,
}: {
  question: Challenge
  kind: PuzzleKind
  lang: Language
  busy: boolean
  intro: boolean
  start: () => void
  feedback: string
  next: () => void
  hint: () => void
  answer: (ids: string[]) => void
  interact: () => void
}) {
  const en = lang === 'en',
    copy = lessons[kind][lang],
    level = q.levelId - 1
  const cue = q.cue!,
    slots = q.slots!
  const [pieces, set] = useState<string[]>(
    () => q.draft?.map((ref) => q.options.find((o) => o.ref === ref)!.id) ?? [],
  )
  const [edit, at] = useState<number | null>(null)
  const [marked, mark] = useState<number[]>([])
  const glyph = (ref: string) => symbols[ref]?.[0] ?? ref
  const label = (ref: string) => symbols[ref]?.[en ? 2 : 1] ?? ref
  const refFor = (id: string) => q.options.find((o) => o.id === id)?.ref ?? ''
  function add(id: string) {
    interact()
    if (slots === 1) {
      answer([id])
      return
    }
    if (edit !== null) {
      set(pieces.map((p, i) => (i === edit ? id : p)))
      at(null)
    } else if (pieces.length < slots) set([...pieces, id])
  }
  if (intro)
    return (
      <>
        <p>{copy.prompts[level]}</p>
        <div className="puzzle-example">{copy.example}</div>
        <PrimaryButton icon="play" disabled={busy} onClick={start}>
          {en ? 'My turn' : 'Giliranku'}
        </PrimaryButton>
      </>
    )
  if (feedback === 'correct')
    return (
      <>
        <p role="status">{en ? 'Great work!' : 'Hebat, berhasil!'}</p>
        <PrimaryButton onClick={next}>{en ? 'Next level' : 'Level berikutnya'}</PrimaryButton>
      </>
    )
  return (
    <div className="lv-stack puzzle" data-kind={kind} data-level={q.levelId} data-hint={q.hint}>
      <p role="status">
        {feedback === 'retry'
          ? en
            ? 'Almost! Try again.'
            : 'Hampir berhasil! Coba lagi.'
          : copy.prompts[level]}
      </p>
      {kind === 'robot' ? (
        <div className="puzzle-road">
          {Array.from({ length: 9 }, (_, i) => {
            const n = cue.indexOf(i)
            return (
              <span
                key={i}
                role="img"
                data-step={n}
                aria-label={
                  (en ? 'Row ' : 'Baris ') +
                  (Math.floor(i / 3) + 1) +
                  (en ? ', column ' : ', kolom ') +
                  ((i % 3) + 1) +
                  ', ' +
                  (n === 0
                    ? 'Robot'
                    : n === slots
                      ? en
                        ? 'Parcel'
                        : 'Paket'
                      : n < 0
                        ? en
                          ? 'Closed'
                          : 'Tertutup'
                        : (en ? 'Step ' : 'Langkah ') + n)
                }
              >
                {n === 0 ? '🤖' : n === slots ? '📦' : n > 0 ? n : ''}
              </span>
            )
          })}
        </div>
      ) : (
        <div className="puzzle-cue">
          {cue.map((value, i) =>
            kind === 'count' ? (
              <button
                key={i}
                aria-label={(en ? 'Apple ' : 'Apel ') + (i + 1)}
                aria-pressed={marked.includes(i)}
                onClick={() => {
                  interact()
                  mark(marked.includes(i) ? marked.filter((x) => x !== i) : [...marked, i])
                }}
              >
                🍎
              </button>
            ) : (
              <span role="img" key={i} data-ref={value} aria-label={label(String(value))}>
                {glyph(String(value))}
              </span>
            ),
          )}
          {kind === 'pattern' && <span>?</span>}
        </div>
      )}
      {q.hint && (
        <p className="puzzle-tip">
          {q.hint === 'repeat'
            ? copy.prompts[level]
            : q.hint === 'compare'
              ? copy.hints[level]
              : copy.example}
        </p>
      )}
      {slots > 1 && (
        <div className="puzzle-pieces">
          {Array.from({ length: slots }, (_, i) => (
            <button
              key={i}
              disabled={!pieces[i] || busy}
              aria-pressed={edit === i}
              aria-label={
                (en ? 'Slot ' : 'Posisi ') + (i + 1) + ' ' + label(refFor(pieces[i] ?? ''))
              }
              onClick={() => {
                interact()
                at(i)
              }}
            >
              {pieces[i] ? glyph(refFor(pieces[i]!)) : '·'}
            </button>
          ))}
        </div>
      )}
      <div className="puzzle-options">
        {q.options.map((o) => (
          <button
            key={o.id}
            data-ref={o.ref}
            aria-label={label(o.ref)}
            disabled={busy || (slots > 1 && pieces.length === slots && edit === null)}
            onClick={() => add(o.id)}
          >
            {glyph(o.ref)}
          </button>
        ))}
      </div>
      {slots > 1 && (
        <div className="aw-row">
          <SecondaryButton
            disabled={busy}
            onClick={() => {
              interact()
              set([])
              at(null)
            }}
          >
            {en ? 'Reset' : 'Atur ulang'}
          </SecondaryButton>
          <PrimaryButton
            icon="play"
            disabled={busy || pieces.length !== slots}
            onClick={() => answer(pieces)}
          >
            {kind === 'shape' ? (en ? 'Build' : 'Pasang') : en ? 'Run' : 'Jalankan'}
          </PrimaryButton>
        </div>
      )}
      <SecondaryButton disabled={busy} onClick={hint}>
        {en ? 'Hint' : 'Bantuan'}
      </SecondaryButton>
    </div>
  )
}
