import { useEffect, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface WallItem {
  id: string
  title: string
  image: string
  href?: string
}

export interface ProjectWallProps {
  items: WallItem[]
  columns?: number
  /** Pixels per second the columns drift. */
  speed?: number
  label: string
  className?: string
  /** Headline/CTA over the wall. */
  children?: ReactNode
}

/**
 * A tilted wall of project thumbnails whose columns drift up and down in opposite directions
 * (the "Want a prompt to build this?" showcase). Hovering a column pauses it. Drifting stops
 * off screen and with reduced motion. Cards stay real links.
 */
export function ProjectWall({ items, columns = 4, speed = 25, label, className = '', children }: ProjectWallProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const inView = useInView(ref)

  // Deal items round-robin into columns.
  const cols = Array.from({ length: columns }, (_, c) => items.filter((_, i) => i % columns === c))

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion || !inView) return
    const cleanups = [...el.querySelectorAll<HTMLElement>('[data-track]')].map((track, c) => {
      const half = track.scrollHeight / 2
      const up = c % 2 === 0
      const a = track.animate(
        [{ transform: `translateY(${up ? 0 : -half}px)` }, { transform: `translateY(${up ? -half : 0}px)` }],
        { duration: (half / speed) * 1000, iterations: Infinity },
      )
      const pause = () => a.pause()
      const play = () => a.play()
      track.addEventListener('mouseenter', pause)
      track.addEventListener('mouseleave', play)
      track.addEventListener('focusin', pause)
      track.addEventListener('focusout', play)
      return () => {
        a.cancel()
        track.removeEventListener('mouseenter', pause)
        track.removeEventListener('mouseleave', play)
        track.removeEventListener('focusin', pause)
        track.removeEventListener('focusout', play)
      }
    })
    return () => cleanups.forEach((fn) => fn())
  }, [reducedMotion, inView, speed, columns, items.length])

  return (
    <div ref={ref} className={`relative h-[80svh] overflow-hidden ${className}`}>
      <div className="absolute inset-[-20%] flex gap-4 [transform:perspective(1400px)_rotateX(28deg)_rotateZ(-10deg)]" role="list" aria-label={label}>
        {cols.map((col, c) => (
          <div key={c} className="flex-1">
            {/* Each column is rendered twice so the loop is seamless; the copy is hidden from AT. */}
            <div data-track className="flex flex-col gap-4">
              {[0, 1].map((copy) =>
                col.map((item) => (
                  <a
                    key={`${copy}-${item.id}`}
                    role="listitem"
                    href={item.href ?? '#'}
                    aria-hidden={copy === 1}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="group block overflow-hidden rounded-xl bg-white/5 outline-none ring-white/70 focus-visible:ring-2"
                  >
                    <img src={item.image} alt="" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                    <span className="block px-3 py-2 text-sm font-medium">{item.title}</span>
                  </a>
                )),
              )}
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(0_0_0/.85))]" />
      {children && <div className="absolute inset-0 grid place-items-center p-6 text-center">{children}</div>}
    </div>
  )
}
