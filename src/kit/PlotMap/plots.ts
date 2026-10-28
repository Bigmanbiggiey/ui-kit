export type PlotStatus = 'available' | 'reserved' | 'sold'

export interface Plot {
  id: string
  /** Shown on the map and to screen readers, e.g. "A12". */
  label: string
  /** SVG polygon points in the map's viewBox, e.g. "100,100 200,100 200,180 100,180". */
  points: string
  status: PlotStatus
  size?: string
  price?: string
}

export function parsePoints(points: string): [number, number][] {
  const nums = points.trim().split(/[\s,]+/).map(Number)
  const pairs: [number, number][] = []
  for (let i = 0; i + 1 < nums.length; i += 2) pairs.push([nums[i], nums[i + 1]])
  return pairs
}

/** Average of the polygon's corners — good enough to place a label on a plot. */
export function centroid(points: string): [number, number] {
  const pairs = parsePoints(points)
  if (!pairs.length) return [0, 0]
  const sum = pairs.reduce(([sx, sy], [x, y]) => [sx + x, sy + y], [0, 0])
  return [sum[0] / pairs.length, sum[1] / pairs.length]
}

export function countByStatus(plots: Plot[]): Record<PlotStatus | 'all', number> {
  const counts = { all: plots.length, available: 0, reserved: 0, sold: 0 }
  for (const p of plots) counts[p.status]++
  return counts
}

/** Lays out a simple grid of rectangular plots — handy for demos and quick estate maps. */
export function gridPlots(
  rows: number,
  cols: number,
  { x = 0, y = 0, width = 100, height = 80, gap = 8, prefix = '' } = {},
): Pick<Plot, 'id' | 'label' | 'points'>[] {
  const plots = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = x + c * (width + gap)
      const py = y + r * (height + gap)
      const label = `${prefix}${r * cols + c + 1}`
      plots.push({
        id: label,
        label,
        points: `${px},${py} ${px + width},${py} ${px + width},${py + height} ${px},${py + height}`,
      })
    }
  }
  return plots
}
