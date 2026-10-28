import { useRef, type CSSProperties, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface StackCard {
  id: string
  content: ReactNode
  /** Card background colour. */
  color?: string
}

export interface StackingCardsProps {
  cards: StackCard[]
  /** Top offset (px) where cards stick; each later card sticks slightly lower. */
  top?: number
  className?: string
}

/**
 * Cards that pile up on top of each other as you scroll (services, case studies, pricing).
 * Pure `position: sticky` — scrolling stays native — plus a gentle scale-down of the cards
 * underneath. Inspired by Fancy Components "Stacking Cards" and Codrops "Sticky Grid Scroll".
 */
export function StackingCards({ cards, top = 80, className = '' }: StackingCardsProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLOListElement>(null)
  const n = cards.length

  useScrollProgress(ref, (p) => ref.current?.style.setProperty('--stack', String(p)), { mode: 'sticky', enabled: !reducedMotion })

  return (
    <ol ref={ref} className={`relative ${className}`} style={{ '--stack': 0 } as CSSProperties}>
      {cards.map((card, i) => (
        <li key={card.id} className="sticky pb-8" style={{ top: top + i * 18 }}>
          <div
            className="min-h-[60svh] origin-top rounded-3xl p-8 shadow-2xl md:p-12"
            style={{
              background: card.color ?? '#171717',
              // Cards already passed shrink a little so the pile reads as depth.
              scale: reducedMotion ? undefined : `clamp(${1 - (n - 1 - i) * 0.04}, calc(1 - (var(--stack) * ${n} - ${i}) * 0.04), 1)`,
            }}
          >
            {card.content}
          </div>
        </li>
      ))}
    </ol>
  )
}
