import type { ReactNode } from 'react'

/** One stage of a newspaper's trip from a home to a new sheet. */
export interface PaperStage {
  key: string
  title: string
  text: string
  art: ReactNode
}

const INK = '#0E5B3A'
const PAPER = '#FFFFFF'
const KRAFT = '#E9DCC3'
const STRING = '#C98A2B'
const WATER = '#9FD3E0'
const LEAF = '#3FA535'

/* Each drawing is 160 x 120. Classes starting `art-` move in CSS (and stay still when motion is reduced). */

const collect = (
  <g className="art-bob">
    {[72, 56, 40].map((y) => (
      <g key={y}>
        <rect x="30" y={y} width="100" height="16" rx="3" fill={PAPER} stroke={INK} strokeWidth="2.5" />
        <path d={`M40 ${y + 8}h40`} stroke={KRAFT} strokeWidth="3" strokeLinecap="round" />
      </g>
    ))}
    <path d="M80 36v54" stroke={STRING} strokeWidth="3" />
    <path d="M80 36c-12-14-26-4-12 4M80 36c12-14 26-4 12 4" fill="none" stroke={STRING} strokeWidth="3" strokeLinecap="round" />
    <path d="M22 100h116" stroke={KRAFT} strokeWidth="4" strokeLinecap="round" />
  </g>
)

const sort = (
  <g>
    {[
      { x: 14, label: 'NEWS' },
      { x: 62, label: 'OFFICE' },
      { x: 110, label: 'BOX' },
    ].map((b) => (
      <g key={b.x}>
        <path d={`M${b.x} 64h36v38h-36z`} fill={KRAFT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <text x={b.x + 18} y="88" textAnchor="middle" fontSize="8" fontWeight="700" fill={INK} fontFamily="Poppins, sans-serif">
          {b.label}
        </text>
      </g>
    ))}
    <g className="art-drop">
      <rect x="70" y="14" width="20" height="26" rx="2" fill={PAPER} stroke={INK} strokeWidth="2.5" />
      <path d="M74 22h12M74 28h12M74 34h8" stroke={KRAFT} strokeWidth="2" strokeLinecap="round" />
    </g>
  </g>
)

const pulp = (
  <g>
    <defs>
      <clipPath id="vat-clip">
        <path d="M32 44h96l-9 56H41z" />
      </clipPath>
    </defs>
    <g clipPath="url(#vat-clip)">
      <rect x="20" y="40" width="120" height="70" fill={PAPER} />
      <path
        className="art-wave"
        d="M-40 66c10-6 20-6 30 0s20 6 30 0 20-6 30 0 20 6 30 0 20-6 30 0 20 6 30 0 20-6 30 0 20 6 30 0V110H-40z"
        fill={WATER}
      />
      <g className="art-spin" style={{ transformOrigin: '80px 84px' }}>
        <path d="M80 84m-12 0a12 12 0 1 1 12 12" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="66" cy="94" r="3" fill={KRAFT} />
        <circle cx="96" cy="78" r="3" fill={KRAFT} />
      </g>
    </g>
    <path d="M32 44h96l-9 56H41z" fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M26 44h108" stroke={INK} strokeWidth="3" strokeLinecap="round" />
  </g>
)

const clean = (
  <g>
    <circle cx="80" cy="66" r="34" fill={PAPER} stroke={INK} strokeWidth="2.5" />
    <g stroke={KRAFT} strokeWidth="2">
      {[56, 66, 76].map((v) => (
        <path key={`h${v}`} d={`M50 ${v}h60`} />
      ))}
      {[62, 74, 86, 98].map((v) => (
        <path key={`v${v}`} d={`M${v} 38v56`} />
      ))}
    </g>
    <circle cx="80" cy="66" r="34" fill="none" stroke={INK} strokeWidth="2.5" />
    {[
      { cx: 70, d: '0s' },
      { cx: 88, d: '0.6s' },
      { cx: 80, d: '1.2s' },
    ].map((drop) => (
      <circle key={drop.cx} className="art-float" style={{ animationDelay: drop.d }} cx={drop.cx} cy="60" r="4" fill="#33413A" />
    ))}
    <path className="art-twinkle" d="M126 26l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={LEAF} />
  </g>
)

const press = (
  <g>
    <rect className="art-feed" x="-40" y="57" width="240" height="6" fill={PAPER} stroke={INK} strokeWidth="2" />
    {[38, 82].map((cy) => (
      <g key={cy}>
        <circle cx="80" cy={cy} r="19" fill={KRAFT} stroke={INK} strokeWidth="2.5" />
        <g className={cy === 38 ? 'art-roll' : 'art-roll-back'} style={{ transformOrigin: `80px ${cy}px` }}>
          <path d={`M80 ${cy - 12}v24M68 ${cy}h24`} stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>
    ))}
    <g className="art-steam" stroke={WATER} strokeWidth="3" strokeLinecap="round" fill="none">
      <path d="M124 48c-4-6 4-8 0-14" />
      <path d="M136 48c-4-6 4-8 0-14" />
    </g>
  </g>
)

const renew = (
  <g>
    <rect x="44" y="18" width="72" height="88" rx="6" fill={PAPER} stroke={INK} strokeWidth="2.5" />
    {[38, 50, 62, 74, 86].map((y) => (
      <path key={y} d={`M58 ${y}h46`} stroke={KRAFT} strokeWidth="2.5" strokeLinecap="round" />
    ))}
    {[28, 46, 64, 82, 100].map((y) => (
      <circle key={y} cx="44" cy={y - 4} r="4" fill={PAPER} stroke={INK} strokeWidth="2" />
    ))}
    <g className="art-grow" style={{ transformOrigin: '128px 104px' }}>
      <path d="M128 104V82" stroke={LEAF} strokeWidth="3" strokeLinecap="round" />
      <path d="M128 88c-10 0-14-6-14-14 9 0 14 5 14 14zM128 84c0-9 5-14 14-14 0 8-5 14-14 14z" fill={LEAF} />
    </g>
  </g>
)

export const PAPER_STAGES: PaperStage[] = [
  {
    key: 'collect',
    title: 'Collect',
    text: 'A rider picks up your old newspapers, books and cartons and weighs them at your door.',
    art: collect,
  },
  {
    key: 'sort',
    title: 'Sort',
    text: 'At our hub, paper is sorted by grade. Newspaper, office paper and cardboard each suit a different mill.',
    art: sort,
  },
  {
    key: 'pulp',
    title: 'Pulp',
    text: 'At the mill, the paper is soaked and churned with water until it breaks down into a slush of fibres.',
    art: pulp,
  },
  {
    key: 'clean',
    title: 'Clean',
    text: 'Screens catch staples, tape and plastic, and the ink is washed or floated off the fibres.',
    art: clean,
  },
  {
    key: 'press',
    title: 'Press and dry',
    text: 'The pulp is spread thin, squeezed between heavy rollers and dried with heat into one long sheet.',
    art: press,
  },
  {
    key: 'renew',
    title: 'New paper',
    text: 'The sheet is rolled and cut into new newspaper, notebooks and boxes, ready for its next life.',
    art: renew,
  },
]

export function StageArt({ stage }: { stage: PaperStage }) {
  return (
    <svg className="stage-art" viewBox="0 0 160 120" aria-hidden="true">
      {stage.art}
    </svg>
  )
}
