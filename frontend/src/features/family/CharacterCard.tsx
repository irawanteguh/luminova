import { useState } from 'react'
import { ProfileCard, SecondaryButton, Icon } from '@/components/ui'
import { useScene } from '@/engine/animation/experience'

type Props = {
  profile: { alias: string; avatar: number }
  detail: string
  text: (id: string, en: string) => string
  disabled?: boolean
  onPlay: () => void
  onEdit: () => void
  portrait?: React.ReactNode
  onGreet?: (active: boolean) => void
}
export default function CharacterCard({
  profile: { alias, avatar },
  detail,
  text,
  disabled,
  onPlay,
  onEdit,
  portrait,
  onGreet,
}: Props) {
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const { full } = useScene()
  const greet = (hover || focus) && !disabled
  const update = text('Edit Profil Anak', 'Edit Child Profile')
  return (
    <article
      data-enter
      data-material="floating"
      data-avatar={avatar}
      className="lf-character lv-surface"
      onPointerEnter={() => {
        setHover(true)
        onGreet?.(true)
      }}
      onPointerLeave={() => {
        setHover(false)
        onGreet?.(focus)
      }}
      onPointerCancel={() => {
        setHover(false)
        onGreet?.(false)
      }}
      onFocus={(e) => {
        const active = e.target.matches(':focus-visible')
        setFocus(active)
        onGreet?.(active || hover)
      }}
      onBlur={() => {
        setFocus(false)
        onGreet?.(hover)
      }}
    >
      <ProfileCard
        title={alias}
        detail={detail}
        disabled={disabled}
        onClick={onPlay}
        art={
          <span className="lf-stage" aria-hidden="true">
            {greet && (
              <span className="lf-hello">
                <Icon name="wave" size={18} />
                <span>
                  {text('Hai, I’m ', 'Hi, I’m ')}
                  {alias}!
                </span>
              </span>
            )}
            {portrait ?? (
              <>
                <img
                  width="384"
                  height="384"
                  alt=""
                  src={'/adventure/hello-' + avatar + '.webp'}
                />
                {greet && full && (
                  <img
                    className="lf-wave"
                    width="384"
                    height="384"
                    alt=""
                    src={'/adventure/wave-' + avatar + '.webp'}
                    onLoad={(e) => (e.currentTarget.dataset.ready = 'true')}
                  />
                )}
              </>
            )}
          </span>
        }
      />
      <SecondaryButton
        className="lf-edit"
        icon="settings"
        aria-label={update + ' · ' + alias}
        disabled={disabled}
        onClick={onEdit}
      >
        {update}
      </SecondaryButton>
    </article>
  )
}
