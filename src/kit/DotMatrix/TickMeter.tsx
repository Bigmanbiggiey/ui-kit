import { useRef } from 'react'
import { useInView } from '../hooks/useInView'

export interface TickMeterProps {
  value: number
  max: number
  /** Accessible name, e.g. "Budget used this month". */
  label: string
  /** Text for screen readers, e.g. "KES 8,200 of 12,000 spent". */
  valueText?: string
  /** Small captions under each end. */
  startCaption?: string
  endCaption?: string
  ticks?: number
  color?: string
  className?: string
}

/**
 * A progress meter made of thin vertical ticks that fill left to right when it scrolls into
 * view, with a taller tick every fifth step — the instrument-panel look of modern fintech
 * dashboards (budget used, trip saved, plan progress). A real role="meter" for screen readers.
 * Inspired by @ose.builds' "Kept" budgeting app.
 */
export function TickMeter({ value, max, label, valueText, startCaption, endCaption, ticks = 48, color = 'currentColor', className = '' }: TickMeterProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  const lit = Math.round(ratio * ticks)

  return (
    <div className={className}>
      <div
        ref={ref}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        className="flex h-6 items-end justify-between gap-px"
      >
        {Array.from({ length: ticks }, (_, i) => (
          <span
            key={i}
            className="w-0.5 rounded-full transition-opacity duration-300 motion-reduce:transition-none"
            style={{
              height: i % 5 === 0 ? '100%' : '60%',
              background: color,
              opacity: inView && i < lit ? 1 : 0.18,
              transitionDelay: inView ? `${i * 14}ms` : '0ms',
            }}
          />
        ))}
      </div>
      {(startCaption || endCaption) && (
        <div className="mt-1.5 flex justify-between text-xs opacity-60">
          <span>{startCaption}</span>
          <span>{endCaption}</span>
        </div>
      )}
    </div>
  )
}
