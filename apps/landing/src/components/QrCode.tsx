import { encode } from 'uqr'
import { useMemo } from 'react'

/**
 * A QR code for `value`, drawn as one SVG path (dark modules on white, with the standard quiet zone) so it scales
 * sharply and prints. Medium error correction keeps it readable from a screen.
 */
export function QrCode({ value, size = 176, label }: { value: string; size?: number; label: string }) {
  const { path, cells } = useMemo(() => {
    const qr = encode(value, { ecc: 'M', border: 2 })
    let d = ''
    qr.data.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark) d += `M${x} ${y}h1v1h-1z`
      }),
    )
    return { path: d, cells: qr.size }
  }, [value])
  return (
    <svg
      className="qr-code"
      width={size}
      height={size}
      viewBox={`0 0 ${cells} ${cells}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      <rect width={cells} height={cells} fill="#fff" />
      <path d={path} fill="#13304A" />
    </svg>
  )
}
