import { useMemo, useState } from 'react'
import { seatId, seatTotal, toggleSeat, type SeatRow } from './seats'

export interface SeatPickerProps {
  /** Front row (nearest the screen/stage) first. */
  rows: SeatRow[]
  /** Already-booked seat ids, e.g. ["C7", "C8"]. */
  taken?: string[]
  /** Price per seat for each row tier. */
  prices: Record<string, number>
  /** Seat numbers after which there is an aisle, e.g. [4, 12]. */
  aisles?: number[]
  max?: number
  currency?: string
  /** Label of the screen/stage, e.g. "Screen" or "Stage". */
  stageLabel?: string
  /** Called with the chosen seats and total, e.g. to start an M-Pesa STK push. */
  onCheckout?: (seats: string[], total: number) => void
  accent?: string
  className?: string
}

/**
 * Cinema / event / bus seat selection with a tilted seat map, live total and checkout button.
 * Seats are real toggle buttons with names like "Row C, seat 7, VIP, KES 1,200".
 */
export function SeatPicker({
  rows,
  taken = [],
  prices,
  aisles = [],
  max = 8,
  currency = 'KES',
  stageLabel = 'Screen',
  onCheckout,
  accent = '#e11d48',
  className = '',
}: SeatPickerProps) {
  const [selected, setSelected] = useState<string[]>([])
  const takenSet = useMemo(() => new Set(taken), [taken])
  const total = seatTotal(selected, rows, prices)
  const money = (n: number) => `${currency} ${n.toLocaleString('en-KE')}`

  return (
    <div className={`grid gap-8 lg:grid-cols-[1fr_17rem] ${className}`}>
      <div className="overflow-x-auto">
        <div className="min-w-max [perspective:900px]">
          <div className="mx-auto mb-10 h-2 w-3/4 rounded-[50%] shadow-[0_8px_30px_currentColor]" style={{ background: accent, color: accent }} />
          <p className="-mt-8 mb-6 text-center text-xs tracking-[0.4em] text-current/50 uppercase">{stageLabel}</p>
          <div className="origin-bottom space-y-2 motion-safe:[transform:rotateX(18deg)]" role="group" aria-label="Seat map">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center justify-center gap-1.5">
                <span className="w-5 text-center text-xs text-current/50">{row.label}</span>
                {Array.from({ length: row.seats }, (_, i) => {
                  const n = i + 1
                  const id = seatId(row.label, n)
                  const isTaken = takenSet.has(id)
                  const isSelected = selected.includes(id)
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={isTaken}
                      aria-pressed={isSelected}
                      aria-label={`Row ${row.label}, seat ${n}, ${row.tier}, ${isTaken ? 'taken' : money(prices[row.tier] ?? 0)}`}
                      onClick={() => setSelected((s) => toggleSeat(s, id, takenSet, max))}
                      className={`size-6 rounded-t-lg rounded-b-sm text-[9px] transition md:size-7 ${aisles.includes(n) ? 'mr-4' : ''} ${
                        isTaken
                          ? 'cursor-not-allowed bg-current/10'
                          : isSelected
                            ? 'scale-110 text-white'
                            : `hover:scale-110 ${row.tier === 'vip' ? 'bg-amber-400/80 text-black' : 'bg-current/30'}`
                      }`}
                      style={isSelected ? { background: accent } : undefined}
                    >
                      {isSelected ? n : ''}
                    </button>
                  )
                })}
                <span className="w-5 text-center text-xs text-current/50">{row.label}</span>
              </div>
            ))}
          </div>
          <ul className="mt-8 flex justify-center gap-5 text-xs text-current/70">
            <li className="flex items-center gap-2"><span className="size-3 rounded bg-current/30" />Available</li>
            <li className="flex items-center gap-2"><span className="size-3 rounded bg-amber-400/80" />VIP</li>
            <li className="flex items-center gap-2"><span className="size-3 rounded" style={{ background: accent }} />Yours</li>
            <li className="flex items-center gap-2"><span className="size-3 rounded bg-current/10" />Taken</li>
          </ul>
        </div>
      </div>

      <aside aria-live="polite" className="self-start rounded-2xl border border-current/15 p-5">
        <p className="text-sm text-current/60">Your seats</p>
        <p className="mt-1 min-h-7 text-lg font-semibold">{selected.length ? selected.join(', ') : 'None yet'}</p>
        <p className="mt-4 text-sm text-current/60">Total</p>
        <p className="text-3xl font-bold">{money(total)}</p>
        <button
          type="button"
          disabled={!selected.length}
          onClick={() => onCheckout?.(selected, total)}
          className="mt-5 w-full rounded-full px-4 py-3 text-sm font-semibold text-white transition disabled:opacity-40"
          style={{ background: accent }}
        >
          {selected.length ? `Pay ${money(total)}` : 'Pick your seats'}
        </button>
        <p className="mt-2 text-center text-xs text-current/50">Up to {max} seats per booking</p>
      </aside>
    </div>
  )
}
