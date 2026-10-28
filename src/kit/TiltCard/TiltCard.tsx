import { useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface TiltCardProps {
  children: ReactNode
  /** Maximum tilt in degrees. */
  max?: number
  /** Holographic glare that follows the pointer. */
  glare?: boolean
  className?: string
}

/**
 * A card (team member, product, membership pass) that tilts in 3D toward the pointer with a
 * moving glare — the "profile card / holo card" effect. Mouse and pen only; touch scrolling is
 * untouched and reduced motion keeps it flat. Inspired by React Bits "Profile Card" and Motion
 * Primitives "Tilt".
 */
export function TiltCard({ children, max = 12, glare = true, className = '' }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  const set = (rx: number, ry: number, gx: number, gy: number, o: number) => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', `${rx}deg`)
    el.style.setProperty('--ry', `${ry}deg`)
    el.style.setProperty('--gx', `${gx}%`)
    el.style.setProperty('--gy', `${gy}%`)
    el.style.setProperty('--go', String(o))
  }

  return (
    <div className={`[perspective:900px] ${className}`}>
      <div
        ref={ref}
        onPointerMove={(e) => {
          if (reducedMotion || e.pointerType === 'touch') return
          const r = e.currentTarget.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width
          const py = (e.clientY - r.top) / r.height
          set((0.5 - py) * max * 2, (px - 0.5) * max * 2, px * 100, py * 100, 1)
        }}
        onPointerLeave={() => set(0, 0, 50, 50, 0)}
        className="relative overflow-hidden rounded-3xl transition-transform duration-200 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transform-style:preserve-3d]"
      >
        {children}
        {glare && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 mix-blend-overlay transition-opacity duration-300"
            style={{
              opacity: 'var(--go, 0)',
              background:
                'radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgb(255 255 255 / .55), transparent 45%), linear-gradient(115deg, transparent 30%, rgb(56 189 248 / .25), rgb(232 121 249 / .25), transparent 70%)',
            }}
          />
        )}
      </div>
    </div>
  )
}
