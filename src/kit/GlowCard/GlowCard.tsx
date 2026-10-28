import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { registerProperty } from '../lib/registerProperty'

export interface GlowCardProps {
  children: ReactNode
  /** Glow colour. */
  color?: string
  /** A light that travels round the border continuously ("border beam"). */
  beam?: boolean
  /** Spotlight that follows the pointer across the card surface. */
  spotlight?: boolean
  className?: string
}

/**
 * Card with a soft spotlight that follows the pointer and an optional light beam running round
 * its border. The content is always fully visible — the glow is decoration only — and the beam
 * stops with reduced motion. Inspired by Magic UI "Magic Card" / "Border Beam" and Motion
 * Primitives "Spotlight".
 */
export function GlowCard({ children, color = '#34d399', beam = false, spotlight = true, className = '' }: GlowCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    registerProperty('--glow-size', '<length>', '0px')
    registerProperty('--beam-angle', '<angle>', '0deg')
  }, [])

  useEffect(() => {
    const el = beamRef.current
    if (!beam || !el || reducedMotion) return
    const anim = el.animate([{ '--beam-angle': '0deg' }, { '--beam-angle': '360deg' }] as Keyframe[], { duration: 4000, iterations: Infinity })
    return () => anim.cancel()
  }, [beam, reducedMotion])

  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
      className={`group/glow relative isolate overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 [--glow-size:0px] hover:[--glow-size:280px] motion-safe:transition-[--glow-size] motion-safe:duration-300 ${className}`}
      style={{ '--glow': color } as CSSProperties}
    >
      {spotlight && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ background: 'radial-gradient(var(--glow-size) circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--glow) 22%, transparent), transparent 70%)' }}
        />
      )}
      {beam && (
        <div
          ref={beamRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] p-px"
          style={{
            background: 'conic-gradient(from var(--beam-angle), transparent 0 75%, var(--glow) 88%, transparent 100%)',
            mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
            WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            WebkitMaskComposite: 'xor',
          }}
        />
      )}
      {children}
    </div>
  )
}
