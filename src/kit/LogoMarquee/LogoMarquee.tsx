import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface LogoMarqueeProps {
  /** Logos, badges or short phrases. Rendered twice internally for a seamless loop. */
  items: ReactNode[]
  /** Accessible name, e.g. "Clients we've worked with". */
  label: string
  /** Pixels per second. */
  speed?: number
  reverse?: boolean
  /** Fade the edges into the background. */
  fade?: boolean
  className?: string
}

/**
 * Endless strip of client logos or trust badges. It pauses on hover/focus, has a visible pause
 * button (WCAG 2.2.2), stops off screen, and with reduced motion becomes a static, wrapping row.
 * Inspired by Magic UI "Marquee" and Motion Primitives "Infinite Slider".
 */
export function LogoMarquee({ items, label, speed = 40, reverse = false, fade = true, className = '' }: LogoMarqueeProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const [paused, setPaused] = useState(false)
  const animRef = useRef<Animation | null>(null)

  useEffect(() => {
    const track = trackRef.current
    if (!track || reducedMotion) return
    const half = track.scrollWidth / 2
    const anim = track.animate(
      [{ transform: `translateX(${reverse ? -half : 0}px)` }, { transform: `translateX(${reverse ? 0 : -half}px)` }],
      { duration: (half / speed) * 1000, iterations: Infinity },
    )
    animRef.current = anim
    return () => anim.cancel()
  }, [reducedMotion, speed, reverse, items.length])

  useEffect(() => {
    const anim = animRef.current
    if (!anim) return
    if (paused || !inView) anim.pause()
    else anim.play()
  }, [paused, inView])

  if (reducedMotion) {
    return (
      <ul aria-label={label} className={`flex flex-wrap items-center justify-center gap-x-10 gap-y-4 ${className}`}>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    )
  }

  const hoverPause = { onMouseEnter: () => animRef.current?.pause(), onMouseLeave: () => !paused && inView && animRef.current?.play() }

  return (
    <div ref={ref} className={`relative flex items-center gap-3 ${className}`}>
      <div
        className="min-w-0 flex-1 overflow-hidden"
        style={fade ? { maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)' } : undefined}
        {...hoverPause}
      >
        <div ref={trackRef} className="flex w-max items-center">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-label={copy ? undefined : label} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-12 pr-12">
              {items.map((item, i) => (
                <li key={i} className="shrink-0">
                  {item}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? `Play ${label}` : `Pause ${label}`}
        className="grid size-8 shrink-0 place-items-center rounded-full border border-current/20 text-xs opacity-60 hover:opacity-100"
      >
        {paused ? '▶' : '❚❚'}
      </button>
    </div>
  )
}
