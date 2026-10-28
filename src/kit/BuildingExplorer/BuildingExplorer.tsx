import { useState } from 'react'

export interface BuildingFloor {
  id: string
  /** e.g. "Ground floor", "Level 4". */
  label: string
  /** Free units on the floor; 0 shows the floor as sold out. */
  available: number
  total: number
  /** e.g. "2 & 3 bedroom", "Retail". */
  type?: string
  /** e.g. "From KES 8.5M". */
  price?: string
}

export interface BuildingExplorerProps {
  /** Ground floor first. */
  floors: BuildingFloor[]
  /** Link for the enquiry button, e.g. a WhatsApp link mentioning the floor. */
  enquireHref?: (floor: BuildingFloor) => string
  accent?: string
  className?: string
}

const W = 260 // floor slab width in the isometric drawing
const D = 150 // slab depth
const H = 46 // floor height
const ISO = 0.5 // vertical squash of the isometric view

/**
 * Isometric building where each floor slides out when you pick it, with a panel listing
 * availability and price (the "3D building" property-site style). Pure SVG — light on phones —
 * and every floor is a keyboard-focusable button.
 */
export function BuildingExplorer({ floors, enquireHref, accent = '#22d3ee', className = '' }: BuildingExplorerProps) {
  const [activeId, setActiveId] = useState(floors[floors.length - 1]?.id)
  const active = floors.find((f) => f.id === activeId)
  const height = floors.length * H + D * ISO + 40
  const baseY = height - 20

  // One floor drawn as an isometric box: left face, right face and top.
  const slab = (y: number) => {
    const top = `${0},${y - H} ${W / 2},${y - H - (W / 2) * ISO} ${W},${y - H} ${W / 2},${y - H + (W / 2) * ISO}`
    const left = `${0},${y - H} ${W / 2},${y - H + (W / 2) * ISO} ${W / 2},${y + (W / 2) * ISO} ${0},${y}`
    const right = `${W / 2},${y - H + (W / 2) * ISO} ${W},${y - H} ${W},${y} ${W / 2},${y + (W / 2) * ISO}`
    return { top, left, right }
  }

  return (
    <div className={`grid gap-8 md:grid-cols-[1fr_18rem] md:items-center ${className}`}>
      <svg viewBox={`-60 -40 ${W + 160} ${height + 60}`} className="mx-auto w-full max-w-md" role="group" aria-label="Building floors">
        {floors.map((floor, i) => {
          const y = baseY - i * H
          const { top, left, right } = slab(y)
          const isActive = floor.id === activeId
          const soldOut = floor.available === 0
          return (
            <g
              key={floor.id}
              role="button"
              tabIndex={0}
              aria-pressed={isActive}
              aria-label={`${floor.label}: ${soldOut ? 'sold out' : `${floor.available} of ${floor.total} units available`}`}
              onClick={() => setActiveId(floor.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setActiveId(floor.id)
                }
              }}
              className="cursor-pointer outline-none focus-visible:[&>polygon]:stroke-white motion-safe:transition-transform motion-safe:duration-500"
              style={{ transform: isActive ? 'translate(-36px, -6px)' : undefined }}
            >
              <polygon points={left} fill={isActive ? accent : '#cbd5e1'} fillOpacity={isActive ? 0.9 : 0.85} stroke="#0f172a" strokeWidth={1} />
              <polygon points={right} fill={isActive ? accent : '#94a3b8'} fillOpacity={isActive ? 0.7 : 0.85} stroke="#0f172a" strokeWidth={1} />
              <polygon points={top} fill={isActive ? '#ecfeff' : '#e2e8f0'} stroke="#0f172a" strokeWidth={1} />
              {/* Window band on the left face, following its isometric slope */}
              {Array.from({ length: 5 }, (_, w) => {
                const x = 14 + w * 22
                const t = y - H + 12 + x * ISO
                return (
                  <polygon
                    key={w}
                    points={`${x},${t} ${x + 14},${t + 14 * ISO} ${x + 14},${t + 14 * ISO + 20} ${x},${t + 20}`}
                    fill={soldOut ? '#475569' : '#0f172a'}
                    opacity={0.45}
                  />
                )
              })}
              <text x={W + 18} y={y - H / 2 + 6} fontSize={14} fill="currentColor" opacity={isActive ? 1 : 0.6}>
                {floor.label}
              </text>
            </g>
          )
        })}
      </svg>

      <aside aria-live="polite" className="rounded-2xl border border-current/15 p-5">
        {active && (
          <>
            <p className="text-sm text-current/60">Selected</p>
            <p className="text-2xl font-bold">{active.label}</p>
            {active.type && <p className="mt-1 text-current/70">{active.type}</p>}
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-current/10">
              <div className="h-full rounded-full" style={{ width: `${(active.available / active.total) * 100}%`, background: accent }} />
            </div>
            <p className="mt-2 text-sm">
              {active.available === 0 ? 'Sold out' : `${active.available} of ${active.total} units available`}
            </p>
            {active.price && <p className="mt-3 text-lg font-semibold">{active.price}</p>}
            {enquireHref && active.available > 0 && (
              <a
                href={enquireHref(active)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 block rounded-full px-4 py-2.5 text-center text-sm font-semibold text-black"
                style={{ background: accent }}
              >
                Enquire about this floor
              </a>
            )}
          </>
        )}
      </aside>
    </div>
  )
}
