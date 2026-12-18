import { Jewel } from '@/components/ui/Icon'
export function Sky() {
  return (
    <div className="la-sky" aria-hidden="true">
      <div className="la-sun" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div className={'la-cloud cloud-' + i} key={i}>
          <i />
          <i />
          <i />
        </div>
      ))}
      <svg className="la-ridge" viewBox="0 0 1500 270" preserveAspectRatio="none">
        <path
          fill="var(--haze)"
          d="M0 86Q36 55 99 128Q158 33 182 73L212 118Q258 71 300 114L375 152Q421 64 468 95L516 132Q645 8 690 32L792 132Q862 71 907 145L951 131Q1021 63 1105 128L1187 164Q1247 30 1318 118Q1425 -33 1500 77V270H0Z"
        />
        <path
          fill="var(--mist)"
          d="M0 98Q44 88 110 138Q172 152 195 185Q248 121 320 170Q383 85 451 153Q523 151 544 196Q599 142 678 172Q774 46 845 142L1019 176Q1055 68 1194 165Q1302 86 1339 154Q1410 42 1500 87V270H0Z"
        />
      </svg>
      <svg className="la-trail" viewBox="0 0 600 320" fill="none">
        <path
          d="M6 204C85 257 124 169 94 126C61 80 22 132 82 164C177 210 353 28 584 81"
          stroke="var(--highlight)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="5 10"
        />
      </svg>
      <div className="la-orbs">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <i key={i} />
        ))}
      </div>
      <span className="la-flying">
        <Jewel size={46} />
      </span>
    </div>
  )
}
