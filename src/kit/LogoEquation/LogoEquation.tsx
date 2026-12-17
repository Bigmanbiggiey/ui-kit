import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { equationStep } from './equation'

export interface EquationPart {
  /** What the ingredient is, e.g. "S", "lotus", "coffee bean". Read out to screen readers. */
  label: string
  /** Picture of the ingredient: a letter, an icon or a photo. Defaults to the label set large. */
  visual?: ReactNode
}

export interface LogoEquationProps {
  /** The brand being designed. */
  name: string
  /** e.g. "Clothing brand". */
  kind?: string
  parts: EquationPart[]
  /** The finished mark the ingredients add up to. */
  result: ReactNode
  accent?: string
  /** ms between each ingredient lighting up. */
  stepMs?: number
  className?: string
}

/**
 * The logo designer's concept card: "S + M + lotus =" and then the mark. Each ingredient is circled
 * by a hand-drawn marker swash in turn, then the result pops in. Use it to explain a logo on a
 * portfolio or case-study page, so clients see the thinking and not only the outcome. Plays when it
 * scrolls into view; reduced motion shows the whole equation. Inspired by @poojasharmadesigns' reels.
 */
export function LogoEquation({ name, kind, parts, result, accent = '#dc2626', stepMs = 700, className = '' }: LogoEquationProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reducedMotion = usePrefersReducedMotion()
  const [run, setRun] = useState(0)
  const [step, setStep] = useState(-1)
  const lit = reducedMotion ? parts.length : step

  if (inView && run === 0 && !reducedMotion) setRun(1)

  useEffect(() => {
    if (!run || reducedMotion) return
    const start = performance.now()
    let raf = 0
    const tick = () => {
      const s = equationStep(performance.now() - start, parts.length, stepMs)
      setStep(s)
      if (s < parts.length) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, reducedMotion, parts.length, stepMs])

  const sentence = `${name}: ${parts.map((p) => p.label).join(' plus ')} make the logo.`

  return (
    <div ref={ref} className={`rounded-[2rem] bg-white p-6 text-neutral-900 md:p-10 ${className}`}>
      <p className="sr-only">{sentence}</p>
      <div aria-hidden className="text-center">
        <p className="text-3xl font-semibold tracking-tight uppercase md:text-5xl">{name}</p>
        {kind && <p className="mt-1 text-xs tracking-[0.3em] text-neutral-500 uppercase">{kind}</p>}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:gap-5">
          {parts.map((p, i) => (
            <span key={p.label + i} className="contents">
              {i > 0 && <span className="text-3xl font-light text-neutral-400 md:text-5xl">+</span>}
              <span className="relative grid size-20 place-items-center md:size-28" style={{ opacity: lit >= i ? 1 : 0.35, transition: 'opacity .3s' }}>
                <span className="grid size-full place-items-center text-5xl font-bold md:text-7xl">{p.visual ?? p.label}</span>
                <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-2 size-[calc(100%+1rem)] overflow-visible">
                  <path
                    key={run}
                    d="M18 62 C10 30 40 8 66 14 C92 20 96 58 78 78 C60 96 22 90 14 66 C9 50 20 34 36 28"
                    fill="none"
                    stroke={accent}
                    strokeWidth={4}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray="1"
                    style={{ strokeDashoffset: lit > i || (lit === i && reducedMotion) ? 0 : 1, transition: reducedMotion ? 'none' : `stroke-dashoffset ${stepMs * 0.8}ms cubic-bezier(.6,0,.3,1)` }}
                  />
                </svg>
              </span>
            </span>
          ))}
          <span className="text-3xl font-light text-neutral-400 md:text-5xl">=</span>
          <span
            className="grid size-24 place-items-center md:size-36"
            style={{
              opacity: lit >= parts.length ? 1 : 0,
              scale: lit >= parts.length ? '1' : '0.6',
              transition: reducedMotion ? 'none' : 'opacity .3s, scale .5s cubic-bezier(.34,1.56,.64,1)',
            }}
          >
            {result}
          </span>
        </div>
      </div>
      {!reducedMotion && lit >= parts.length && (
        <div className="mt-6 text-center">
          <button type="button" onClick={() => setRun((n) => n + 1)} className="text-sm font-semibold underline underline-offset-4">
            Replay the idea
          </button>
        </div>
      )}
    </div>
  )
}
