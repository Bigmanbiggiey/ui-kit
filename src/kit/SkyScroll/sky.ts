const hex = (c: string) => {
  const h = c.replace('#', '')
  const full = h.length === 3 ? [...h].map((x) => x + x).join('') : h
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
}

/** Mixes two #rrggbb colours; t = 0 → a, 1 → b. */
export function mixHex(a: string, b: string, t: number): string {
  const [x, y] = [hex(a), hex(b)]
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`
}

/**
 * Where the scroll is between steps: `index` of the step on screen and `blend` (0..1) toward
 * the next one, so colours glide while the copy switches at the halfway point.
 */
export function skyAt(progress: number, steps: number): { index: number; next: number; blend: number } {
  const pos = Math.min(steps - 1, Math.max(0, progress * (steps - 1)))
  const index = Math.floor(pos)
  return { index, next: Math.min(steps - 1, index + 1), blend: pos - index }
}
