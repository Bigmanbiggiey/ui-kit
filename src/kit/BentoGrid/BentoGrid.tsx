import type { ReactNode } from 'react'
import { GlowCard } from '../GlowCard/GlowCard'

export interface BentoItem {
  id: string
  title: string
  description?: string
  /** Illustration, chart, screenshot or icon at the top of the tile. */
  visual?: ReactNode
  /** Grid span on wide screens. */
  span?: 'wide' | 'tall' | 'big' | 'normal'
  href?: string
}

export interface BentoGridProps {
  items: BentoItem[]
  color?: string
  className?: string
}

const SPAN: Record<NonNullable<BentoItem['span']>, string> = {
  normal: '',
  wide: 'md:col-span-2',
  tall: 'md:row-span-2',
  big: 'md:col-span-2 md:row-span-2',
}

/**
 * Feature "bento" grid of mixed-size tiles, each with a pointer spotlight. One column on
 * phones, three on desktop. Inspired by Magic UI "Bento Grid".
 */
export function BentoGrid({ items, color, className = '' }: BentoGridProps) {
  return (
    <ul className={`grid auto-rows-[minmax(12rem,auto)] gap-4 md:grid-cols-3 ${className}`}>
      {items.map((item) => {
        const body = (
          <GlowCard color={color} className="flex h-full flex-col">
            {item.visual && <div className="mb-4 min-h-0 flex-1">{item.visual}</div>}
            <h3 className="text-lg font-semibold">{item.title}</h3>
            {item.description && <p className="mt-1 text-sm text-current/70">{item.description}</p>}
            {item.href && <span className="mt-3 text-sm font-medium" style={{ color }}>Learn more →</span>}
          </GlowCard>
        )
        return (
          <li key={item.id} className={SPAN[item.span ?? 'normal']}>
            {item.href ? (
              <a href={item.href} className="block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-current">
                {body}
              </a>
            ) : (
              body
            )}
          </li>
        )
      })}
    </ul>
  )
}
