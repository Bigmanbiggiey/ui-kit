import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface SpecCallout {
  /** Point on the product the line starts from, in % of the image box. */
  x: number
  y: number
  side: 'left' | 'right'
  title: string
  text?: string
}

export interface SpecCalloutsProps {
  image: string
  alt: string
  callouts: SpecCallout[]
  accent?: string
  className?: string
}

/**
 * Product in the centre with labelled leader lines to its features (the "Stevia" ingredient
 * spotlight). Callouts draw in one by one when the section appears. On phones the lines are
 * replaced by numbered dots and a numbered list, so nothing overlaps.
 */
export function SpecCallouts({ image, alt, callouts, accent = '#e879f9', className = '' }: SpecCalloutsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion) {
      el.dataset.visible = 'true'
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.visible = 'true'
          observer.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reducedMotion])

  return (
    <div ref={ref} className={`group/spec ${className}`}>
      <div className="relative mx-auto aspect-square max-w-3xl">
        <img src={image} alt={alt} className="absolute inset-[18%] h-[64%] w-[64%] object-contain drop-shadow-2xl" />
        {/* Leader lines: plain 1px bars that grow from the dot toward the label (desktop only). */}
        {callouts.map((c, i) => {
          const end = c.side === 'left' ? 23 : 77
          return (
            <span
              key={c.title}
              aria-hidden
              className="absolute hidden h-px scale-x-0 motion-safe:transition-transform motion-safe:duration-700 group-data-visible/spec:scale-x-100 md:block"
              style={{
                top: `${c.y}%`,
                left: `${Math.min(c.x, end)}%`,
                width: `${Math.abs(c.x - end)}%`,
                background: accent,
                transformOrigin: c.side === 'left' ? 'right' : 'left',
                transitionDelay: `${i * 180}ms`,
              }}
            />
          )
        })}
        {callouts.map((c, i) => (
          <span
            key={c.title}
            aria-hidden
            className="absolute grid size-6 -translate-1/2 place-items-center rounded-full text-[11px] font-bold text-black md:size-3 md:text-[0px]"
            style={{ left: `${c.x}%`, top: `${c.y}%`, background: accent, boxShadow: `0 0 0 6px color-mix(in srgb, ${accent} 30%, transparent)` }}
          >
            {i + 1}
          </span>
        ))}
        {callouts.map((c, i) => (
          <div
            key={c.title}
            aria-hidden
            className={`absolute hidden w-[22%] -translate-y-1/2 opacity-0 motion-safe:transition-opacity motion-safe:duration-500 group-data-visible/spec:opacity-100 md:block ${
              c.side === 'left' ? 'left-0 text-right' : 'right-0'
            }`}
            style={{ top: `${c.y}%`, transitionDelay: `${i * 180 + 400}ms` }}
          >
            <p className="font-semibold">{c.title}</p>
            {c.text && <p className="text-sm text-current/70">{c.text}</p>}
          </div>
        ))}
      </div>
      {/* Screen readers and phones get a plain numbered list */}
      <ol className="mx-auto mt-6 grid max-w-xl gap-3 md:sr-only">
        {callouts.map((c, i) => (
          <li key={c.title} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold text-black" style={{ background: accent }}>
              {i + 1}
            </span>
            <span>
              <span className="font-semibold">{c.title}</span>
              {c.text && <span className="block text-sm text-current/70">{c.text}</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
