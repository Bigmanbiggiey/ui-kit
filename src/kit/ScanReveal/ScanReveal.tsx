import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface ScanRevealProps {
  image: { src: string; alt: string }
  /** Spots the "scanner" picks out, in % of the image. */
  points?: { x: number; y: number }[]
  /** The answer card that slides up once the scan finishes. */
  result: ReactNode
  scanningText?: string
  doneText?: string
  accent?: string
  className?: string
}

type Phase = 'idle' | 'scanning' | 'done'

/**
 * The "point your camera at it" moment from scan-to-identify apps: corner brackets frame the
 * subject, a light sweeps over it, detected spots pop in, and an answer card slides up (a plant
 * and what's wrong with it, a car part, a skin concern, a dish's ingredients). It plays when it
 * scrolls into view and can be replayed; reduced motion shows the answer straight away. Only CSS and
 * the Web Animations API. Inspired by the scan screen in @ose.builds' Tend plant-care app.
 */
export function ScanReveal({ image, points = [], result, scanningText = 'Scanning…', doneText = 'Identified', accent = '#d9f99d', className = '' }: ScanRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reducedMotion = usePrefersReducedMotion()
  const [run, setRun] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const shown: Phase = reducedMotion ? 'done' : phase

  // First play when it scrolls into view.
  if (inView && run === 0 && !reducedMotion) {
    setRun(1)
    setPhase('scanning')
  }

  useEffect(() => {
    if (!run || reducedMotion) return
    const sweep = lineRef.current?.animate([{ top: '0%' }, { top: '100%' }, { top: '0%' }], { duration: 2200, easing: 'ease-in-out' })
    const t = window.setTimeout(() => setPhase('done'), 2300)
    return () => {
      window.clearTimeout(t)
      sweep?.cancel()
    }
  }, [run, reducedMotion])

  const replay = () => {
    setPhase('scanning')
    setRun((n) => n + 1)
  }

  const corner = 'absolute size-8 border-[3px]'
  return (
    <div ref={ref} className={`relative overflow-hidden rounded-[2rem] ${className}`} style={{ color: accent }}>
      <img src={image.src} alt={image.alt} className="block w-full" />

      <div className="pointer-events-none absolute inset-[8%]" aria-hidden>
        <span className={`${corner} top-0 left-0 rounded-tl-xl border-r-0 border-b-0`} />
        <span className={`${corner} top-0 right-0 rounded-tr-xl border-b-0 border-l-0`} />
        <span className={`${corner} bottom-0 left-0 rounded-bl-xl border-t-0 border-r-0`} />
        <span className={`${corner} right-0 bottom-0 rounded-br-xl border-t-0 border-l-0`} />
        {shown === 'scanning' && (
          <div ref={lineRef} className="absolute inset-x-0 h-0.5" style={{ background: 'currentColor', boxShadow: '0 0 18px 6px currentColor', top: 0 }} />
        )}
        {shown !== 'idle' &&
          points.map((p, i) => (
            <span
              key={`${run}-${i}`}
              className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-current bg-current/30"
              style={{ left: `${p.x}%`, top: `${p.y}%`, animation: reducedMotion ? undefined : `sr-pop .4s ${0.5 + i * 0.35}s both cubic-bezier(.34,1.56,.64,1)` }}
            />
          ))}
      </div>

      <p role="status" className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold backdrop-blur">
        {shown === 'done' ? doneText : shown === 'scanning' ? scanningText : ''}
      </p>

      {shown === 'done' && (
        <div className="absolute inset-x-3 bottom-3 rounded-3xl bg-white p-5 text-neutral-900 shadow-2xl motion-safe:animate-[sr-up_.5s_cubic-bezier(.2,.8,.2,1)]">
          {result}
          {!reducedMotion && (
            <button type="button" onClick={replay} className="mt-3 text-sm font-semibold underline underline-offset-4">
              Scan again
            </button>
          )}
        </div>
      )}
      <style>{'@keyframes sr-pop{from{scale:0;opacity:0}}@keyframes sr-up{from{translate:0 110%}}'}</style>
    </div>
  )
}
