import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface SignatureDrawProps {
  /** Single-stroke paths of the logo/word, in writing order (export from Figma or Illustrator). */
  paths: string[]
  viewBox: string
  /** The word or brand name, for screen readers. */
  label: string
  color?: string
  strokeWidth?: number
  /** Seconds to write the whole thing. */
  duration?: number
  className?: string
}

/**
 * Hand-lettered logo that writes itself when it comes into view (the "junk" script-logo style).
 * Uses the Web Animations API on `pathLength="1"` strokes — no library — and is drawn instantly
 * with reduced motion.
 */
export function SignatureDraw({
  paths,
  viewBox,
  label,
  color = 'currentColor',
  strokeWidth = 6,
  duration = 2.2,
  className = '',
}: SignatureDrawProps) {
  const ref = useRef<SVGSVGElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const svg = ref.current
    if (!svg || reducedMotion) return
    const strokes = [...svg.querySelectorAll('path')]
    strokes.forEach((p) => (p.style.strokeDashoffset = '1'))
    let animations: Animation[] = []

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const each = (duration * 1000) / strokes.length
        animations = strokes.map((p, i) =>
          p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
            duration: each * 1.4,
            delay: i * each,
            easing: 'cubic-bezier(.6,0,.3,1)',
            fill: 'forwards',
          }),
        )
      },
      { threshold: 0.6 },
    )
    observer.observe(svg)
    return () => {
      observer.disconnect()
      animations.forEach((a) => a.cancel())
    }
  }, [reducedMotion, duration, paths.length])

  return (
    <svg ref={ref} viewBox={viewBox} role="img" aria-label={label} className={className}>
      <g fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {paths.map((d, i) => (
          <path key={i} d={d} pathLength={1} strokeDasharray="1 1" />
        ))}
      </g>
    </svg>
  )
}
