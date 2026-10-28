import { useEffect, useRef, type CSSProperties } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface KineticHeadlineProps {
  /** Each entry is one line of the headline, e.g. ['Every leg', 'of the journey']. */
  lines: string[]
  as?: 'h1' | 'h2' | 'h3'
  /** Words to colour with the accent, matched case-insensitively. */
  highlight?: string[]
  accent?: string
  /** Pixels the lines slide sideways (in alternating directions) as the page scrolls. 0 turns it off. */
  drift?: number
  /** Milliseconds between each word's reveal. */
  stagger?: number
  className?: string
}

/**
 * Huge condensed headline whose words rise into place when it reaches the screen, and whose
 * lines drift apart as you scroll. Screen readers get the plain sentence once; with reduced
 * motion the text simply appears.
 */
export function KineticHeadline({
  lines,
  as: Tag = 'h2',
  highlight = [],
  accent = '#38bdf8',
  drift = 80,
  stagger = 70,
  className = '',
}: KineticHeadlineProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLHeadingElement>(null)
  const marked = new Set(highlight.map((w) => w.toLowerCase()))

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion) {
      el.dataset.visible = 'true'
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.visible = 'true'
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reducedMotion])

  useScrollProgress(ref, (p) => ref.current?.style.setProperty('--drift', String(p - 0.5)), {
    mode: 'pass',
    enabled: !reducedMotion && drift > 0,
  })

  let wordIndex = 0

  return (
    <Tag
      ref={ref}
      className={`group/kh font-black leading-[0.9] tracking-tight uppercase ${className}`}
      style={{ '--drift': 0, '--accent': accent } as CSSProperties}
    >
      <span className="sr-only">{lines.join(' ')}</span>
      {lines.map((line, li) => (
        <span
          key={li}
          aria-hidden
          className="block whitespace-nowrap"
          style={{ transform: `translateX(calc(var(--drift) * ${li % 2 ? -drift : drift}px))` }}
        >
          {line.split(' ').map((word, wi) => {
            const delay = wordIndex++ * stagger
            const isMarked = marked.has(word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''))
            return (
              <span key={wi} className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0">
                <span
                  className="inline-block motion-safe:translate-y-[110%] motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-[cubic-bezier(.2,.8,.2,1)] motion-safe:group-data-visible/kh:translate-y-0"
                  style={{ transitionDelay: `${delay}ms`, color: isMarked ? 'var(--accent)' : undefined }}
                >
                  {word}
                </span>
              </span>
            )
          })}
        </span>
      ))}
    </Tag>
  )
}
