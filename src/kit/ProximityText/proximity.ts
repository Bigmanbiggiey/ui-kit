/** 0..1: how strongly a letter at distance `d` reacts (smooth falloff to 0 at the radius). */
export function proximity(d: number, radius: number): number {
  if (d >= radius) return 0
  const x = 1 - d / radius
  return x * x * (3 - 2 * x)
}

/** font-variation-settings between `from` (k = 0) and `to` (k = 1). */
export function variationAt(from: Record<string, number>, to: Record<string, number>, k: number): string {
  return Object.keys(to)
    .map((axis) => {
      const a = from[axis] ?? to[axis]
      return `'${axis}' ${Math.round(a + (to[axis] - a) * k)}`
    })
    .join(', ')
}
