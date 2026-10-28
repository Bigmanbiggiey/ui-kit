import { useEffect, useRef, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface OrbitPhoto {
  src: string
  /** Leave empty for decorative photos. */
  alt?: string
}

export interface OrbitHeroProps {
  /** Headline and CTA in the middle. */
  children: ReactNode
  photos: OrbitPhoto[]
  /** Photo size, any CSS length. */
  photoSize?: string
  className?: string
}

/**
 * The "orbit" hero: the headline sits in the middle and photos of your work float around it
 * on a loose ellipse, drifting gently and leaning away from the pointer. When the hero first
 * appears the photos fly out from behind the headline. The ring suits agencies, salons, clinics and
 * real estate, anyone whose work is best shown as many small pictures. Phones show the first six
 * photos; low-tier and reduced-motion devices get them still. Inspired by @ose.builds' "5 hero
 * styles" (Orbit).
 */
export function OrbitHero({ children, photos, photoSize = 'clamp(4.5rem, 11vw, 9rem)', className = '' }: OrbitHeroProps) {
  const ref = useRef<HTMLElement>(null)
  const tier = useDeviceTier()
  const animated = tier !== 'low'
  const inView = useInView(ref)
  const introDone = useRef(false)
  const n = photos.length

  // Fly out from the centre the first time the hero is seen.
  useEffect(() => {
    const el = ref.current
    if (!el || !animated || !inView || introDone.current) return
    introDone.current = true
    const box = el.getBoundingClientRect()
    el.querySelectorAll<HTMLElement>('[data-orbit]').forEach((p, i) => {
      const r = p.getBoundingClientRect()
      const dx = box.left + box.width / 2 - (r.left + r.width / 2)
      const dy = box.top + box.height / 2 - (r.top + r.height / 2)
      p.animate([{ translate: `${dx}px ${dy}px`, scale: 0.3, opacity: 0 }, { translate: '0 0', scale: 1, opacity: 1 }], {
        duration: 900,
        delay: i * 70,
        easing: 'cubic-bezier(.2,.8,.2,1)',
        fill: 'backwards',
      })
    })
  }, [animated, inView])

  // Pointer parallax: nearer photos (bigger depth) move more.
  useEffect(() => {
    const el = ref.current
    if (!el || !animated || !inView || !matchMedia('(pointer: fine)').matches) return
    let frame = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', String((e.clientX - r.left) / r.width - 0.5))
        el.style.setProperty('--my', String((e.clientY - r.top) / r.height - 0.5))
      })
    }
    el.addEventListener('pointermove', move)
    return () => {
      el.removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
    }
  }, [animated, inView])

  return (
    <section ref={ref} className={`relative isolate grid min-h-[90svh] place-items-center overflow-hidden ${className}`} style={{ ['--mx' as string]: 0, ['--my' as string]: 0 }}>
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden={photos.every((p) => !p.alt)}>
        {photos.map((p, i) => {
          const angle = (i / n) * Math.PI * 2 - Math.PI / 2 + (i % 2 ? 0.18 : -0.12)
          const rx = 41 + (i % 3) * 3
          const ry = 40 + ((i + 1) % 3) * 3
          const x = 50 + Math.cos(angle) * rx
          const y = 50 + Math.sin(angle) * ry
          const depth = 0.4 + ((i * 7) % 5) / 5
          return (
            <div
              key={p.src + i}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${i >= 6 ? 'max-md:hidden' : ''}`}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: photoSize,
                transform: `translate(calc(-50% + var(--mx) * ${-40 * depth}px), calc(-50% + var(--my) * ${-40 * depth}px))`,
                transition: 'transform .6s cubic-bezier(.2,.8,.2,1)',
              }}
            >
              <img
                data-orbit
                src={p.src}
                alt={p.alt ?? ''}
                className="block aspect-[4/5] w-full rounded-2xl object-cover shadow-2xl"
                style={{
                  rotate: `${(i % 2 ? 1 : -1) * (3 + (i % 3) * 2)}deg`,
                  animation: animated ? `oh-float ${5 + (i % 4)}s ${-i * 0.7}s ease-in-out infinite alternate` : undefined,
                }}
              />
            </div>
          )
        })}
      </div>
      <div className="relative px-4 text-center">{children}</div>
      <style>{'@keyframes oh-float{to{translate:0 -14px}}'}</style>
    </section>
  )
}
