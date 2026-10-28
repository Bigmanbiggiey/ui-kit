import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { centroid, countByStatus, type Plot, type PlotStatus } from './plots'

export interface PlotMapProps {
  plots: Plot[]
  /** SVG viewBox the plot coordinates use. */
  viewBox?: string
  /** Extra SVG drawn under the plots: roads, trees, the gate, a compass. */
  backdrop?: ReactNode
  /** Link for the enquiry button, e.g. `p => whatsappHref(phone, `Hi, is plot ${p.label} available?`)`. */
  enquireHref?: (plot: Plot) => string
  colors?: Record<PlotStatus, string>
  /** Start in the tilted 3D view. Low-tier devices always get the flat view. */
  tilted?: boolean
  className?: string
}

const DEFAULT_COLORS: Record<PlotStatus, string> = {
  available: '#22c55e',
  reserved: '#f59e0b',
  sold: '#ef4444',
}

const FILTERS = ['all', 'available', 'reserved', 'sold'] as const
type Filter = (typeof FILTERS)[number]

const describe = (p: Plot) => [`Plot ${p.label}`, p.status, p.size, p.price].filter(Boolean).join(', ')

/**
 * Interactive estate map: plots coloured by availability, a filter, a details panel and an
 * enquiry button. An SVG with a CSS 3D tilt instead of WebGL, so it is light enough for any
 * phone. Every plot is focusable and opens with Enter or Space.
 */
export function PlotMap({
  plots,
  viewBox = '0 0 1000 600',
  backdrop,
  enquireHref,
  colors = DEFAULT_COLORS,
  tilted = true,
  className = '',
}: PlotMapProps) {
  const tier = useDeviceTier()
  const [filter, setFilter] = useState<Filter>('all')
  const [selectedId, setSelectedId] = useState<string>()
  const [tilt, setTilt] = useState(tilted)
  const counts = countByStatus(plots)
  const selected = plots.find((p) => p.id === selectedId)
  const canTilt = tier !== 'low'

  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setSelectedId(id)
    }
  }

  return (
    <div className={`grid gap-6 lg:grid-cols-[1fr_18rem] ${className}`}>
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter plots">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className="flex items-center gap-2 rounded-full border border-current/20 px-4 py-1.5 text-sm capitalize aria-pressed:border-current aria-pressed:bg-current/10"
            >
              {f !== 'all' && <span className="size-2.5 rounded-full" style={{ background: colors[f] }} />}
              {f} <span className="text-current/50 tabular-nums">{counts[f]}</span>
            </button>
          ))}
          {canTilt && (
            <button
              type="button"
              onClick={() => setTilt((t) => !t)}
              className="ml-auto rounded-full border border-current/20 px-4 py-1.5 text-sm"
            >
              {tilt ? '2D view' : '3D view'}
            </button>
          )}
        </div>

        <div className="[perspective:1400px]">
          <svg
            viewBox={viewBox}
            className="w-full origin-center motion-safe:transition-transform motion-safe:duration-700"
            style={{ transform: canTilt && tilt ? 'rotateX(38deg) scale(0.92)' : undefined }}
          >
            {backdrop}
            {plots.map((p) => {
              const [cx, cy] = centroid(p.points)
              const dimmed = filter !== 'all' && p.status !== filter
              const isSelected = p.id === selectedId
              return (
                <g
                  key={p.id}
                  role="button"
                  tabIndex={dimmed ? -1 : 0}
                  aria-label={describe(p)}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(p.id)}
                  onKeyDown={(e) => onKey(e, p.id)}
                  className="cursor-pointer outline-none [&:focus-visible>polygon]:stroke-white [&:focus-visible>polygon]:stroke-[4]"
                  style={{ opacity: dimmed ? 0.15 : 1, transition: 'opacity .3s' }}
                >
                  <polygon
                    points={p.points}
                    fill={colors[p.status]}
                    fillOpacity={isSelected ? 0.95 : 0.55}
                    stroke={isSelected ? '#fff' : colors[p.status]}
                    strokeWidth={isSelected ? 4 : 1.5}
                    className="transition-[fill-opacity] hover:[fill-opacity:0.9]"
                  />
                  <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fill="#fff" pointerEvents="none">
                    {p.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      <aside aria-live="polite" className="self-start rounded-2xl border border-current/15 p-5">
        {selected ? (
          <>
            <p className="text-sm text-current/60">Plot</p>
            <p className="text-3xl font-bold">{selected.label}</p>
            <p className="mt-2 inline-flex items-center gap-2 text-sm capitalize">
              <span className="size-2.5 rounded-full" style={{ background: colors[selected.status] }} />
              {selected.status}
            </p>
            <dl className="mt-4 space-y-1 text-sm">
              {selected.size && (
                <div className="flex justify-between">
                  <dt className="text-current/60">Size</dt>
                  <dd>{selected.size}</dd>
                </div>
              )}
              {selected.price && (
                <div className="flex justify-between">
                  <dt className="text-current/60">Price</dt>
                  <dd className="font-semibold">{selected.price}</dd>
                </div>
              )}
            </dl>
            {enquireHref && selected.status !== 'sold' && (
              <a
                href={enquireHref(selected)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 block rounded-full bg-emerald-500 px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                {selected.status === 'available' ? 'Book a site visit' : 'Join the waiting list'}
              </a>
            )}
          </>
        ) : (
          <p className="text-current/60">Select a plot to see its size and price.</p>
        )}
      </aside>
    </div>
  )
}
