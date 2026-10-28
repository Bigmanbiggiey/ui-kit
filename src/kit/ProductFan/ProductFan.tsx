import { useState } from 'react'

export interface FanItem {
  id: string
  name: string
  /** Cut-out pack shot (pouch, box, bottle). */
  image: string
  price?: string
  description?: string
}

export interface ProductFanProps {
  items: FanItem[]
  /** Accessible name, e.g. "Superfood powders". */
  label: string
  onSelect?: (item: FanItem) => void
  className?: string
}

/**
 * A product line-up fanned out like a hand of cards (the moringa / superfood-powder packs).
 * The picked pack straightens and steps forward, with its details underneath. Packs are
 * buttons, so the whole range can be browsed by keyboard.
 */
export function ProductFan({ items, label, onSelect, className = '' }: ProductFanProps) {
  const [activeId, setActiveId] = useState(items[Math.floor(items.length / 2)]?.id)
  const active = items.find((i) => i.id === activeId)
  const mid = (items.length - 1) / 2

  return (
    <div className={className}>
      <ul aria-label={label} className="relative mx-auto flex h-80 max-w-3xl items-end justify-center">
        {items.map((item, i) => {
          const offset = i - mid
          const isActive = item.id === activeId
          return (
            <li
              key={item.id}
              className="-mx-6 w-40 origin-bottom motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.34,1.4,.64,1)] md:-mx-4 md:w-48"
              style={{
                transform: isActive ? 'translateY(-24px) rotate(0deg) scale(1.08)' : `rotate(${offset * 9}deg) translateY(${Math.abs(offset) * 10}px)`,
                zIndex: isActive ? 50 : 20 - Math.abs(Math.round(offset)),
              }}
            >
              <button
                type="button"
                aria-pressed={isActive}
                aria-label={`${item.name}${item.price ? `, ${item.price}` : ''}`}
                onClick={() => {
                  setActiveId(item.id)
                  onSelect?.(item)
                }}
                className="block w-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-current"
              >
                <img src={item.image} alt="" draggable={false} className="w-full drop-shadow-2xl" />
              </button>
            </li>
          )
        })}
      </ul>
      <div aria-live="polite" className="mt-6 min-h-20 text-center">
        {active && (
          <>
            <p className="text-2xl font-semibold">{active.name}</p>
            {active.description && <p className="mt-1 text-current/70">{active.description}</p>}
            {active.price && <p className="mt-2 font-semibold">{active.price}</p>}
          </>
        )}
      </div>
    </div>
  )
}
