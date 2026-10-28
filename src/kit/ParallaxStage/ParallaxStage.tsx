import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface ParallaxLayer {
  /** An <img> or inline SVG: a coconut chunk, a popcorn kernel, a leaf. */
  content: ReactNode
  /** Position of the layer's centre, in % of the stage. */
  x: number
  y: number
  /**
   * How strongly it moves: 0 stays put, 1 moves fully with the pointer, negative values move
   * the opposite way (reads as "behind" the product).
   */
  depth: number
  /** CSS width, e.g. '6rem' or '12%'. */
  size?: string
  rotate?: number
  /** Blur in px — blurred layers read as nearer/further and add depth cheaply. */
  blur?: number
}

export interface ParallaxStageProps {
  layers: ParallaxLayer[]
  /** Maximum movement in px for a layer with depth 1. */
  intensity?: number
  className?: string
  /** The hero product, centred on the stage. */
  children: ReactNode
}

/**
 * A product surrounded by floating ingredients that shift with the pointer and as the page
 * scrolls (coconut chunks around a milk bottle, popcorn around a bucket). Movement is driven by
 * CSS variables with no re-renders; low-tier and reduced-motion devices get a still layout.
 */
export function ParallaxStage({ layers, intensity = 30, className = '', children }: ParallaxStageProps) {
  const tier = useDeviceTier()
  const ref = useRef<HTMLDivElement>(null)
  const animate = tier !== 'low'

  useScrollProgress(ref, (p) => ref.current?.style.setProperty('--sp', String(p - 0.5)), {
    mode: 'pass',
    enabled: animate,
  })

  // Ease the layers toward the pointer instead of snapping, and stop the loop once settled.
  useEffect(() => {
    const el = ref.current
    if (!el || !animate) return
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let frame = 0

    const tick = () => {
      current.x += (target.x - current.x) * 0.08
      current.y += (target.y - current.y) * 0.08
      el.style.setProperty('--px', current.x.toFixed(4))
      el.style.setProperty('--py', current.y.toFixed(4))
      frame = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.001 ? requestAnimationFrame(tick) : 0
    }
    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2
      start()
    }
    const onLeave = () => {
      target.x = target.y = 0
      start()
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [animate])

  return (
    <div
      ref={ref}
      className={`relative isolate overflow-hidden ${className}`}
      style={{ '--px': 0, '--py': 0, '--sp': 0 } as CSSProperties}
    >
      <div className="absolute inset-0 grid place-items-center">{children}</div>
      {layers.map((layer, i) => {
        const m = layer.depth * intensity
        return (
          <div
            key={i}
            aria-hidden
            className="pointer-events-none absolute will-change-transform"
            style={{
              left: `${layer.x}%`,
              top: `${layer.y}%`,
              width: layer.size ?? '5rem',
              zIndex: layer.depth > 0 ? 1 : -1,
              filter: layer.blur ? `blur(${layer.blur}px)` : undefined,
              transform: `translate(-50%, -50%) translate3d(calc(var(--px) * ${m}px), calc(var(--py) * ${m}px + var(--sp) * ${m * -4}px), 0) rotate(calc(${layer.rotate ?? 0}deg + var(--sp) * ${layer.depth * 40}deg))`,
            }}
          >
            {layer.content}
          </div>
        )
      })}
    </div>
  )
}
