import { useRef, type CSSProperties, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface AisleItem {
  id: string
  /** Product image, ideally a cut-out PNG/WebP/SVG. */
  image: string
  name: string
  price?: string
}

export interface VirtualAisleProps {
  items: AisleItem[]
  /** Accessible name for the product list, e.g. "Snacks aisle". */
  label: string
  /** Screen-heights of scrolling it takes to walk the aisle. */
  scrollLength?: number
  wallColor?: string
  floorColor?: string
  className?: string
  /** Overlay (aisle sign, headline). The section exposes `--progress` (0..1). */
  children?: ReactNode
}

const SPACING = 360 // px between products along the aisle
const HALF_WIDTH = 420 // px from the centre line to each shelf

/**
 * Walk down a shop aisle by scrolling — the "virtual supermarket / gallery" effect.
 * Built with CSS 3D transforms rather than WebGL, so it is cheap on mid-range devices.
 * Products alternate between the left and right shelves. Low-tier devices get a plain grid.
 */
export function VirtualAisle({
  items,
  label,
  scrollLength = 4,
  wallColor = '#e8eef7',
  floorColor = '#cfd8e3',
  className = '',
  children,
}: VirtualAisleProps) {
  const tier = useDeviceTier()
  const sectionRef = useRef<HTMLElement>(null)
  const depth = Math.ceil(items.length / 2) * SPACING + 600

  useScrollProgress(sectionRef, (p) => sectionRef.current?.style.setProperty('--progress', String(p)), {
    enabled: tier !== 'low',
  })

  if (tier === 'low') {
    return (
      <section aria-label={label} className={`px-4 py-12 ${className}`}>
        {children}
        <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl bg-white/5 p-4 text-center">
              <img src={item.image} alt="" className="mx-auto h-32 object-contain" />
              <p className="mt-2 font-semibold">{item.name}</p>
              {item.price && <p className="text-sm opacity-70">{item.price}</p>}
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section
      ref={sectionRef}
      aria-label={label}
      className={`relative ${className}`}
      style={{ height: `${scrollLength * 100}svh`, '--progress': 0 } as CSSProperties}
    >
      <div className="sticky top-0 h-svh overflow-hidden [perspective:700px] [perspective-origin:50%_40%]">
        <div
          className="absolute top-1/2 left-1/2 [transform-style:preserve-3d]"
          style={{ transform: `translateZ(calc(var(--progress) * ${depth - 500}px))` }}
        >
          {/* Floor */}
          <div
            aria-hidden
            className="absolute"
            style={{
              width: HALF_WIDTH * 2,
              height: depth,
              left: -HALF_WIDTH,
              top: 160,
              background: `repeating-linear-gradient(to bottom, ${floorColor} 0 118px, rgba(0,0,0,.12) 118px 120px)`,
              transformOrigin: 'top center',
              transform: 'rotateX(-90deg)',
            }}
          />
          {/* Shelves */}
          {[-1, 1].map((side) => (
            <div
              key={side}
              aria-hidden
              className="absolute"
              style={{
                width: depth,
                height: 520,
                top: -360,
                left: side * HALF_WIDTH - depth / 2,
                background: `repeating-linear-gradient(to bottom, ${wallColor} 0 166px, #2563eb 166px 174px)`,
                transform: `translateZ(${-depth / 2}px) rotateY(90deg)`,
              }}
            />
          ))}
          {/* Products on the shelves */}
          <ul className="[transform-style:preserve-3d]">
            {items.map((item, i) => {
              const side = i % 2 ? 1 : -1
              const z = -(Math.floor(i / 2) + 1) * SPACING
              // Angle products toward the shopper, and fade them just before they pass the camera.
              return (
                <li
                  key={item.id}
                  className="absolute w-56 text-center"
                  style={{
                    left: side * (HALF_WIDTH - 40) - 112,
                    top: -230,
                    transform: `translateZ(${z}px) rotateY(${-side * 62}deg)`,
                    opacity: `clamp(0, calc((${-z} - var(--progress) * ${depth - 500}) / 260), 1)`,
                  }}
                >
                  <img src={item.image} alt="" className="mx-auto h-40 object-contain drop-shadow-lg" />
                  <p className="mt-2 rounded-full bg-black/70 px-3 py-1 text-sm font-semibold text-white">
                    {item.name}
                    {item.price && <span className="ml-2 font-normal text-white/70">{item.price}</span>}
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
        {children && <div className="pointer-events-none absolute inset-0">{children}</div>}
      </div>
    </section>
  )
}
