import { useState, type ReactNode } from 'react'
import { challengeProgress } from './progress'

export interface ChallengeDay {
  /** 1-based day number. */
  day: number
  /** Brand the logo was made for. */
  name: string
  mark: ReactNode
  /** One line on the idea, e.g. "G + chai glass". */
  idea?: string
  /** Link to the full post or case study. */
  href?: string
}

export interface LogoChallengeProps {
  /** e.g. "100 days, 100 logos". */
  title: string
  days: ChallengeDay[]
  total: number
  /** Where "request the next one" goes (a form, WhatsApp, email). */
  requestHref?: (nextDay: number) => string
  accent?: string
  className?: string
}

/**
 * A logo-a-day challenge as a portfolio grid: posted days show their mark, the next day is an open
 * slot that asks visitors to request it, and the rest wait as numbers. Picking a day opens its idea
 * underneath. It turns a social series ("Day 31: logo for a shoe shop") and its "drop your requests"
 * call into one page, and it keeps the request link one tap away. Inspired by
 * @poojasharmadesigns' "100 days 100 logos" and request-a-logo series.
 */
export function LogoChallenge({ title, days, total, requestHref, accent = '#dc2626', className = '' }: LogoChallengeProps) {
  const byDay = new Map(days.map((d) => [d.day, d]))
  const progress = challengeProgress(days.map((d) => d.day), total)
  const [picked, setPicked] = useState<number | null>(days.length ? days[days.length - 1].day : null)
  const current = picked !== null ? byDay.get(picked) : undefined

  return (
    <section aria-label={title} className={`rounded-[2rem] bg-white p-5 text-neutral-900 md:p-8 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 className="text-2xl font-black tracking-tight md:text-3xl">{title}</h3>
        <p className="text-sm text-neutral-500">
          <strong className="text-neutral-900">{progress.done}</strong> of {total} done
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-100" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={progress.done} aria-label="Days completed">
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${progress.percent}%`, background: accent }} />
      </div>

      <ol className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
        {Array.from({ length: total }, (_, i) => {
          const day = i + 1
          const entry = byDay.get(day)
          if (entry)
            return (
              <li key={day}>
                <button
                  type="button"
                  onClick={() => setPicked(day)}
                  aria-pressed={picked === day}
                  aria-label={`Day ${day}: ${entry.name}`}
                  className="grid aspect-square w-full place-items-center rounded-xl bg-neutral-50 p-2 transition hover:-translate-y-0.5 hover:shadow-md *:max-h-full *:max-w-full"
                  style={{ outline: picked === day ? `2px solid ${accent}` : undefined, outlineOffset: 2 }}
                >
                  {entry.mark}
                </button>
              </li>
            )
          if (day === progress.next && requestHref)
            return (
              <li key={day}>
                <a
                  href={requestHref(day)}
                  className="grid aspect-square w-full place-items-center rounded-xl border-2 border-dashed text-center text-[11px] leading-tight font-semibold"
                  style={{ borderColor: accent, color: accent }}
                >
                  <span>
                    Day {day}
                    <br />
                    Request it
                  </span>
                </a>
              </li>
            )
          return (
            <li key={day} aria-label={`Day ${day}, not posted yet`} className="grid aspect-square place-items-center rounded-xl border border-neutral-100 font-mono text-xs text-neutral-400">
              <span aria-hidden>{String(day).padStart(2, '0')}</span>
            </li>
          )
        })}
      </ol>

      <div aria-live="polite" className="mt-6 min-h-24">
        {current && (
          <div className="flex items-center gap-5 rounded-2xl bg-neutral-50 p-4">
            <div className="grid size-20 shrink-0 place-items-center *:max-h-full *:max-w-full">{current.mark}</div>
            <div>
              <p className="font-mono text-xs text-neutral-500">Day {current.day}</p>
              <p className="text-lg font-bold">{current.name}</p>
              {current.idea && <p className="text-neutral-600">{current.idea}</p>}
              {current.href && (
                <a href={current.href} className="mt-1 inline-block text-sm font-semibold underline underline-offset-4">
                  See how it was made
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
