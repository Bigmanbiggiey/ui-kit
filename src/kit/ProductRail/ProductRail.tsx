import { useState } from 'react'

export interface RailItem {
  id: string
  name: string
  /** Transparent PNG/WebP/SVG of the product, cut out. */
  image: string
  price?: string
}

export interface ProductRailProps {
  items: RailItem[]
  /** Called when a product is picked, e.g. to open its details or add it to the cart. */
  onSelect?: (item: RailItem) => void
  /** Initially selected item. */
  defaultSelectedId?: string
  /** Accessible name for the group, e.g. "Spring collection". */
  label: string
  railColor?: string
  className?: string
}

/**
 * Products hanging on a rail like a real shop. Hovering lifts and swings a piece; picking one
 * lifts it out and shows its name and price. The items are real buttons, so keyboard and
 * screen-reader users can browse too. Scrolls sideways on small screens.
 */
export function ProductRail({
  items,
  onSelect,
  defaultSelectedId,
  label,
  railColor = '#a3a3a3',
  className = '',
}: ProductRailProps) {
  const [selectedId, setSelectedId] = useState(defaultSelectedId)
  const selected = items.find((i) => i.id === selectedId)

  return (
    <div className={className}>
      <div className="relative overflow-x-auto pb-4">
        <div aria-hidden className="absolute top-3 right-0 left-0 h-1.5 min-w-max rounded-full" style={{ background: railColor }} />
        <ul role="list" aria-label={label} className="group/rail relative flex min-w-max gap-2 px-6 pt-1 md:justify-center">
          {items.map((item) => {
            const isSelected = item.id === selectedId
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${item.name}${item.price ? `, ${item.price}` : ''}`}
                  onClick={() => {
                    setSelectedId(item.id)
                    onSelect?.(item)
                  }}
                  className={`flex w-28 origin-top flex-col items-center outline-none md:w-36 motion-safe:transition motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.34,1.56,.64,1)] motion-safe:hover:-rotate-3 motion-safe:focus-visible:-rotate-3 group-hover/rail:opacity-70 hover:opacity-100! focus-visible:opacity-100! ${
                    isSelected ? 'opacity-100 motion-safe:translate-y-4' : ''
                  }`}
                >
                  <svg aria-hidden viewBox="0 0 40 30" className="h-7 w-9" fill="none" stroke={railColor} strokeWidth="2.5">
                    <path d="M20 28V16c0-3 6-3 6-8a6 6 0 0 0-12 0" />
                  </svg>
                  <img
                    src={item.image}
                    alt=""
                    draggable={false}
                    className="-mt-1 aspect-[3/4] w-full object-contain drop-shadow-xl"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <p aria-live="polite" className="mt-2 min-h-7 text-center text-lg">
        {selected && (
          <>
            <span className="font-semibold">{selected.name}</span>
            {selected.price && <span className="ml-3 text-current/60">{selected.price}</span>}
          </>
        )}
      </p>
    </div>
  )
}
