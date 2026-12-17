import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { MOCKUPS, type MockupKind } from './mockups'

export interface MockupStageProps {
  /** The logo. Draw it with `currentColor` so each mockup can ink it in its own colour. */
  logo: ReactNode
  /** Brand name, used in labels ("Mbao logo on a tote bag"). */
  name: string
  kinds?: MockupKind[]
  /** Override the surface (product) and ink (logo) colours per mockup. */
  colors?: Partial<Record<MockupKind, { surface?: string; ink?: string }>>
  /** ms each mockup stays before the next. 0 turns autoplay off. */
  interval?: number
  className?: string
}

/**
 * "Here's the logo in the real world": the same mark cycles across a tote bag, apron, shop sign,
 * coffee pouch and cup, the way logo designers finish every reveal. The products are flat SVG drawn
 * here, so no mockup photos are needed. Autoplays only while on screen and pauses on hover/focus;
 * the tabs below pick one directly. Reduced motion turns autoplay off.
 * Inspired by the mockup endings of @poojasharmadesigns' reels.
 */
export function MockupStage({ logo, name, kinds = ['tote', 'apron', 'sign', 'pouch', 'cup'], colors = {}, interval = 2600, className = '' }: MockupStageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reducedMotion = usePrefersReducedMotion()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!interval || reducedMotion || paused || !inView || kinds.length < 2) return
    const t = window.setInterval(() => setActive((i) => (i + 1) % kinds.length), interval)
    return () => window.clearInterval(t)
  }, [interval, reducedMotion, paused, inView, kinds.length])

  return (
    <div
      ref={ref}
      className={className}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
        {kinds.map((kind, i) => {
          const m = MOCKUPS[kind]
          const surface = colors[kind]?.surface ?? m.surface
          const ink = colors[kind]?.ink ?? m.ink
          const on = i === active
          return (
            <div
              key={kind}
              role="tabpanel"
              id={`mockup-${kind}`}
              aria-label={`${name} logo on ${m.label}`}
              aria-hidden={!on}
              className="absolute inset-0"
              style={{ background: m.backdrop, opacity: on ? 1 : 0, scale: on ? '1' : '1.04', transition: 'opacity .6s, scale 1s cubic-bezier(.2,.8,.2,1)' }}
            >
              <svg viewBox="0 0 400 500" className="absolute inset-0 size-full" aria-hidden>
                {m.draw(surface)}
              </svg>
              <div
                className="absolute grid place-items-center *:max-h-full *:max-w-full"
                style={{ left: `${m.logo.x}%`, top: `${m.logo.y}%`, width: `${m.logo.w}%`, height: `${m.logo.h}%`, color: ink }}
              >
                {logo}
              </div>
            </div>
          )
        })}
      </div>

      <div role="tablist" aria-label={`${name} logo mockups`} className="mt-4 flex flex-wrap justify-center gap-2">
        {kinds.map((kind, i) => (
          <button
            key={kind}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`mockup-${kind}`}
            onClick={() => setActive(i)}
            className={`rounded-full border px-3 py-1.5 text-sm capitalize transition-colors ${i === active ? 'border-current bg-current/10 font-semibold' : 'border-current/20 opacity-70 hover:opacity-100'}`}
          >
            {MOCKUPS[kind].label.replace(/^an? /, '')}
          </button>
        ))}
      </div>
    </div>
  )
}
