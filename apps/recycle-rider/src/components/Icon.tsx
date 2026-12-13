import type { ReactNode } from 'react'

export type IconName =
  | 'check'
  | 'rider'
  | 'recycle'
  | 'sprout'
  | 'paper'
  | 'plastic'
  | 'metal'
  | 'ewaste'
  | 'more'
  | 'scale'
  | 'menu'
  | 'close'
  | 'bulb'
  | 'play'
  | 'pause'
  | 'arrow-left'
  | 'arrow-right'
  | 'drop'
  | 'bolt'

const PATHS: Record<IconName, ReactNode> = {
  check: <path d="M3.5 8.5l3 3 6-7" />,
  rider: (
    <>
      <circle cx="8" cy="23.5" r="3.8" />
      <circle cx="25" cy="23.5" r="3.8" />
      <path d="M4.2 23.5c0-4 2.4-6.5 6-6.5h4.8l1.6 6.5h4.6" />
      <path d="M21.2 23.5L24 11" />
      <path d="M21.5 11h5" />
      <rect x="3.5" y="5" width="8" height="7" rx="1" />
    </>
  ),
  recycle: (
    <>
      <path d="M10 9.5a8 8 0 0 1 13 2.5" />
      <path d="M23.5 7v5h-5" />
      <path d="M22 22.5a8 8 0 0 1-13-2.5" />
      <path d="M8.5 25v-5h5" />
    </>
  ),
  sprout: (
    <>
      <path d="M16 28V15" />
      <path d="M16 17c-6 0-9-4-9-9 6 0 9 4 9 9z" />
      <path d="M16 14c0-5 3-8 9-8 0 5-3 8-9 8z" />
      <path d="M9 28h14" />
    </>
  ),
  paper: (
    <>
      <path d="M8 4h11l6 6v18H8z" />
      <path d="M19 4v6h6" />
      <path d="M12 16h9M12 21h9" />
    </>
  ),
  plastic: (
    <>
      <path d="M13 3h6v4l3 4v16a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V11l3-4z" />
      <path d="M10 16h12" />
    </>
  ),
  metal: (
    <>
      <ellipse cx="16" cy="8" rx="8" ry="3" />
      <path d="M8 8v16c0 1.7 3.6 3 8 3s8-1.3 8-3V8" />
      <path d="M8 16c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </>
  ),
  ewaste: (
    <>
      <rect x="4" y="5" width="24" height="16" rx="2" />
      <path d="M12 27h8M16 21v6" />
    </>
  ),
  more: (
    <g fill="currentColor" stroke="none">
      <circle cx="8" cy="16" r="2.6" />
      <circle cx="16" cy="16" r="2.6" />
      <circle cx="24" cy="16" r="2.6" />
    </g>
  ),
  menu: <path d="M5 9h22M5 16h22M5 23h22" />,
  play: <path d="M10 6.5v19l15-9.5z" />,
  pause: <path d="M11 7v18M21 7v18" />,
  'arrow-left': <path d="M26 16H7M14 8l-8 8 8 8" />,
  'arrow-right': <path d="M6 16h19M18 8l8 8-8 8" />,
  drop: <path d="M16 4c5 7 9 11.5 9 16a9 9 0 0 1-18 0c0-4.5 4-9 9-16z" />,
  bolt: <path d="M18 3L7 18h8l-2 11 11-15h-8z" />,
  bulb: (
    <>
      <path d="M12 22h8M13 26h6" />
      <path d="M16 4a8 8 0 0 0-5 14.2c.7.6 1 1.4 1 2.3V22h8v-1.5c0-.9.4-1.7 1-2.3A8 8 0 0 0 16 4z" />
    </>
  ),
  close: <path d="M8 8l16 16M24 8L8 24" />,
  scale: (
    <>
      <path d="M20 7v26M12 33h16M7 12h26" />
      <path d="M10 12l-5 11h10zM30 12l-5 11h10z" />
    </>
  ),
}

/** View box per icon: the small check is drawn on 16, the balance scale on 40, the rest on 32. */
const VIEW: Partial<Record<IconName, number>> = { check: 16, scale: 40 }

/** Line icons from the design. Always decorative: the text next to each says what it means. */
export function Icon({
  name,
  size = 40,
  color = 'currentColor',
  strokeWidth = 2.2,
}: {
  name: IconName
  size?: number
  color?: string
  strokeWidth?: number
}) {
  const box = VIEW[name] ?? 32
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${box} ${box}`}
      fill="none"
      stroke={color}
      color={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  )
}
