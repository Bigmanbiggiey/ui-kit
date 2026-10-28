import { useId, useState, type CSSProperties, type ReactNode } from 'react'

export interface HotspotItem {
  name: string
  price?: string
  note?: string
}

export interface Hotspot {
  id: string
  /** Short name of the area, e.g. "Lips". */
  label: string
  /** Position on the image in %. */
  x: number
  y: number
  items: HotspotItem[]
}

export interface HotspotPickerProps {
  image: { src: string; alt: string }
  spots: Hotspot[]
  /** Heading over the list, e.g. "Treatments". */
  title?: string
  /** Link for "Book" on each item. */
  bookHref?: (spot: Hotspot, item: HotspotItem) => string
  bookLabel?: string
  /** Shown before anything is picked. */
  emptyState?: ReactNode
  accent?: string
  className?: string
}

/**
 * The picture is the menu: tap a spot on a face, a car, a room or a body and see the services
 * for exactly that area, with prices and a book button. Visitors point at what they want
 * instead of decoding a long treatment list. Hotspots are real buttons (keyboard and screen
 * reader friendly) and the list is announced when it changes. Inspired by @ose.builds' med-spa
 * site whose marble face doubles as the booking menu.
 */
export function HotspotPicker({ image, spots, title = 'Options', bookHref, bookLabel = 'Book', emptyState, accent = '#f5d0a9', className = '' }: HotspotPickerProps) {
  const panelId = useId()
  const [activeId, setActiveId] = useState<string>()
  const active = spots.find((s) => s.id === activeId)

  return (
    <div className={`grid items-center gap-6 md:grid-cols-[1.1fr_1fr] ${className}`} style={{ '--hs-accent': accent } as CSSProperties}>
      <div className="relative overflow-hidden rounded-3xl">
        <img src={image.src} alt={image.alt} className="block w-full" />
        {spots.map((s) => {
          const on = s.id === activeId
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              aria-controls={panelId}
              onClick={() => setActiveId(on ? undefined : s.id)}
              className="group absolute -translate-x-1/2 -translate-y-1/2 p-2 focus-visible:outline-none"
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
            >
              <span className="sr-only">{s.label}</span>
              <span aria-hidden className="relative grid size-6 place-items-center">
                <span className={`absolute inset-0 rounded-full bg-[var(--hs-accent)] opacity-50 motion-safe:animate-ping ${on ? 'hidden' : ''}`} />
                <span
                  className={`relative size-3.5 rounded-full border-2 border-white bg-[var(--hs-accent)] shadow transition-transform group-hover:scale-125 group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 ${
                    on ? 'scale-150' : ''
                  }`}
                />
              </span>
              <span
                aria-hidden
                // Spots near the right edge put their label on the left so it isn't clipped.
                className={`absolute top-1/2 ${s.x > 70 ? 'right-full mr-1' : 'left-full ml-1'} -translate-y-1/2 rounded-full bg-black/70 px-2.5 py-1 text-xs whitespace-nowrap text-white backdrop-blur transition-opacity ${
                  on ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                }`}
              >
                {s.label}
              </span>
            </button>
          )
        })}
      </div>

      <div id={panelId} aria-live="polite" className="min-h-64">
        {active ? (
          <div key={active.id} className="motion-safe:animate-[hs-in_.35s_ease-out]">
            <p className="text-sm tracking-widest text-[var(--hs-accent)] uppercase">{title}</p>
            <h3 className="mt-1 text-3xl font-semibold">{active.label}</h3>
            <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {active.items.map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    {item.note && <p className="text-sm text-white/60">{item.note}</p>}
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {item.price && <span className="text-sm tabular-nums text-white/80">{item.price}</span>}
                    {bookHref && (
                      <a href={bookHref(active, item)} aria-label={`${bookLabel} ${item.name}`} className="rounded-full bg-[var(--hs-accent)] px-3 py-1.5 text-sm font-semibold text-black">
                        {bookLabel}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-white/60">
            {emptyState ?? <p>Tap a spot on the picture to see what we offer for that area.</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {spots.map((s) => (
                <button key={s.id} type="button" onClick={() => setActiveId(s.id)} className="rounded-full border border-white/15 px-3 py-1.5 text-sm hover:border-white/40">
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <style>{'@keyframes hs-in{from{opacity:0;translate:0 8px}}'}</style>
    </div>
  )
}
