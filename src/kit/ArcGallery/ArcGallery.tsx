import { useRef, useState } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'

export interface ArcItem {
  id: string
  title: string
  image: string
  /** Case study link. */
  href?: string
  tag?: string
}

export interface ArcGalleryProps {
  items: ArcItem[]
  label: string
  className?: string
}

/**
 * Portfolio cards standing on a curved arc that you spin by dragging, with arrow buttons or
 * by tabbing (the "WORK" page). CSS 3D on a cylinder; focusing a card turns it to the front.
 * Low-tier devices get a simple sideways-scrolling row.
 */
export function ArcGallery({ items, label, className = '' }: ArcGalleryProps) {
  const tier = useDeviceTier()
  const [index, setIndex] = useState(0)
  const [drag, setDrag] = useState(0)
  const start = useRef<number | null>(null)
  const step = 360 / Math.max(items.length, 8)
  const radius = Math.round(150 / Math.tan((step / 2) * (Math.PI / 180)))
  const clamp = (i: number) => (i + items.length) % items.length

  const card = (item: ArcItem) => (
    <>
      <img src={item.image} alt="" draggable={false} className="aspect-[4/5] w-full rounded-xl object-cover" />
      <span className="mt-2 block text-sm font-semibold">{item.title}</span>
      {item.tag && <span className="block text-xs text-current/60">{item.tag}</span>}
    </>
  )

  if (tier === 'low') {
    return (
      <ul aria-label={label} className={`flex snap-x gap-4 overflow-x-auto px-4 pb-4 ${className}`}>
        {items.map((item) => (
          <li key={item.id} className="w-56 shrink-0 snap-start">
            <a href={item.href ?? '#'} className="block">
              {card(item)}
            </a>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className={className}>
      <div
        className="relative h-[26rem] touch-pan-y select-none overflow-hidden [perspective:1600px]"
        onPointerDown={(e) => {
          start.current = e.clientX
        }}
        onPointerMove={(e) => start.current !== null && setDrag(e.clientX - start.current)}
        onPointerUp={() => {
          if (start.current === null) return
          setIndex((i) => clamp(i - Math.round(drag / 120)))
          setDrag(0)
          start.current = null
        }}
        onPointerLeave={() => {
          if (start.current === null) return
          setDrag(0)
          start.current = null
        }}
      >
        <ul
          aria-label={label}
          className="absolute top-1/2 left-1/2 [transform-style:preserve-3d] motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out"
          style={{ transform: `translateZ(${-radius}px) rotateY(${-index * step + drag * 0.15}deg)`, transitionDuration: drag ? '0ms' : undefined }}
        >
          {items.map((item, i) => (
            <li
              key={item.id}
              className="absolute w-60 -translate-1/2 [backface-visibility:hidden]"
              style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
            >
              <a
                href={item.href ?? '#'}
                onFocus={() => setIndex(i)}
                onClick={(e) => Math.abs(drag) > 5 && e.preventDefault()}
                className={`block rounded-2xl bg-white/5 p-3 outline-none ring-white/60 transition focus-visible:ring-2 ${i === index ? '' : 'opacity-60'}`}
              >
                {card(item)}
              </a>
            </li>
          ))}
        </ul>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />
      </div>
      <div className="mt-2 flex justify-center gap-3">
        <button type="button" onClick={() => setIndex((i) => clamp(i - 1))} aria-label="Previous project" className="grid size-10 place-items-center rounded-full border border-current/20">←</button>
        <button type="button" onClick={() => setIndex((i) => clamp(i + 1))} aria-label="Next project" className="grid size-10 place-items-center rounded-full border border-current/20">→</button>
      </div>
    </div>
  )
}
