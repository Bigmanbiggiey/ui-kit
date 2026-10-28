export interface SeatRow {
  /** Row letter, e.g. "A". */
  label: string
  seats: number
  /** Price tier for the row, e.g. "standard" or "vip". */
  tier: string
}

export const seatId = (row: string, n: number) => `${row}${n}`

/**
 * Toggles a seat in the selection. Taken seats can't be chosen, and once `max` seats are picked
 * the oldest pick is dropped so the user never gets stuck.
 */
export function toggleSeat(selected: string[], id: string, taken: ReadonlySet<string>, max: number): string[] {
  if (taken.has(id)) return selected
  if (selected.includes(id)) return selected.filter((s) => s !== id)
  const next = [...selected, id]
  return next.length > max ? next.slice(next.length - max) : next
}

export function seatTotal(selected: string[], rows: SeatRow[], prices: Record<string, number>): number {
  const tierOf = new Map(rows.map((r) => [r.label, r.tier]))
  return selected.reduce((sum, id) => sum + (prices[tierOf.get(id.replace(/\d+$/, '')) ?? ''] ?? 0), 0)
}
