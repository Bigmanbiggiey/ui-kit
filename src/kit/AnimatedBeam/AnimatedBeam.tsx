import { useId, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface BeamNode {
  id: string
  /** Logo or icon. */
  icon: ReactNode
  label: string
}

export interface AnimatedBeamProps {
  /** Systems on the left (e.g. WhatsApp, website, POS). */
  inputs: BeamNode[]
  /** The hub in the middle (usually the client's product). */
  hub: BeamNode
  /** Systems on the right (e.g. M-Pesa, SMS, accounting). */
  outputs: BeamNode[]
  color?: string
  className?: string
}

const W = 600
const ROW = 90

/**
 * "How it connects" diagram: integrations on both sides wired to a central hub, with light
 * pulses travelling along curved wires. One SVG, no measuring of DOM nodes, and still lines
 * with reduced motion. Inspired by Magic UI "Animated Beam".
 */
export function AnimatedBeam({ inputs, hub, outputs, color = '#38bdf8', className = '' }: AnimatedBeamProps) {
  const reducedMotion = usePrefersReducedMotion()
  const gradId = useId()
  const rows = Math.max(inputs.length, outputs.length, 1)
  const H = rows * ROW
  const cy = H / 2
  const yOf = (i: number, n: number) => (H - n * ROW) / 2 + ROW * (i + 0.5)
  const wires = [
    ...inputs.map((n, i) => ({ key: `in-${n.id}`, d: `M70 ${yOf(i, inputs.length)} C 200 ${yOf(i, inputs.length)}, 200 ${cy}, ${W / 2 - 44} ${cy}`, reverse: false })),
    ...outputs.map((n, i) => ({ key: `out-${n.id}`, d: `M${W / 2 + 44} ${cy} C 400 ${cy}, 400 ${yOf(i, outputs.length)}, ${W - 70} ${yOf(i, outputs.length)}`, reverse: false })),
  ]

  const node = (n: BeamNode, x: number, y: number, size: number) => (
    <foreignObject key={n.id} x={x - size / 2} y={y - size / 2} width={size} height={size}>
      <div className="grid h-full w-full place-items-center rounded-full border border-white/15 bg-neutral-900 p-3 shadow-lg" title={n.label}>
        {n.icon}
      </div>
    </foreignObject>
  )

  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${inputs.map((n) => n.label).join(', ')} connect through ${hub.label} to ${outputs.map((n) => n.label).join(', ')}`}>
        <defs>
          <linearGradient id={gradId}>
            <stop offset="0" stopColor={color} stopOpacity="0" />
            <stop offset=".5" stopColor={color} />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {wires.map((w, i) => (
          <g key={w.key}>
            <path d={w.d} fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth={2} />
            {!reducedMotion && (
              <path d={w.d} fill="none" stroke={`url(#${gradId})`} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="0.18 0.82">
                <animate attributeName="stroke-dashoffset" from="1" to="0" dur="2.4s" begin={`${i * 0.35}s`} repeatCount="indefinite" />
              </path>
            )}
          </g>
        ))}
        {inputs.map((n, i) => node(n, 50, yOf(i, inputs.length), 56))}
        {outputs.map((n, i) => node(n, W - 50, yOf(i, outputs.length), 56))}
        {node(hub, W / 2, cy, 88)}
      </svg>
    </figure>
  )
}
