import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface NumberTickerProps {
  value: number
  /** Text before/after the number, e.g. "KES " or "+". */
  prefix?: string
  suffix?: string
  decimals?: number
  /** Seconds to count up. */
  duration?: number
  locale?: string
  className?: string
}

const formatTicker = (n: number, decimals: number, locale: string) =>
  n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

/**
 * A stat that counts up when it scrolls into view ("1,200+ happy customers"). Screen readers
 * always get the final value, and with reduced motion the number simply appears. Inspired by
 * Magic UI "Number Ticker" and Motion Primitives "Animated Number".
 */
export function NumberTicker({ value, prefix = '', suffix = '', decimals = 0, duration = 1.6, locale = 'en-KE', className = '' }: NumberTickerProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const [counted, setShown] = useState(0)
  const shown = reducedMotion ? value : counted

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion) return
    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / (duration * 1000))
          setShown(value * (1 - (1 - p) ** 3))
          if (p < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.6 },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value, duration, reducedMotion])

  const final = `${prefix}${formatTicker(value, decimals, locale)}${suffix}`
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span className="sr-only">{final}</span>
      <span aria-hidden>
        {prefix}
        {formatTicker(shown, decimals, locale)}
        {suffix}
      </span>
    </span>
  )
}
