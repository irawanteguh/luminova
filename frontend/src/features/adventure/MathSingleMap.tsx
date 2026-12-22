import { LockKeyhole, Play, Star } from 'lucide-react'
import { TrailModel, TrailPath } from '@/components/ui'
import levels from '../../../../config/math-single.json'
import type { Language } from './catalog'

export function MathSingleMap({
  lang,
  rounds,
  busy,
  battle = false,
  start,
  stars = [],
}: {
  lang: Language
  rounds: number
  busy: boolean
  battle?: boolean
  start: (level: number) => void
  stars?: number[]
}) {
  const best = Math.floor(rounds / 2)
  const en = lang === 'en'
  return (
    <>
      <h2>
        {en ? 'Choose level' : 'Pilih level'}
        {!battle && (
          <span className="rr-count">
            <Star aria-hidden="true" fill="var(--color-sun)" size={22} />
            {stars.length}/{levels.length}
          </span>
        )}
      </h2>
      <div className="rr-path">
        <TrailPath className="rr-levels" completed={best}>
          {levels.map(({ name }, i) => {
            const n = i + 1,
              done = n <= best,
              locked = !battle && n > best + 1
            return (
              <li key={n}>
                <button
                  type="button"
                  disabled={locked || busy}
                  aria-label={'Level ' + n}
                  aria-current={!battle && n === best + 1 ? 'step' : undefined}
                  aria-description={
                    name[lang] +
                    (done
                      ? en
                        ? stars.includes(n)
                          ? ' · Completed with a star'
                          : ' · Completed'
                        : stars.includes(n)
                          ? ' · Selesai dengan bintang'
                          : ' · Selesai'
                      : locked
                        ? en
                          ? ' · Locked'
                          : ' · Terkunci'
                        : '')
                  }
                  onClick={() => start(n)}
                >
                  <TrailModel kind="math" number={n}>
                    {stars.includes(n) ? (
                      <Star className="rr-earned" fill="var(--color-sun)" aria-hidden="true" />
                    ) : locked ? (
                      <LockKeyhole className="rr-locked" aria-hidden="true" />
                    ) : (
                      <Play className="rr-go" fill="currentColor" aria-hidden="true" />
                    )}
                  </TrailModel>
                  {name[lang]}
                  {n === best + 1 && rounds % 2 === 1 && (
                    <small>{en ? 'Continue round 2' : 'Lanjut babak 2'}</small>
                  )}
                </button>
              </li>
            )
          })}
        </TrailPath>
      </div>
    </>
  )
}
