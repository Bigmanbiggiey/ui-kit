/** A fish is a chain of points: the head steers, every other point follows at a fixed spacing. */
export interface Fish {
  spine: { x: number; y: number }[]
  angle: number
  speed: number
  /** Wander target when there's no pointer to chase. */
  goal: { x: number; y: number }
  /** Body length scale. */
  size: number
  color: string
  spots: { at: number; side: number; r: number }[]
}

export const SEGMENTS = 12

/** Body half-width at spine index i (fat behind the head, thin at the tail). */
export function bodyWidth(i: number, size: number): number {
  const t = i / (SEGMENTS - 1)
  return size * (0.72 * Math.sin(Math.PI * (0.15 + 0.8 * t)) * (1 - 0.45 * t) + 0.04)
}

export function createFish(x: number, y: number, size: number, color: string, seed: number): Fish {
  const rnd = (n: number) => ((Math.sin(seed * 999 + n * 77.7) * 10000) % 1 + 1) % 1
  return {
    spine: Array.from({ length: SEGMENTS }, (_, i) => ({ x: x - i * size * 0.32, y })),
    angle: 0,
    speed: 0,
    goal: { x, y },
    size,
    color,
    spots: Array.from({ length: 4 }, (_, i) => ({ at: 1 + Math.floor(rnd(i) * 7), side: rnd(i + 9) - 0.5, r: 0.25 + rnd(i + 19) * 0.25 })),
  }
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/** Steers the head toward `target` with a limited turn rate, then drags the body along. */
export function swim(f: Fish, target: { x: number; y: number }, dt: number, eager: boolean) {
  const head = f.spine[0]
  const want = Math.atan2(target.y - head.y, target.x - head.x)
  const dist = Math.hypot(target.x - head.x, target.y - head.y)
  const turn = (eager ? 4 : 1.8) * dt
  f.angle += Math.max(-turn, Math.min(turn, wrapAngle(want - f.angle)))
  // Slow down near the target so the fish circles instead of jittering on it.
  const cruise = (eager ? 4.5 : 1.6) * f.size * Math.min(1, dist / (f.size * 4))
  f.speed += (cruise - f.speed) * Math.min(1, dt * 2)
  head.x += Math.cos(f.angle) * f.speed * dt
  head.y += Math.sin(f.angle) * f.speed * dt
  const gap = f.size * 0.32
  for (let i = 1; i < f.spine.length; i++) {
    const a = f.spine[i - 1]
    const b = f.spine[i]
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
    b.x = a.x + ((b.x - a.x) / d) * gap
    b.y = a.y + ((b.y - a.y) / d) * gap
  }
}
