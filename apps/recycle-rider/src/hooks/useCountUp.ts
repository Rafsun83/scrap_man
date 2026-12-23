import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './useInView'

/** Eases the shown number from its last value to `target`. Jumps straight there when motion is reduced. */
export function useCountUp(target: number, durationMs = 600) {
  const [value, setValue] = useState(target)
  const from = useRef(target)

  useEffect(() => {
    if (prefersReducedMotion() || typeof requestAnimationFrame === 'undefined') {
      from.current = target
      setValue(target)
      return
    }
    const start = performance.now()
    const begin = from.current
    let frame = 0
    // Read the clock here: the frame timestamp is not on the same clock in every environment.
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      const next = begin + (target - begin) * eased
      from.current = next
      setValue(next)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs])

  return value
}
