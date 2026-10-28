import { equirect } from '../lib/geo'
import type { GlobeCity, GlobeRoute } from './types'

const W = 1000
const H = 500

/** Flat 2D version of RouteGlobe: lightweight SVG, also usable on its own. */
export function RouteMap({
  cities,
  routes,
  accent = '#38bdf8',
  className = '',
}: {
  cities: GlobeCity[]
  routes: GlobeRoute[]
  accent?: string
  className?: string
}) {
  const byName = new Map(cities.map((c) => [c.name, c]))
  const pos = (c: GlobeCity) => equirect(c.lat, c.lng, W, H)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {Array.from({ length: 11 }, (_, i) => (
        <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={H} stroke="currentColor" strokeOpacity={0.08} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 100} x2={W} y2={i * 100} stroke="currentColor" strokeOpacity={0.08} />
      ))}
      {routes.map(({ from, to }) => {
        const a = byName.get(from)
        const b = byName.get(to)
        if (!a || !b) return null
        const [x1, y1] = pos(a)
        const [x2, y2] = pos(b)
        const lift = Math.hypot(x2 - x1, y2 - y1) * 0.3
        return (
          <path
            key={`${from}-${to}`}
            d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - lift} ${x2} ${y2}`}
            fill="none"
            stroke={accent}
            strokeWidth={2}
            strokeDasharray="6 6"
          />
        )
      })}
      {cities.map((c) => {
        const [x, y] = pos(c)
        return (
          <g key={c.name}>
            <circle cx={x} cy={y} r={5} fill={accent} />
            <text x={x + 9} y={y + 4} fontSize={13} fill="currentColor" fillOpacity={0.8}>
              {c.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
