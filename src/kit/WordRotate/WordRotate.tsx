import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface WordRotateProps {
  /** Words to cycle, e.g. ['salons', 'restaurants', 'clinics']. */
  words: string[]
  /** Seconds each word stays. */
  interval?: number
  className?: string
}

/**
 * A slot in a headline whose word rolls to the next one ("Websites for salons / restaurants /
 * clinics"). Screen readers hear the full list once instead of constant changes; with reduced
 * motion the first word stays put. Inspired by Magic UI "Word Rotate" and Motion Primitives
 * "Text Loop".
 */
export function WordRotate({ words, interval = 2.4, className = '' }: WordRotateProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reducedMotion || words.length < 2) return
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval * 1000)
    return () => clearInterval(id)
  }, [reducedMotion, words.length, interval])

  // Reserve the width of the longest word so the line doesn't jump.
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), '')

  return (
    <span className={`relative inline-grid overflow-hidden align-bottom ${className}`}>
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {longest}
      </span>
      {words.map((word, i) => {
        const state = i === index ? 'current' : i === (index - 1 + words.length) % words.length ? 'leaving' : 'waiting'
        return (
          <span
            key={word}
            aria-hidden
            className={`col-start-1 row-start-1 motion-safe:transition-[translate,opacity] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.2,.8,.2,1)] ${
              state === 'current' ? 'translate-y-0 opacity-100' : state === 'leaving' ? '-translate-y-full opacity-0' : 'translate-y-full opacity-0'
            }`}
          >
            {word}
          </span>
        )
      })}
    </span>
  )
}
