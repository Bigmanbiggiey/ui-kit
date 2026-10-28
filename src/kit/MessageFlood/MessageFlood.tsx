import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface MessageFloodProps {
  /** The unanswered messages that pile up, e.g. "Price?", "Are you open?". */
  messages: string[]
  /** Big line over the pile, e.g. "Every lead you don't answer…". */
  headline: ReactNode
  /** What replaces the pile after the wipe, e.g. a "Booked ✓" card. */
  resolution: ReactNode
  /** One-sentence description of the story for screen readers. */
  label: string
  /** ms between bubbles. */
  stagger?: number
  className?: string
}

/** Stable pseudo-random layout so the pile looks scattered but never changes between renders. */
function bubbleLayout(i: number) {
  const r = (n: number) => ((Math.sin((i + 1) * n) * 10000) % 1 + 1) % 1
  return { x: 4 + r(12.9898) * 62, y: 4 + r(78.233) * 58, rotate: (r(37.719) - 0.5) * 14 }
}

/**
 * A storytelling block for lead-capture and auto-reply services: customer messages flood in
 * when it scrolls into view ("Price?", "Are you open?", "anyone?"), pile up unanswered, then
 * a sweep wipes them all away and your resolution appears ("Every lead answered. Booked.").
 * Plays once when it comes into view, with a replay button; with reduced motion it shows
 * the finished state. Inspired by @hamzahbuilds' "every lead you don't answer" reel.
 */
export function MessageFlood({ messages, headline, resolution, label, stagger = 140, className = '' }: MessageFloodProps) {
  const ref = useRef<HTMLDivElement>(null)
  const sweepRef = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reducedMotion = usePrefersReducedMotion()
  const [run, setRun] = useState(0)
  const [played, setPlayed] = useState(false)
  const [phase, setPhase] = useState<'flood' | 'resolved'>('flood')
  const resolved = reducedMotion || phase === 'resolved'

  // Start the first run when it scrolls into view.
  if (inView && !played && !reducedMotion) {
    setPlayed(true)
    setRun(1)
  }

  useEffect(() => {
    const el = ref.current
    if (!el || !run || reducedMotion) return
    const bubbles = [...el.querySelectorAll<HTMLElement>('[data-bubble]')]
    const anims: Animation[] = bubbles.map((b, i) =>
      b.animate(
        [
          { opacity: 0, scale: 0.4, translate: '0 20px' },
          { opacity: 1, scale: 1.06, translate: '0 0', offset: 0.7 },
          { opacity: 1, scale: 1, translate: '0 0' },
        ],
        { duration: 380, delay: i * stagger, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
      ),
    )
    const floodEnd = bubbles.length * stagger + 1100
    const sweep = sweepRef.current?.animate(
      [
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0 0 0)', offset: 0.5 },
        { clipPath: 'inset(0 0 0 100%)' },
      ],
      { duration: 900, delay: floodEnd, easing: 'cubic-bezier(.7,0,.3,1)' },
    )
    if (sweep) anims.push(sweep)
    const timer = window.setTimeout(() => setPhase('resolved'), floodEnd + 450)
    return () => {
      window.clearTimeout(timer)
      anims.forEach((a) => a.cancel())
    }
  }, [run, reducedMotion, stagger, messages.length])

  const replay = () => {
    setPhase('flood')
    setRun((n) => n + 1)
  }

  return (
    <div ref={ref} className={`relative overflow-hidden rounded-3xl ${className}`} role="group" aria-label={label}>
      <div className="relative aspect-[4/5] sm:aspect-[16/10]" aria-hidden>
        {!resolved && (
          <div className="absolute inset-0">
            {messages.map((m, i) => {
              const { x, y, rotate } = bubbleLayout(i)
              return (
                <span
                  key={`${run}-${i}`}
                  data-bubble
                  className="absolute rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-sm font-semibold whitespace-nowrap text-neutral-900 shadow-xl"
                  style={{ left: `${x}%`, top: `${y}%`, rotate: `${rotate}deg`, fontSize: i % 5 === 0 ? '1.25rem' : undefined }}
                >
                  {m}
                </span>
              )
            })}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-6 pt-24 md:p-10">
          <div className="text-3xl leading-none font-black tracking-tight md:text-5xl">{resolved ? null : headline}</div>
        </div>
        <div ref={sweepRef} className="absolute inset-0 bg-emerald-400" style={{ clipPath: 'inset(0 100% 0 0)' }} />
      </div>

      {resolved && <div className="absolute inset-0 grid place-items-center p-6 text-center" style={{ animation: 'mf-in .5s ease-out' }}>{resolution}</div>}
      {!reducedMotion && phase === 'resolved' && (
        <button type="button" onClick={replay} className="absolute top-3 right-3 rounded-full bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20">
          Replay
        </button>
      )}
      <style>{'@keyframes mf-in{from{opacity:0;scale:.94}}'}</style>
    </div>
  )
}
