import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { defaultSelection, quoteSummary, quoteTotal, toggleOption, type QuoteGroup, type QuoteSelection } from './quote'

export interface InstantQuoteProps {
  title: string
  groups: QuoteGroup[]
  /** Builds the booking link from the summary text, e.g. `(s) => whatsappHref(phone, s)`. */
  bookHref: (summary: string) => string
  bookLabel?: string
  currency?: string
  locale?: string
  /** Small print under the total, e.g. "Final price confirmed on inspection." */
  footnote?: ReactNode
  className?: string
}

/**
 * The booking widget from premium service-business sites (detailers, cleaners, salons,
 * movers): pick a vehicle size, a package and add-ons and the price updates live, then one tap
 * books on WhatsApp with the whole order already typed out. Real radio buttons and checkboxes,
 * so it works with a keyboard and screen readers, and the total is announced politely. Inspired by
 * @hamzahbuilds' car-detailing sites.
 */
export function InstantQuote({ title, groups, bookHref, bookLabel = 'Book on WhatsApp', currency = 'KES', locale = 'en-KE', footnote, className = '' }: InstantQuoteProps) {
  const [selection, setSelection] = useState<QuoteSelection>(() => defaultSelection(groups))
  const total = quoteTotal(groups, selection)
  const money = (n: number) => `${currency} ${n.toLocaleString(locale)}`
  const summary = quoteSummary(groups, selection, money)

  return (
    <div className={`grid gap-6 rounded-3xl border border-white/10 bg-white/[0.04] p-5 md:grid-cols-[1fr_16rem] md:p-8 ${className}`}>
      <div className="space-y-6">
        <h3 className="text-2xl font-black tracking-tight">{title}</h3>
        {groups.map((g) => (
          <fieldset key={g.id}>
            <legend className="mb-2 text-sm font-semibold tracking-wider text-white/60 uppercase">{g.label}</legend>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-2">
              {g.options.map((o) => {
                const checked = selection[g.id]?.includes(o.id) ?? false
                return (
                  <label
                    key={o.id}
                    className={`relative cursor-pointer rounded-2xl border p-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white ${
                      checked ? 'border-current bg-current/10' : 'border-white/15 hover:border-white/40'
                    }`}
                    style={checked ? { color: 'var(--quote-accent, #ef4444)' } : undefined}
                  >
                    <input
                      type={g.pick === 'one' ? 'radio' : 'checkbox'}
                      name={g.id}
                      value={o.id}
                      checked={checked}
                      onChange={() => setSelection((s) => toggleOption(groups, s, g.id, o.id))}
                      className="sr-only"
                    />
                    <span className="block font-semibold text-white">{o.label}</span>
                    <span className="mt-0.5 block text-xs text-white/60">
                      {o.price ? `${g.pick === 'many' ? '+ ' : ''}${money(o.price)}` : o.multiplier && o.multiplier !== 1 ? `× ${o.multiplier}` : (o.note ?? '')}
                      {o.price && o.note ? ` · ${o.note}` : ''}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <aside className="flex flex-col justify-between gap-4 rounded-2xl bg-black/40 p-5 md:sticky md:top-24 md:self-start">
        <div>
          <p className="text-sm text-white/60">Your estimate</p>
          <p className="mt-1 text-4xl font-black tabular-nums" aria-live="polite">
            <AnimatedMoney value={total} format={money} />
          </p>
          <ul className="mt-3 space-y-1 text-sm text-white/70">
            {summary
              .split('\n')
              .slice(0, -1)
              .map((line) => (
                <li key={line}>{line}</li>
              ))}
          </ul>
        </div>
        <a
          href={bookHref(summary)}
          target="_blank"
          rel="noreferrer"
          className="rounded-full px-5 py-3 text-center font-semibold text-white"
          style={{ background: 'var(--quote-accent, #ef4444)' }}
        >
          {bookLabel}
        </a>
        {footnote && <p className="text-xs text-white/50">{footnote}</p>}
      </aside>
    </div>
  )
}

/** Rolls quickly from the old total to the new one; screen readers get the final value only. */
function AnimatedMoney({ value, format }: { value: number; format: (n: number) => string }) {
  const reducedMotion = usePrefersReducedMotion()
  const [rolling, setRolling] = useState(value)
  const from = useRef(value)

  useEffect(() => {
    const start = from.current
    from.current = value
    if (reducedMotion || start === value) return
    let frame = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 400)
      setRolling(Math.round(start + (value - start) * (1 - (1 - p) ** 3)))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, reducedMotion])

  return (
    <>
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden>{format(reducedMotion ? value : rolling)}</span>
    </>
  )
}
