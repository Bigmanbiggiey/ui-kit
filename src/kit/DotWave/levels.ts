/** How many dots each column lights, 0..1, for an idle "breathing" wave at time t (seconds). */
export function idleLevels(columns: number, t: number): number[] {
  return Array.from({ length: columns }, (_, i) => {
    const x = i / Math.max(1, columns - 1)
    const envelope = Math.sin(Math.PI * x) ** 1.5 // quiet edges, loud middle
    const wave = 0.5 + 0.3 * Math.sin(x * 9 - t * 3) + 0.2 * Math.sin(x * 23 + t * 5)
    return Math.max(0.08, envelope * wave)
  })
}
