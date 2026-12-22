import { useLayoutEffect, useRef, type ReactNode } from 'react'
import './trail.css'

export function TrailModel({
  kind,
  number,
  children,
}: {
  kind: 'step' | 'level' | 'math'
  number: number
  children?: ReactNode
}) {
  return (
    <span aria-hidden="true" className={'lv-stop' + (kind === 'step' ? '' : ' rr-disc')}>
      <img
        src={'/adventure/trail/' + kind + '-' + number + '.webp'}
        width="320"
        height="320"
        alt=""
        draggable="false"
        loading={kind === 'step' ? 'lazy' : undefined}
      />
      <b>{number}</b>
      {children}
    </span>
  )
}

// Connect the platforms in reading order, including when translated labels wrap.
export function TrailPath({
  children,
  className,
  completed = 0,
}: {
  children: ReactNode
  className?: string
  completed?: number
}) {
  const list = useRef<HTMLOListElement>(null)
  const path = useRef<SVGPathElement>(null)
  const progress = useRef<SVGPathElement>(null)
  useLayoutEffect(() => {
    const ol = list.current!
    const stops = Array.from(ol.querySelectorAll('.lv-stop'))
    const draw = () => {
      const frame = ol.getBoundingClientRect()
      const points = stops.map((stop) => {
        const box = stop.getBoundingClientRect()
        return {
          x: box.left - frame.left + box.width / 2,
          y: box.top - frame.top + box.height * 0.64,
        }
      })
      let line = '',
        filled = ''
      for (const [i, { x, y }] of points.entries()) {
        const before = points[i - 1]
        if (!before) line += 'M' + x + ' ' + y
        else if (Math.abs(x - before.x) < 1) {
          // A half-turn between rows. The narrow landing page is a vertical list.
          const side = x > frame.width / 2 ? 1 : -1
          const width = Math.min(x, frame.width - x) - 4
          const bend = points[0]?.x === points[1]?.x ? 0 : (side * width * 4) / 3
          line += ` C${x + bend} ${before.y} ${x + bend} ${y} ${x} ${y}`
        } else {
          const dx = (x - before.x) * 0.5
          const rise =
            Math.abs(y - before.y) < 1 ? (i % 2 ? 1 : -1) * Math.min(13, Math.abs(dx) * 0.11) : 0
          line += ` C${before.x + dx} ${before.y + rise} ${x - dx} ${y + rise} ${x} ${y}`
        }
        if (i <= completed) filled = line
      }
      path.current?.setAttribute('d', line)
      progress.current?.setAttribute('d', filled)
    }
    const observer = new ResizeObserver(draw)
    observer.observe(ol)
    for (const stop of stops) observer.observe(stop)
    draw()
    return () => observer.disconnect()
  }, [completed, children])
  return (
    <div className="lv-trail">
      <svg aria-hidden="true" width="100%" height="100%" fill="none" strokeLinecap="round">
        <path ref={path} strokeDasharray="4 10" />
        <path ref={progress} stroke="var(--color-violet)" />
      </svg>
      <ol ref={list} className={className}>
        {children}
      </ol>
    </div>
  )
}
