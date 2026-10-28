import { useEffect, useId, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface RotatingBadgeProps {
  /** Text that runs around the circle, e.g. "100% natural • farm fresh • no additives •". */
  text: string
  /** Centre content: an icon, a percentage, a small logo. */
  children?: ReactNode
  /** Diameter in px. */
  size?: number
  /** Seconds per full turn. */
  duration?: number
  /** Also spin faster while the page is scrolling. */
  scrollBoost?: boolean
  color?: string
  background?: string
  className?: string
}

/**
 * Circular "sticker" with text running around the edge that slowly turns (the "Naturally
 * good / 100% natural" badge). SVG textPath plus the Web Animations API. It sits still with
 * reduced motion, and screen readers hear the text once.
 */
export function RotatingBadge({
  text,
  children,
  size = 120,
  duration = 14,
  scrollBoost = true,
  color = 'currentColor',
  background = 'transparent',
  className = '',
}: RotatingBadgeProps) {
  const ringRef = useRef<SVGSVGElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const pathId = useId()

  useEffect(() => {
    const ring = ringRef.current
    if (!ring || reducedMotion) return
    const spin = ring.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: duration * 1000, iterations: Infinity })
    if (!scrollBoost) return () => spin.cancel()

    let lastY = scrollY
    let settle = 0
    const onScroll = () => {
      const v = Math.min(Math.abs(scrollY - lastY), 80)
      lastY = scrollY
      spin.playbackRate = 1 + v / 8
      clearTimeout(settle)
      settle = window.setTimeout(() => (spin.playbackRate = 1), 150)
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      spin.cancel()
      clearTimeout(settle)
      removeEventListener('scroll', onScroll)
    }
  }, [reducedMotion, duration, scrollBoost])

  return (
    <div
      className={`relative grid shrink-0 place-items-center rounded-full ${className}`}
      style={{ width: size, height: size, background, color }}
      role="img"
      aria-label={text.replace(/[•·]/g, ',')}
    >
      <svg ref={ringRef} viewBox="0 0 100 100" aria-hidden className="absolute inset-0 h-full w-full">
        <defs>
          <path id={pathId} d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
        </defs>
        <text fontSize="9.5" fontWeight="700" letterSpacing="2.4" fill="currentColor" style={{ textTransform: 'uppercase' }}>
          <textPath href={`#${pathId}`} textLength={238} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <div aria-hidden className="relative">
        {children}
      </div>
    </div>
  )
}
