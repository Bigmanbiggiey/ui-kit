import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { DEFAULT_TIMINGS, type TracePhase, type TraceTimings } from './phases'

export interface TraceRevealProps {
  /** Photo of the everyday object the logo comes from. */
  image: { src: string; alt: string }
  /** Outline(s) of the mark, in the coordinates of `viewBox`, drawn over the photo. */
  paths: string[]
  /** Must match the photo's proportions (the overlay is cropped like `object-cover`). */
  viewBox: string
  /** Brand name shown under the finished mark; also the accessible name of the result. */
  name: string
  tagline?: string
  /** Marker colour of the trace. */
  traceColor?: string
  /** Colour of the finished mark and the background it sits on. */
  markColor?: string
  background?: string
  /** Replace the filled outline with your own finished artwork for the last step. */
  mark?: ReactNode
  timings?: TraceTimings
  className?: string
}

interface Box {
  x: number
  y: number
  width: number
  height: number
}

/**
 * The "turning everyday things into logos" story in one block: a photo of an object, a marker
 * outline that draws itself over it, a vector selection box with handles (the designer's tool
 * moment), and then the photo falls away and the outline fills into the finished mark with the brand
 * name. Plays once when it scrolls into view and can be replayed; reduced motion shows the mark.
 * Pure CSS transitions on SVG. Inspired by @poojasharmadesigns' object-to-logo reels.
 */
export function TraceReveal({
  image,
  paths,
  viewBox,
  name,
  tagline,
  traceColor = '#ef4444',
  markColor = '#14532d',
  background = '#f6f1e7',
  mark,
  timings = DEFAULT_TIMINGS,
  className = '',
}: TraceRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const groupRef = useRef<SVGGElement>(null)
  const inView = useInView(ref)
  const reducedMotion = usePrefersReducedMotion()
  const [run, setRun] = useState(0)
  const [phase, setPhase] = useState<TracePhase>('idle')
  const [box, setBox] = useState<Box | null>(null)
  const shown: TracePhase = reducedMotion ? 'mark' : phase

  if (inView && run === 0 && !reducedMotion) setRun(1)

  useEffect(() => {
    // getBBox is missing in some test environments; the handles are decoration, so skip them there.
    const g = groupRef.current
    if (g && typeof g.getBBox === 'function') {
      const b = g.getBBox()
      if (b.width) setBox({ x: b.x, y: b.y, width: b.width, height: b.height })
    }
  }, [paths])

  useEffect(() => {
    if (!run || reducedMotion) return
    // One frame at idle so the stroke transition starts from fully hidden on replays.
    const raf = requestAnimationFrame(() => setPhase('trace'))
    const t1 = window.setTimeout(() => setPhase('select'), timings.trace)
    const t2 = window.setTimeout(() => setPhase('mark'), timings.trace + timings.select)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [run, reducedMotion, timings.trace, timings.select])

  const done = shown === 'mark'
  const pad = box ? Math.max(box.width, box.height) * 0.04 : 0
  const handle = box ? Math.max(box.width, box.height) * 0.025 : 0
  const ease = 'cubic-bezier(.6,0,.3,1)'

  return (
    <figure ref={ref} className={`relative overflow-hidden rounded-[2rem] ${className}`} style={{ background, aspectRatio: aspectOf(viewBox) }}>
      <img
        src={image.src}
        alt={image.alt}
        className="absolute inset-0 size-full object-cover"
        style={{ opacity: done ? 0 : 1, scale: done ? '1.06' : '1', transition: `opacity .7s, scale 1.2s ${ease}` }}
      />

      <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <g
          ref={groupRef}
          style={{
            transformOrigin: 'center',
            transformBox: 'fill-box',
            // Shrink and lift the finished mark so the brand name fits underneath.
            scale: done ? (mark ? '0.6' : '0.7') : '1',
            translate: done && !mark ? '0 -6%' : '0 0',
            opacity: done && mark ? 0 : 1,
            transition: `scale .8s ${ease}, translate .8s ${ease}, opacity .5s`,
          }}
        >
          {paths.map((d, i) => (
            <path
              key={`${run}-${i}`}
              d={d}
              pathLength={1}
              fillRule="evenodd"
              fill={markColor}
              stroke={done ? markColor : traceColor}
              strokeWidth={done ? 0 : 6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1"
              vectorEffect="non-scaling-stroke"
              style={{
                strokeDashoffset: shown === 'idle' ? 1 : 0,
                fillOpacity: done ? 1 : 0,
                transition: `stroke-dashoffset ${timings.trace / paths.length}ms ${ease} ${(i * timings.trace) / paths.length}ms, fill-opacity .6s .2s, stroke .4s, stroke-width .4s`,
              }}
            />
          ))}
        </g>

        {box && shown === 'select' && (
          <g fill="#fff" stroke="#2563eb" strokeWidth={1.5} vectorEffect="non-scaling-stroke">
            <rect x={box.x - pad} y={box.y - pad} width={box.width + pad * 2} height={box.height + pad * 2} fill="none" vectorEffect="non-scaling-stroke" />
            {[0, 0.5, 1].flatMap((fx) =>
              [0, 0.5, 1]
                .filter((fy) => fx !== 0.5 || fy !== 0.5)
                .map((fy) => (
                  <rect
                    key={`${fx}-${fy}`}
                    x={box.x - pad + (box.width + pad * 2) * fx - handle / 2}
                    y={box.y - pad + (box.height + pad * 2) * fy - handle / 2}
                    width={handle}
                    height={handle}
                    vectorEffect="non-scaling-stroke"
                  />
                )),
            )}
          </g>
        )}
      </svg>

      {mark && (
        <div className="absolute inset-0 grid place-items-center p-[18%]" aria-hidden style={{ opacity: done ? 1 : 0, scale: done ? '1' : '1.15', transition: `opacity .6s .2s, scale .8s ${ease}` }}>
          {mark}
        </div>
      )}

      <figcaption
        className="absolute inset-x-0 bottom-[7%] text-center"
        style={{ color: markColor, opacity: done ? 1 : 0, translate: done ? '0 0' : '0 1rem', transition: `opacity .5s .4s, translate .6s ${ease} .4s` }}
      >
        <span className="block text-3xl font-black tracking-tight uppercase md:text-4xl">{name}</span>
        {tagline && <span className="mt-1 block text-xs tracking-[0.3em] uppercase opacity-70">{tagline}</span>}
      </figcaption>

      {!reducedMotion && done && (
        <button
          type="button"
          onClick={() => {
            setPhase('idle')
            setRun((n) => n + 1)
          }}
          className="absolute top-3 right-3 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur focus-visible:outline-2 focus-visible:outline-white"
        >
          Watch the trace
        </button>
      )}
    </figure>
  )
}

function aspectOf(viewBox: string) {
  const [, , w, h] = viewBox.split(/[\s,]+/).map(Number)
  return w && h ? `${w} / ${h}` : undefined
}
