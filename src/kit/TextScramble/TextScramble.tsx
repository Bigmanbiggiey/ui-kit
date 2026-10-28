import { useCallback, useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface TextScrambleProps {
  text: string
  /** Scramble once on entering the screen, on hover, or both. */
  trigger?: 'view' | 'hover' | 'both'
  /** Characters used for the noise. */
  charset?: string
  /** Milliseconds for the whole word to resolve. */
  duration?: number
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p'
  className?: string
}

const DEFAULT_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/'

/**
 * Text that resolves out of random characters, letter by letter (the "hacker" decode). The
 * real text is always in the accessible name; the noise is aria-hidden. Inspired by Magic UI
 * "Hyper Text", Motion Primitives "Text Scramble" and Fancy Components "Scramble In".
 */
export function TextScramble({
  text,
  trigger = 'both',
  charset = DEFAULT_CHARSET,
  duration = 900,
  as: Tag = 'span',
  className = '',
}: TextScrambleProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLElement>(null)
  // Scrambled text while animating; null means show the real text.
  const [scrambled, setDisplay] = useState<string | null>(null)
  const display = scrambled ?? text
  const frame = useRef(0)

  const run = useCallback(() => {
    if (reducedMotion) return
    cancelAnimationFrame(frame.current)
    const start = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      const resolved = Math.floor(p * text.length)
      setDisplay(
        text
          .split('')
          .map((ch, i) => (i < resolved || ch === ' ' ? ch : charset[Math.floor(Math.random() * charset.length)]))
          .join(''),
      )
      if (p < 1) frame.current = requestAnimationFrame(tick)
      else setDisplay(null)
    }
    frame.current = requestAnimationFrame(tick)
  }, [text, charset, duration, reducedMotion])

  useEffect(() => {
    const el = ref.current
    if (!el || trigger === 'hover') return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        run()
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [text, trigger, run])

  return (
    <Tag
      ref={ref as never}
      aria-label={text}
      onMouseEnter={trigger !== 'view' ? run : undefined}
      onFocus={trigger !== 'view' ? run : undefined}
      className={`font-mono ${className}`}
    >
      <span aria-hidden>{display}</span>
    </Tag>
  )
}
