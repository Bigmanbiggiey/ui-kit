import { useId, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'
import { CURVES, type CurveName } from './paths'

export interface TextOnPathProps {
  text: string
  /** A preset curve (`wave`, `arc`, `smile`, `circle`) or your own SVG path data (match `viewBox`). */
  path?: CurveName | (string & {})
  viewBox?: string
  /**
   * - static: text sits on the curve
   * - loop:   text flows along the curve forever (a curved marquee)
   * - scroll: text slides along the curve as the page scrolls
   */
  motion?: 'static' | 'loop' | 'scroll'
  /** Seconds per loop for `motion="loop"`. */
  duration?: number
  /** Draw the curve itself, e.g. a coloured ribbon behind the text. */
  stroke?: string
  strokeWidth?: number
  className?: string
  textClassName?: string
}

/**
 * Text that follows a curve — a wavy ribbon between sections, an arc over a logo, a circular
 * stamp — optionally flowing along it like a marquee. Plain SVG `<textPath>`, so it's sharp at
 * any size and costs nothing. Screen readers hear the text once; with reduced motion it stays
 * put. Inspired by Fancy Components "Text Along Path" / "Marquee Along SVG Path".
 */
export function TextOnPath({
  text,
  path = 'wave',
  viewBox = '0 0 1000 300',
  motion = 'static',
  duration = 20,
  stroke,
  strokeWidth = 56,
  className = '',
  textClassName = 'fill-current text-[44px] font-black tracking-wide uppercase',
}: TextOnPathProps) {
  const reducedMotion = usePrefersReducedMotion()
  const id = useId()
  const svgRef = useRef<SVGSVGElement>(null)
  const textPathRef = useRef<SVGTextPathElement>(null)
  const d = path in CURVES ? CURVES[path as CurveName] : path
  const moving = motion !== 'static' && !reducedMotion
  // Repeat the phrase so moving text never leaves an empty stretch of curve.
  const content = moving ? `${text} · `.repeat(6) : text

  useScrollProgress(svgRef as never, (p) => textPathRef.current?.setAttribute('startOffset', `${-p * 50}%`), {
    mode: 'pass',
    enabled: motion === 'scroll' && moving,
  })

  return (
    <svg ref={svgRef} viewBox={viewBox} role="img" aria-label={text} className={`overflow-visible ${className}`}>
      <path id={id} d={d} fill="none" stroke={stroke ?? 'none'} strokeWidth={strokeWidth} strokeLinecap="round" />
      <text aria-hidden className={textClassName} dominantBaseline="middle">
        <textPath ref={textPathRef} href={`#${id}`} startOffset="0%">
          {content}
          {motion === 'loop' && moving && <animate attributeName="startOffset" from="0%" to="-50%" dur={`${duration}s`} repeatCount="indefinite" />}
        </textPath>
      </text>
    </svg>
  )
}
