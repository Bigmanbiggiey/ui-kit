import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface HorizontalPanel {
  id: string
  content: ReactNode
}

export interface HorizontalGalleryProps {
  panels: HorizontalPanel[]
  /** Accessible name of the gallery. */
  label: string
  className?: string
}

/**
 * Scrolling down moves a row of panels sideways while the section is pinned — the classic
 * horizontal case-study scroller (Codrops "Horizontal Parallax Gallery"). The page's vertical
 * scroll is still native: the section is simply as tall as the row is wide. With reduced motion
 * it becomes a normal swipeable row.
 */
export function HorizontalGallery({ panels, label, className = '' }: HorizontalGalleryProps) {
  const reducedMotion = usePrefersReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const [distance, setDistance] = useState(0)

  useEffect(() => {
    const track = trackRef.current
    if (!track || reducedMotion) return
    const ro = new ResizeObserver(() => setDistance(Math.max(0, track.scrollWidth - window.innerWidth)))
    ro.observe(track)
    return () => ro.disconnect()
  }, [reducedMotion, panels.length])

  useScrollProgress(sectionRef, (p) => sectionRef.current?.style.setProperty('--h', String(p)), { enabled: !reducedMotion })

  if (reducedMotion) {
    return (
      <ul aria-label={label} className={`flex snap-x gap-6 overflow-x-auto p-6 ${className}`}>
        {panels.map((p) => (
          <li key={p.id} className="w-[80vw] max-w-xl shrink-0 snap-start">
            {p.content}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section
      ref={sectionRef}
      aria-label={label}
      className={`relative ${className}`}
      style={{ height: `calc(100svh + ${distance}px)`, '--h': 0 } as CSSProperties}
    >
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <ul ref={trackRef} className="flex w-max gap-6 px-[8vw] will-change-transform" style={{ translate: `calc(var(--h) * ${-distance}px) 0` }}>
          {panels.map((p) => (
            <li key={p.id} className="w-[80vw] max-w-xl shrink-0">
              {p.content}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
