import { useRef, type CSSProperties, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface Testimonial {
  quote: string
  name: string
  role?: string
  avatar?: string
}

export interface TestimonialTunnelProps {
  testimonials: Testimonial[]
  /** Screen-heights of scrolling to fly through all quotes. */
  scrollLength?: number
  className?: string
  /** Fixed heading in the middle of the tunnel, e.g. "What clients say". */
  children?: ReactNode
}

const GAP = 700 // px of depth between quotes

// Spread cards around the centre so they pass the viewer on different sides.
const SPOTS = [
  [-30, -18],
  [28, 14],
  [-26, 22],
  [32, -20],
  [-8, -30],
  [10, 28],
] as const

/**
 * Testimonial cards scattered through 3D space that fly past as you scroll (the floating
 * paper-quotes style). CSS 3D only. With reduced motion it is a simple grid of quotes.
 */
export function TestimonialTunnel({ testimonials, scrollLength = 4, className = '', children }: TestimonialTunnelProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const depth = testimonials.length * GAP + 400

  useScrollProgress(ref, (p) => ref.current?.style.setProperty('--progress', String(p)), { enabled: !reducedMotion })

  const card = (t: Testimonial) => (
    <figure className="rounded-2xl bg-[#f5f1e8] p-6 text-left text-neutral-900 shadow-2xl">
      <blockquote className="font-serif text-lg leading-snug">“{t.quote}”</blockquote>
      <figcaption className="mt-4 flex items-center gap-3 text-sm">
        {t.avatar && <img src={t.avatar} alt="" className="size-9 rounded-full object-cover" />}
        <span>
          <span className="font-semibold">{t.name}</span>
          {t.role && <span className="block text-neutral-500">{t.role}</span>}
        </span>
      </figcaption>
    </figure>
  )

  if (reducedMotion) {
    return (
      <section className={`px-4 py-16 ${className}`}>
        {children}
        <div className="mx-auto mt-8 grid max-w-5xl gap-6 md:grid-cols-2">
          {testimonials.map((t) => (
            <div key={t.name}>{card(t)}</div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section
      ref={ref}
      className={`relative ${className}`}
      style={{ height: `${scrollLength * 100}svh`, '--progress': 0 } as CSSProperties}
    >
      <div className="sticky top-0 h-svh overflow-hidden [perspective:800px]">
        {children && <div className="absolute inset-0 grid place-items-center">{children}</div>}
        <ul
          className="absolute top-1/2 left-1/2 [transform-style:preserve-3d]"
          style={{ transform: `translateZ(calc(var(--progress) * ${depth}px))` }}
        >
          {testimonials.map((t, i) => {
            const [x, y] = SPOTS[i % SPOTS.length]
            const z = -(i + 1) * GAP
            return (
              <li
                key={t.name}
                className="absolute w-[min(80vw,22rem)] -translate-1/2"
                style={{
                  transform: `translate3d(${x}vw, ${y}vh, ${z}px) rotate(${(i % 2 ? 1 : -1) * 4}deg)`,
                  // Fade in from the distance, and out just before passing the camera.
                  opacity: `clamp(0, min(calc((var(--progress) * ${depth} - ${-z - 2200}) / 600), calc((${-z} - var(--progress) * ${depth}) / 250)), 1)`,
                }}
              >
                {card(t)}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
