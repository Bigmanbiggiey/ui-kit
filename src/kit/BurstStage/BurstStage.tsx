import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface BurstStageProps {
  /** The container the pieces burst out of (a popcorn bucket, a gift box). */
  children: ReactNode
  /** Small pieces to throw (popcorn, confetti, sweets). Each is reused several times. */
  pieces: ReactNode[]
  /** How many pieces fly per burst. */
  count?: number
  /** Burst when the stage scrolls into view, when the container is clicked, or both. */
  trigger?: 'view' | 'click' | 'both'
  /** Accessible label for the click target, e.g. "Pop the popcorn". */
  buttonLabel?: string
  className?: string
}

/**
 * Pieces burst out of a product and rain down (the popcorn-bucket style). Each piece flies on
 * its own arc using the Web Animations API, then is removed. With reduced motion a few pieces
 * just sit around the product.
 */
export function BurstStage({
  children,
  pieces,
  count = 24,
  trigger = 'both',
  buttonLabel = 'Burst',
  className = '',
}: BurstStageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const templatesRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  const burst = useCallback(() => {
    const layer = layerRef.current
    const templates = templatesRef.current?.children
    if (!layer || !templates?.length || reducedMotion) return
    for (let i = 0; i < count; i++) {
      const node = templates[i % templates.length].cloneNode(true) as HTMLElement
      node.style.position = 'absolute'
      node.style.left = '50%'
      node.style.top = '35%'
      layer.appendChild(node)
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8
      const power = 180 + Math.random() * 220
      const dx = Math.cos(angle) * power
      const peak = Math.sin(angle) * power
      const spin = (Math.random() - 0.5) * 720
      node
        .animate(
          [
            { transform: 'translate(-50%, 0) scale(.4) rotate(0deg)', opacity: 1 },
            { transform: `translate(calc(-50% + ${dx * 0.6}px), ${peak}px) scale(1) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.4 },
            { transform: `translate(calc(-50% + ${dx}px), ${320 + Math.random() * 120}px) scale(1) rotate(${spin}deg)`, opacity: 0 },
          ],
          { duration: 1400 + Math.random() * 600, delay: Math.random() * 250, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' },
        )
        .finished.then(() => node.remove(), () => node.remove())
    }
  }, [count, reducedMotion])

  useEffect(() => {
    const el = ref.current
    if (!el || trigger === 'click') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          burst()
          observer.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [burst, trigger])

  return (
    <div ref={ref} className={`relative isolate ${className}`}>
      <div ref={templatesRef} hidden>
        {pieces.map((p, i) => (
          <div key={i} className="w-10" aria-hidden>
            {p}
          </div>
        ))}
      </div>
      {reducedMotion && (
        <div aria-hidden className="absolute inset-0">
          {pieces.slice(0, 6).map((p, i) => (
            <div key={i} className="absolute w-10" style={{ left: `${15 + ((i * 37) % 70)}%`, top: `${10 + ((i * 23) % 40)}%`, rotate: `${i * 40}deg` }}>
              {p}
            </div>
          ))}
        </div>
      )}
      <div ref={layerRef} aria-hidden className="pointer-events-none absolute inset-0 z-10" />
      {trigger === 'view' ? (
        children
      ) : (
        <button type="button" onClick={burst} aria-label={buttonLabel} className="relative block w-full cursor-pointer motion-safe:active:scale-95 motion-safe:transition-transform">
          {children}
        </button>
      )}
    </div>
  )
}
