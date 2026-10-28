import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface ScrollVelocityTextProps {
  /** Phrases repeated along each row. */
  rows: string[]
  /** Base pixels per second. */
  speed?: number
  className?: string
}

/**
 * Giant rows of text that drift sideways and speed up (or reverse) with how fast you scroll —
 * the kinetic band seen on many agency sites. Alternate rows move in opposite directions. It
 * only runs while visible, and with reduced motion the rows stand still.
 * Inspired by Magic UI "Scroll Based Velocity".
 */
export function ScrollVelocityText({ rows, speed = 40, className = '' }: ScrollVelocityTextProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const inView = useInView(ref)

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion || !inView) return
    const tracks = [...el.querySelectorAll<HTMLElement>('[data-track]')]
    const offsets = tracks.map(() => 0)
    let lastY = scrollY
    let lastT = performance.now()
    let boost = 0
    let frame = 0

    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - lastT) / 1000)
      lastT = t
      const dy = scrollY - lastY
      lastY = scrollY
      // Smoothed scroll velocity adds to the base speed; scrolling up reverses the drift.
      boost += (dy / Math.max(dt, 0.001) / 8 - boost) * 0.1
      tracks.forEach((track, i) => {
        const dir = i % 2 ? -1 : 1
        const half = track.scrollWidth / 2
        offsets[i] = (offsets[i] + (speed + boost) * dir * dt) % half
        if (offsets[i] > 0) offsets[i] -= half
        track.style.translate = `${offsets[i]}px 0`
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reducedMotion, inView, speed, rows.length])

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <p className="sr-only">{rows.join('. ')}</p>
      {rows.map((row, i) => (
        <div key={i} aria-hidden className="overflow-hidden whitespace-nowrap">
          <div data-track className="flex w-max">
            {Array.from({ length: 6 }, (_, k) => (
              <span key={k} className="pr-[0.5em]">
                {row} <span className="opacity-40">✦</span>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
