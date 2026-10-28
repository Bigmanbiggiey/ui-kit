import { useEffect, useRef, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'

export interface ImageTrailProps {
  /** Image URLs dropped in turn along the pointer path. */
  images: string[]
  /** Pixels the pointer must travel before the next image drops. */
  spacing?: number
  /** CSS width of each image. */
  size?: string
  className?: string
  /** The content the trail plays over (usually a big headline). */
  children: ReactNode
}

/**
 * Photos spill out along the pointer path and fade away — a portfolio / food / fashion hero
 * effect. Images are recycled from a small pool, so it's cheap. Off on touch screens, on
 * low-tier devices and with reduced motion. Inspired by Fancy Components "Image Trail".
 */
export function ImageTrail({ images, spacing = 90, size = '9rem', className = '', children }: ImageTrailProps) {
  const ref = useRef<HTMLDivElement>(null)
  const poolRef = useRef<HTMLDivElement>(null)
  const tier = useDeviceTier()

  useEffect(() => {
    const area = ref.current
    const pool = poolRef.current
    if (!area || !pool || tier === 'low' || !matchMedia('(pointer: fine)').matches) return
    const nodes = [...pool.children] as HTMLImageElement[]
    let last = { x: -999, y: -999 }
    let next = 0
    let z = 1

    const onMove = (e: PointerEvent) => {
      const r = area.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      if (Math.hypot(x - last.x, y - last.y) < spacing) return
      last = { x, y }
      const img = nodes[next]
      next = (next + 1) % nodes.length
      img.style.left = `${x}px`
      img.style.top = `${y}px`
      img.style.zIndex = String(z++)
      img.getAnimations().forEach((a) => a.cancel())
      img.animate(
        [
          { opacity: 1, transform: 'translate(-50%, -50%) scale(.6) rotate(-6deg)' },
          { opacity: 1, transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', offset: 0.2 },
          { opacity: 0, transform: 'translate(-50%, -30%) scale(.9) rotate(4deg)' },
        ],
        { duration: 1200, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' },
      )
    }
    area.addEventListener('pointermove', onMove)
    return () => area.removeEventListener('pointermove', onMove)
  }, [tier, spacing, images.length])

  return (
    <div ref={ref} className={`relative isolate overflow-hidden ${className}`}>
      <div ref={poolRef} aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {/* Pool of 2× the images so a fast swipe never has to reuse a visible one. */}
        {[...images, ...images].map((src, i) => (
          <img key={i} src={src} alt="" className="absolute rounded-xl object-cover opacity-0 shadow-2xl" style={{ width: size, aspectRatio: '4 / 5' }} />
        ))}
      </div>
      {children}
    </div>
  )
}
