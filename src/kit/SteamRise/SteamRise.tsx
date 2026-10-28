import { useEffect, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface SteamRiseProps {
  /** The hot product: a coffee cup, chai glass, bowl of soup. */
  children: ReactNode
  /** Number of wisps. */
  wisps?: number
  color?: string
  /** Where the steam starts, as % from the top of the product box. */
  originY?: number
  className?: string
}

const WISP = 'M20 200 C 0 160, 40 140, 20 100 S 0 40, 20 0'

/**
 * Soft steam curling up from a hot product (the brass filter-coffee hero). A few blurred SVG
 * strokes animated with the Web Animations API; still and faint with reduced motion.
 */
export function SteamRise({ children, wisps = 3, color = '#ffffff', originY = 18, className = '' }: SteamRiseProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion) return
    const animations = [...el.querySelectorAll<SVGSVGElement>('[data-wisp]')].map((wisp, i) =>
      wisp.animate(
        [
          { transform: 'translateY(30%) scaleX(1)', opacity: 0 },
          { transform: 'translateY(0%) scaleX(1.15)', opacity: 0.7, offset: 0.35 },
          { transform: 'translateY(-35%) scaleX(1.5)', opacity: 0 },
        ],
        { duration: 3600 + i * 500, delay: i * 900, iterations: Infinity, easing: 'ease-out' },
      ),
    )
    return () => animations.forEach((a) => a.cancel())
  }, [reducedMotion, wisps])

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 flex -translate-y-full justify-center gap-2" style={{ top: `${originY}%` }}>
        {Array.from({ length: wisps }, (_, i) => (
          <svg
            key={i}
            data-wisp
            viewBox="0 0 40 200"
            className="h-40 w-8 blur-[3px]"
            style={{ opacity: reducedMotion ? 0.35 : 0, transform: i % 2 ? 'scaleX(-1)' : undefined }}
          >
            <path d={WISP} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
          </svg>
        ))}
      </div>
      {children}
    </div>
  )
}
