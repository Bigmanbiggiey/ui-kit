import { useRef, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface TubeImage {
  src: string
  /** Leave empty for decorative images. */
  alt?: string
}

export interface ImageTubeProps {
  images: TubeImage[]
  /** Images around each ring of the tube. */
  perRing?: number
  /** Text in the middle of the tunnel. */
  children?: ReactNode
  /** Scroll length; longer = slower flight. */
  height?: string
  className?: string
}

/**
 * Fly through a tunnel lined with your images as you scroll. The pictures sit on the inside
 * walls of a tube, and scrolling pulls you forward while the tube slowly turns. The Codrops
 * version uses WebGL; this one is plain CSS 3D, so it costs about what a gallery costs. Native
 * scroll and a sticky stage; low-tier and reduced-motion devices get a simple image grid.
 * Inspired by Codrops' scroll-driven 3D image tube (2026).
 */
export function ImageTube({ images, perRing = 8, children, height = '320svh', className = '' }: ImageTubeProps) {
  const ref = useRef<HTMLElement>(null)
  const tier = useDeviceTier()
  const animated = tier !== 'low'
  const rings = Math.ceil(images.length / perRing)
  const gap = 34 // vmin between rings
  // Panel width = the chord of one slice of the ring, so panels meet edge to edge.
  const chord = 2 * Math.sin(Math.PI / perRing) * 0.94

  useScrollProgress(ref, (p) => ref.current?.style.setProperty('--tube', String(p)), { enabled: animated })

  if (!animated) {
    return (
      <div className={`grid grid-cols-2 gap-3 p-4 md:grid-cols-4 ${className}`}>
        {children && <div className="col-span-full py-8 text-center">{children}</div>}
        {images.map((img, i) => (
          <img key={img.src + i} src={img.src} alt={img.alt ?? ''} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
        ))}
      </div>
    )
  }

  return (
    <section ref={ref} className={`relative ${className}`} style={{ height, ['--tube' as string]: 0, ['--r' as string]: '40vmin' }}>
      <div className="sticky top-0 h-svh overflow-hidden [perspective:70vmin]">
        <div
          className="absolute top-1/2 left-1/2 [transform-style:preserve-3d]"
          style={{ transform: `translateZ(calc(var(--tube) * ${(rings - 1) * gap + 20}vmin)) rotateZ(calc(var(--tube) * 120deg))` }}
        >
          {images.map((img, i) => {
            const ring = Math.floor(i / perRing)
            const angle = (i % perRing) * (360 / perRing) + ring * (180 / perRing)
            return (
              <img
                key={img.src + i}
                src={img.src}
                alt={img.alt ?? ''}
                loading="lazy"
                className="absolute max-w-none object-cover"
                style={{
                  width: `calc(var(--r) * ${chord})`,
                  height: `${gap * 0.92}vmin`,
                  left: `calc(var(--r) * ${-chord / 2})`,
                  top: `${-gap * 0.46}vmin`,
                  // Out to the wall, then tip over so the picture faces the middle of the tube.
                  transform: `translateZ(${-ring * gap}vmin) rotateZ(${angle}deg) translateY(calc(var(--r) * -1)) rotateX(-90deg)`,
                  backfaceVisibility: 'hidden',
                }}
              />
            )
          })}
        </div>
        {/* Fade the far end into darkness so the tunnel has depth. */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#000_0%,transparent_28%)]" aria-hidden />
        {children && <div className="absolute inset-0 grid place-items-center p-6 text-center">{children}</div>}
      </div>
    </section>
  )
}
