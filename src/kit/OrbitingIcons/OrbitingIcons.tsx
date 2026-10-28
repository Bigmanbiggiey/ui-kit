import { useEffect, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface Orbit {
  /** Radius in px. */
  radius: number
  icons: { id: string; node: ReactNode; label: string }[]
  /** Seconds per revolution; negative spins the other way. */
  duration?: number
}

export interface OrbitingIconsProps {
  /** The logo in the middle. */
  center: ReactNode
  orbits: Orbit[]
  /** Describes the picture, e.g. "Works with M-Pesa, WhatsApp, Google Sheets…". */
  label: string
  className?: string
}

/**
 * Integration logos circling a central product on one or more rings. Icons stay upright while
 * they orbit, spinning stops off screen and with reduced motion. Inspired by Magic UI
 * "Orbiting Circles".
 */
export function OrbitingIcons({ center, orbits, label, className = '' }: OrbitingIconsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const inView = useInView(ref)
  const size = Math.max(...orbits.map((o) => o.radius)) * 2 + 80

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion || !inView) return
    const anims = [...el.querySelectorAll<HTMLElement>('[data-ring]')].flatMap((ring) => {
      const secs = Number(ring.dataset.ring)
      const dir = secs < 0 ? -1 : 1
      const opts = { duration: Math.abs(secs) * 1000, iterations: Infinity }
      return [
        ring.animate([{ rotate: '0deg' }, { rotate: `${360 * dir}deg` }], opts),
        // Counter-rotate each icon so logos stay upright.
        ...[...ring.querySelectorAll<HTMLElement>('[data-icon]')].map((icon) => icon.animate([{ rotate: '0deg' }, { rotate: `${-360 * dir}deg` }], opts)),
      ]
    })
    return () => anims.forEach((a) => a.cancel())
  }, [reducedMotion, inView, orbits.length])

  return (
    <div ref={ref} role="img" aria-label={label} className={`relative mx-auto ${className}`} style={{ width: size, height: size, maxWidth: '100%', aspectRatio: '1' }}>
      {orbits.map((orbit, o) => (
        <div key={o} aria-hidden data-ring={orbit.duration ?? 20 + o * 10} className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-current/10" style={{ width: orbit.radius * 2, height: orbit.radius * 2 }} />
          {orbit.icons.map((icon, i) => {
            const angle = (i / orbit.icons.length) * Math.PI * 2
            return (
              <div
                key={icon.id}
                data-icon
                title={icon.label}
                className="absolute grid size-12 -translate-1/2 place-items-center rounded-full border border-white/10 bg-neutral-900 p-2.5 shadow-lg"
                style={{ left: `calc(50% + ${Math.cos(angle) * orbit.radius}px)`, top: `calc(50% + ${Math.sin(angle) * orbit.radius}px)` }}
              >
                {icon.node}
              </div>
            )
          })}
        </div>
      ))}
      <div aria-hidden className="absolute top-1/2 left-1/2 grid size-20 -translate-1/2 place-items-center rounded-full bg-white text-black shadow-2xl">
        {center}
      </div>
    </div>
  )
}
