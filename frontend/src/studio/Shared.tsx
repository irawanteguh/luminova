import { Icon, type Glyph } from '@/components/ui'
import type { ReactNode } from 'react'
export function PreviewLabel() {
  return (
    <span className="studio-label">
      <Icon name="spark" size={18} />
      Pratinjau internal
    </span>
  )
}
export function Section({
  id,
  title,
  icon,
  aside,
  children,
}: {
  id: string
  title: string
  icon: Glyph
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section
      data-section={id}
      id={id}
      className="studio-section lv-stack"
      aria-labelledby={'h-' + id}
    >
      <div className="lv-row lv-spread">
        <h2 id={'h-' + id}>
          <span>
            <Icon name={icon} size={25} />
          </span>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}
