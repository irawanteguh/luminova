import { useId } from 'react'

export function AnimalArt({ animal, happy }: { animal: string; happy: boolean }) {
  const id = useId()
  const [fur, shade] = (
    {
      rabbit: ['#fff0df', '#d8ab9e'],
      monkey: ['#b97858', '#824b56'],
      squirrel: ['#eb9a62', '#ae5948'],
      cat: ['#ffc98b', '#db895d'],
      dog: ['#dd985c', '#ab634c'],
    } as Record<string, string[]>
  )[animal]!
  const long = animal === 'rabbit',
    floppy = animal === 'dog',
    round = animal === 'monkey'
  return (
    <svg viewBox="0 0 180 165" aria-hidden="true" className="ap-animal-art">
      <defs>
        <radialGradient id={id} cx=".36" cy=".28" r=".82">
          <stop stopColor={fur} />
          <stop offset="1" stopColor={shade} />
        </radialGradient>
      </defs>
      {animal === 'squirrel' && (
        <path
          d="M126 137C172 131 179 91 150 74c-18-10-42 11-30 25 10 11 25 0 17-9 15 19-1 31-18 31"
          fill={shade}
        />
      )}
      <ellipse cx="90" cy="139" rx="47" ry="26" fill={fur} />
      {[-1, 1].map((side) => (
        <g key={side} transform={side === -1 ? undefined : 'translate(180) scale(-1 1)'}>
          {long ? (
            <g transform="rotate(-16 54 62)">
              <ellipse cx="54" cy="40" rx="19" ry="37" fill={fur} />
              <ellipse cx="54" cy="37" rx="9" ry="26" fill="#f3acae" />
            </g>
          ) : round ? (
            <>
              <circle cx="35" cy="78" r="22" fill={shade} />
              <circle cx="35" cy="78" r="13" fill="#f2b28f" />
            </>
          ) : floppy ? (
            <ellipse cx="39" cy="78" rx="21" ry="38" transform="rotate(20 39 78)" fill={shade} />
          ) : (
            <>
              <path d="M34 77 Q24 30 40 22 Q55 27 72 55Z" fill={fur} />
              <path d="M41 60 Q33 39 40 32 Q52 35 58 54Z" fill="#ef9b9e" />
            </>
          )}
        </g>
      ))}
      <ellipse cx="90" cy="89" rx="59" ry="53" fill={`url(#${id})`} />
      {round && (
        <path
          d="M90 65C68 44 45 62 50 82c3 8-12 16 0 34 11 19 69 19 80 0 12-18-3-26 0-34 5-20-18-38-40-17Z"
          fill="#f6c09d"
        />
      )}
      <ellipse cx="90" cy="113" rx="34" ry="22" fill="#fff2df" />
      {[60, 120].map((x) => (
        <g key={x}>
          {happy ? (
            <path
              d={`M${x - 10} 87q10-15 20 0`}
              stroke="#382747"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
          ) : (
            <>
              <ellipse cx={x} cy="85" rx="12" ry="15" fill="#fff" />
              <ellipse cx={x + 1} cy="86" rx="8" ry="11" fill="#382747" />
              <circle cx={x + 4} cy="82" r="3" fill="#fff" />
            </>
          )}
          <ellipse cx={x} cy="104" rx="10" ry="5" fill="#ef939e" opacity=".65" />
        </g>
      ))}
      <path d="M81 103q9-6 18 0-2 8-9 9-7-1-9-9" fill={floppy ? '#55313a' : '#bf6378'} />
      <path
        d={happy ? 'M76 117q14 15 28 0Z' : 'M78 116q5 8 12 1 7 7 12-1'}
        stroke="#623545"
        strokeWidth="3"
        fill={happy ? '#ae5266' : 'none'}
        strokeLinecap="round"
      />
      {animal === 'cat' && (
        <path
          d="M46 106l-17-4m19 10-18 3m104-9 17-4m-19 10 18 3"
          stroke="#754d51"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      <path d="M69 145q21 9 42 0l-21 16Z" fill={happy ? '#f9bf4e' : '#a989ef'} />
    </svg>
  )
}

export function FoodArt({
  food,
  mode,
}: {
  food: string
  mode?: 'whole' | 'piece' | 'silhouette'
}) {
  const id = useId()
  const part = mode === 'piece'
  const shapes: Record<string, React.ReactNode> = {
    carrot: part ? (
      <>
        <ellipse cx="45" cy="56" rx="20" ry="14" fill="#f4763e" />
        <ellipse cx="45" cy="51" rx="18" ry="10" fill="#ffb657" />
        <ellipse cx="71" cy="36" rx="13" ry="10" fill="#ff934b" />
      </>
    ) : (
      <>
        <path d="M66 35q0-27 16-25 4 8-7 19 15-9 20-2-1 10-21 14" fill="#64aa54" />
        <path d="M73 36Q53 19 37 39 25 57 15 78q-3 10 8 6 35-13 51-32 6-9-1-16" fill="#ff9548" />
        <path d="m40 47 10 7m-21 9 7 5" stroke="#d75e38" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    banana: part ? (
      <>
        <circle cx="39" cy="56" r="19" fill="#f1c874" />
        <circle cx="39" cy="53" r="16" fill="#fff0ba" />
        <circle cx="69" cy="39" r="14" fill="#ffdc83" />
        <circle cx="69" cy="36" r="11" fill="#fff0ba" />
        <circle cx="39" cy="53" r="3" fill="#b48257" />
      </>
    ) : (
      <>
        <path
          d="M14 45q35 22 64-20l11 4C90 76 42 90 15 61Z"
          fill="#ffd75c"
          stroke="#dca044"
          strokeWidth="3"
        />
        <path d="m79 25 3-10 8 4-1 10M14 45l-5 5 6 11" fill="#815539" />
        <path
          d="M25 58q36 17 55-20"
          stroke="#fff0a7"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      </>
    ),
    nut: (
      <>
        <ellipse cx="42" cy="52" rx="19" ry="25" transform="rotate(-27 42 52)" fill="#bf794c" />
        <ellipse cx="66" cy="58" rx="15" ry="21" transform="rotate(29 66 58)" fill="#e4a062" />
        <path d="M33 36q12 9 16 31m21-25-11 27" stroke="#9d593e" strokeWidth="3" fill="none" />
      </>
    ),
    fish: (
      <>
        <path d="M14 48q30-36 63-7l15-14v40L77 54Q41 84 14 48Z" fill="#62c8e7" />
        <path d="m42 31 10-13 12 18m-18 19 13 12 4-17" fill="#368bb6" />
        <circle cx="30" cy="45" r="5" fill="#304668" />
        <path d="M42 36q8 10 0 23" stroke="#368bb6" strokeWidth="3" fill="none" />
      </>
    ),
    biscuit: (
      <>
        <path
          d="M31 40c-17 7-25-8-15-16 6-5 14-2 18 4l32 10c8-5 16-3 18 4 3 8-4 14-11 13 1 9-5 14-12 12-6-1-8-7-7-12L29 47c-9 6-19 1-18-7 0-4 3-8 7-9"
          fill="#cc935f"
        />
        <path d="m37 37 25 8" stroke="#f2bc84" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    cheese: (
      <>
        <path d="M16 46 68 23 89 42 86 69 22 77Z" fill="#ffd45c" />
        <path d="m16 46 73-4-3 27-64 8Z" fill="#ffbd49" />
        <ellipse cx="39" cy="59" rx="7" ry="5" fill="#e29843" />
        <ellipse cx="68" cy="54" rx="5" ry="4" fill="#e29843" />
      </>
    ),
    apple: (
      <>
        <path
          d="M48 33c-38-18-43 36-14 43 9 2 13-3 16-3 5 0 10 5 19 1 26-11 19-58-16-41Z"
          fill="#f57b8a"
        />
        <path
          d="M51 34q-1-16 9-20m-8 12q-16 0-16-12 14-1 16 12"
          stroke="#5c9653"
          strokeWidth="4"
          fill="#79c971"
        />
      </>
    ),
    leaf: (
      <>
        <path d="M18 70Q10 34 82 23q4 48-64 47Z" fill="#76bf60" />
        <path d="M18 72 63 38" stroke="#4d9256" strokeWidth="4" />
      </>
    ),
    seed: (
      <>
        <path d="M25 65q-10-19 26-39 21 24 5 45-18 14-31-6Z" fill="#d6ae81" />
        <path d="m38 70 12-30" stroke="#987058" strokeWidth="3" />
        <ellipse cx="69" cy="64" rx="8" ry="13" transform="rotate(22 69 64)" fill="#bc8d6b" />
      </>
    ),
    stone: (
      <path
        d="M17 64q-10-23 20-32 21-11 43 13 15 27-16 31-34 5-47-12Z"
        fill="#aa928a"
        stroke="#846e70"
        strokeWidth="3"
      />
    ),
    radish: (
      <>
        <circle cx="44" cy="55" r="24" fill="#e96e99" />
        <path
          d="M53 34q0-17 13-21m-12 23q8-12 18-8m-41 47-8 11"
          stroke="#69ab5b"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </>
    ),
    pear: (
      <>
        <path
          d="M50 27q13 0 17 17l13 16q11 24-31 23-39-2-26-23l12-18q4-15 15-15Z"
          fill="#c4c960"
        />
        <path d="M52 31q-2-10 9-15" fill="none" stroke="#80614c" strokeWidth="5" />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 100 95" aria-hidden="true" className="ap-food-art">
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 .12 0 0 0 0 .16 0 0 0 0 .24 0 0 0 1 0" />
        </filter>
      </defs>
      <g filter={mode === 'silhouette' ? `url(#${id})` : undefined}>
        {part && !['banana', 'carrot'].includes(food) ? (
          <g transform="translate(-18 -6) scale(1.33)" clipPath="inset(0 36px 0 0 round 5px)">
            {shapes[food]}
          </g>
        ) : (
          shapes[food]
        )}
      </g>
    </svg>
  )
}
