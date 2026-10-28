import { useEffect, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { registerProperty } from '../lib/registerProperty'

export interface CursorRevealProps {
  /** The image everyone sees. */
  base: { src: string; alt: string }
  /** The image uncovered under the pointer (a sketch, x-ray, night version, "after"). */
  reveal: { src: string; alt: string }
  /** Radius of the reveal in px. */
  radius?: number
  className?: string
  /** Overlay content (headline). */
  children?: ReactNode
}

/**
 * Hover a hero and a blob of a second image follows the pointer — the cursor-reactive reveal
 * from the Lando Norris site (Awwwards Site of the Year 2025, by OFF+BRAND). A CSS mask with
 * registered custom properties so the blob grows and shrinks smoothly. Both images keep their
 * alt text, the reveal is decoration only, and it's off on touch and with reduced motion.
 */
export function CursorReveal({ base, reveal, radius = 140, className = '', children }: CursorRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    registerProperty('--reveal-inner', '<length>', '0px')
    registerProperty('--reveal-outer', '<length>', '0px')
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion) return
    let rect = el.getBoundingClientRect()
    const ro = new ResizeObserver(() => (rect = el.getBoundingClientRect()))
    ro.observe(el)
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      rect = el.getBoundingClientRect()
      el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
      el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
      el.style.setProperty('--reveal-inner', `${radius * 0.7}px`)
      el.style.setProperty('--reveal-outer', `${radius}px`)
    }
    const onLeave = () => {
      el.style.setProperty('--reveal-inner', '0px')
      el.style.setProperty('--reveal-outer', '0px')
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      ro.disconnect()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [radius, reducedMotion])

  const mask = 'radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%), black var(--reveal-inner, 0px), transparent var(--reveal-outer, 0px))'

  return (
    <div ref={ref} className={`relative isolate overflow-hidden ${className}`}>
      <img src={base.src} alt={base.alt} className="absolute inset-0 -z-20 h-full w-full object-cover" />
      {!reducedMotion && (
        <img
          src={reveal.src}
          alt={reveal.alt}
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover [transition:--reveal-inner_.35s_ease-out,--reveal-outer_.35s_ease-out]"
          style={{ maskImage: mask, WebkitMaskImage: mask, maskRepeat: 'no-repeat' }}
        />
      )}
      {children}
    </div>
  )
}
