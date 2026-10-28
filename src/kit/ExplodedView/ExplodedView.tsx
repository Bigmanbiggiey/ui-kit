import { useEffect, useRef, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface ExplodedLayer {
  id: string
  /** The layer art, drawn to fill a square plate (SVG or transparent PNG). */
  content: ReactNode
  label: string
  detail?: string
}

export interface ExplodedViewProps {
  /** Bottom layer first. */
  layers: ExplodedLayer[]
  /** Describes the product for screen readers. */
  label: string
  /** Scroll length of the section; longer = slower explode. */
  height?: string
  /** Gap between layers when fully exploded, px. */
  gap?: number
  /** Content beside the stage (headline, CTA). */
  children?: ReactNode
  className?: string
}

/**
 * A product that builds itself and then comes apart as you scroll: layers drop into place
 * one by one when the section appears, then separate in a tilted 3D stack with a label for
 * each part (keycaps → plate → PCB → case, or dial → movement → case back). CSS 3D on plain
 * images, so no WebGL is needed. Native scroll with a sticky stage. Low-tier and
 * reduced-motion devices get the exploded diagram, still. Inspired by @ose.builds' BILLET keyboard
 * and KALIBR watch sites.
 */
export function ExplodedView({ layers, label, height = '260svh', gap = 70, children, className = '' }: ExplodedViewProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tier = useDeviceTier()
  const animated = tier !== 'low'
  const inView = useInView(stageRef)
  const assembled = useRef(false)
  const n = layers.length

  useScrollProgress(
    sectionRef,
    (p) => {
      // Hold assembled for the first fifth of the scroll, then explode.
      const e = Math.min(1, Math.max(0, (p - 0.15) / 0.7))
      sectionRef.current?.style.setProperty('--explode', String(e))
    },
    { enabled: animated },
  )

  // The build-itself intro: each layer drops onto the one below.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !animated || !inView || assembled.current) return
    assembled.current = true
    const plates = [...stage.querySelectorAll<HTMLElement>('[data-plate]')]
    plates.forEach((el, i) =>
      el.animate([{ transform: 'translateZ(420px)', opacity: 0 }, { transform: 'translateZ(0)', opacity: 1 }], {
        duration: 650,
        delay: 150 + i * 220,
        easing: 'cubic-bezier(.2,.9,.25,1.15)',
        fill: 'backwards',
      }),
    )
  }, [animated, inView])

  return (
    <section
      ref={sectionRef}
      aria-label={label}
      className={`relative ${className}`}
      style={{ height: animated ? height : undefined, ['--explode' as string]: animated ? 0 : 1 }}
    >
      <div className={`${animated ? 'sticky top-0 h-svh' : 'py-16'} grid items-center gap-8 overflow-hidden px-4 md:grid-cols-[1fr_1.3fr] md:px-12`}>
        <div className="relative z-10">
          {children}
          <ol className="mt-8 space-y-3">
            {[...layers].reverse().map((layer, ri) => {
              const i = n - 1 - ri
              return (
                <li
                  key={layer.id}
                  className="border-l-2 border-current/30 pl-3"
                  // Labels appear top layer first as the stack opens.
                  style={{ opacity: animated ? `clamp(0.15, (var(--explode) - ${(ri / n) * 0.6}) * 4, 1)` : 1 }}
                >
                  <span className="font-mono text-xs opacity-60">{String(i + 1).padStart(2, '0')}</span>{' '}
                  <span className="font-semibold">{layer.label}</span>
                  {layer.detail && <span className="block text-sm opacity-70">{layer.detail}</span>}
                </li>
              )
            })}
          </ol>
        </div>

        <div ref={stageRef} className="relative mx-auto aspect-square w-full max-w-[34rem] [perspective:1800px]" aria-hidden>
          <div
            className="absolute inset-[18%] [transform:rotateX(58deg)_rotateZ(-38deg)] [transform-style:preserve-3d]"
            // The stack grows upward as it opens; slide it down by half its added height to stay centred.
            style={{ translate: `0 calc(var(--explode) * ${((n - 1) * gap * 0.53) / 2}px)` }}
          >
            {layers.map((layer, i) => (
              <div
                key={layer.id}
                className="absolute inset-0 [transform-style:preserve-3d]"
                style={{ transform: `translateZ(calc(${i * 6}px + var(--explode) * ${i * gap}px))` }}
              >
                <div data-plate className="h-full w-full drop-shadow-[0_18px_18px_rgba(0,0,0,.35)]">
                  {layer.content}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
