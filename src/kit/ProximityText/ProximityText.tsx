import { Fragment, useEffect, useRef } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { proximity, variationAt as settings } from './proximity'

export interface ProximityTextProps {
  text: string
  /** A variable font family loaded on the page, e.g. "'Roboto Flex', sans-serif". */
  fontFamily?: string
  /** Variation settings far from the pointer, e.g. { wght: 300, wdth: 100 }. */
  from?: Record<string, number>
  /** Settings for the letter right under the pointer, e.g. { wght: 1000, wdth: 151 }. */
  to?: Record<string, number>
  /** Distance in px over which letters react. */
  radius?: number
  as?: 'p' | 'h1' | 'h2' | 'h3' | 'span'
  className?: string
}

/**
 * Letters swell (heavier, wider) as the pointer comes near, then relax as it moves away. Uses
 * a variable font's axes, so it's one font file, not a font per weight. Letter positions are
 * measured once per resize, and the work only runs while the text is on screen and the pointer
 * moves. Touch, low-tier and reduced-motion devices see the text at its resting weight.
 * Screen readers read the sentence normally. Inspired by Fancy Components' variable-font
 * cursor proximity text.
 */
export function ProximityText({
  text,
  fontFamily = "'Roboto Flex', system-ui, sans-serif",
  from = { wght: 300, wdth: 100 },
  to = { wght: 1000, wdth: 151 },
  radius = 160,
  as: Tag = 'p',
  className = '',
}: ProximityTextProps) {
  const ref = useRef<HTMLElement>(null)
  const tier = useDeviceTier()
  const inView = useInView(ref)
  const fromKey = JSON.stringify(from)
  const toKey = JSON.stringify(to)

  useEffect(() => {
    const el = ref.current
    if (!el || tier === 'low' || !inView || !matchMedia('(pointer: fine)').matches) return
    const f = JSON.parse(fromKey) as Record<string, number>
    const t = JSON.parse(toKey) as Record<string, number>
    const letters = [...el.querySelectorAll<HTMLElement>('[data-ch]')]
    let centres: { x: number; y: number }[] = []
    const measure = () => {
      centres = letters.map((l) => {
        const r = l.getBoundingClientRect()
        return { x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY }
      })
    }
    measure()
    let frame = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const px = e.clientX + scrollX
        const py = e.clientY + scrollY
        letters.forEach((l, i) => {
          const c = centres[i]
          l.style.fontVariationSettings = settings(f, t, proximity(Math.hypot(px - c.x, py - c.y), radius))
        })
      })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('pointermove', move)
    // Fonts arriving late change letter widths.
    void document.fonts?.ready.then(measure)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener('pointermove', move)
      letters.forEach((l) => (l.style.fontVariationSettings = ''))
    }
  }, [tier, inView, fromKey, toKey, radius, text])

  const rest = settings(from, to, 0)
  return (
    <Tag ref={ref as never} className={className} style={{ fontFamily, fontVariationSettings: rest }}>
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, wi) => (
        <Fragment key={wi}>
          {wi > 0 && ' '}
          {/* Words stay unbreakable so swelling letters never re-wrap the line mid-word. */}
          <span aria-hidden className="inline-block whitespace-nowrap">
            {[...word].map((ch, ci) => (
              <span key={ci} data-ch className="inline-block transition-[font-variation-settings] duration-150 ease-out">
                {ch}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </Tag>
  )
}
