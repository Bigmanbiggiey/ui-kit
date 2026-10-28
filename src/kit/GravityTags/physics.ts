/** A minimal box physics step for GravityTags: gravity, walls, floor and box–box pushes. */

export interface Body {
  x: number
  y: number
  w: number
  h: number
  vx: number
  vy: number
  /** Held by the pointer: not moved by gravity and not pushed by others. */
  held: boolean
  /** Has fallen into the box; from then on the top edge acts as a ceiling. */
  entered?: boolean
}

const GRAVITY = 2400 // px/s²
const BOUNCE = 0.25
const FLOOR_FRICTION = 0.9
const ITERATIONS = 4
/** Below this speed (px/s) a bounce becomes a resting contact, so piles go still and the loop can sleep. */
const REST = 60

export function step(bodies: Body[], width: number, height: number, dt: number) {
  for (const b of bodies) {
    if (b.held) continue
    b.vy += GRAVITY * dt
    b.x += b.vx * dt
    b.y += b.vy * dt
  }

  for (let it = 0; it < ITERATIONS; it++) {
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) separate(bodies[i], bodies[j])
    }
    for (const b of bodies) contain(b, width, height)
  }
}

function contain(b: Body, width: number, height: number) {
  if (b.x < 0) {
    b.x = 0
    b.vx = Math.abs(b.vx) * BOUNCE
  } else if (b.x + b.w > width) {
    b.x = width - b.w
    b.vx = -Math.abs(b.vx) * BOUNCE
  }
  if (b.y + b.h > height) {
    b.y = height - b.h
    b.vy = Math.abs(b.vy) > REST ? -Math.abs(b.vy) * BOUNCE : 0
    b.vx *= FLOOR_FRICTION
  }
  // Tags start above the box and fall in; once inside, throws bounce off the top instead of
  // flying out of view.
  if (b.y >= 0) b.entered = true
  else if (b.entered) {
    b.y = 0
    b.vy = Math.abs(b.vy) * BOUNCE
  }
}

/** Pushes two overlapping boxes apart along the axis of least overlap. */
export function separate(a: Body, b: Body) {
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
  const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
  if (ox <= 0 || oy <= 0 || (a.held && b.held)) return

  // A held body is immovable; otherwise both move half the way.
  const shareA = a.held ? 0 : b.held ? 1 : 0.5
  const shareB = 1 - shareA

  if (ox < oy) {
    const dir = a.x + a.w / 2 < b.x + b.w / 2 ? -1 : 1
    a.x += dir * ox * shareA
    b.x -= dir * ox * shareB
    const v = (a.vx + b.vx) / 2
    if (!a.held) a.vx = v * 0.6
    if (!b.held) b.vx = v * 0.6
  } else {
    const dir = a.y + a.h / 2 < b.y + b.h / 2 ? -1 : 1
    a.y += dir * oy * shareA
    b.y -= dir * oy * shareB
    const avg = (a.vy + b.vy) / 2
    const v = Math.abs(avg) > REST ? avg : 0
    if (!a.held) {
      a.vy = v * 0.5
      a.vx *= 0.95
    }
    if (!b.held) {
      b.vy = v * 0.5
      b.vx *= 0.95
    }
  }
}

/** True once nothing is moving noticeably — the loop can sleep. */
export function settled(bodies: Body[]) {
  return bodies.every((b) => b.held || (Math.abs(b.vx) < 4 && Math.abs(b.vy) < 4))
}
