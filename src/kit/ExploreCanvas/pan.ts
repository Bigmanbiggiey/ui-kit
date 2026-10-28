/** Keeps the world covering the viewport: pan offsets are clamped so you can't drag into the void. */
export function clampPan(x: number, y: number, view: { w: number; h: number }, world: { w: number; h: number }) {
  const minX = Math.min(0, view.w - world.w)
  const minY = Math.min(0, view.h - world.h)
  return { x: Math.max(minX, Math.min(0, x)), y: Math.max(minY, Math.min(0, y)) }
}

/** The pan that puts a world point in the middle of the viewport. */
export function centreOn(px: number, py: number, view: { w: number; h: number }, world: { w: number; h: number }) {
  return clampPan(view.w / 2 - px, view.h / 2 - py, view, world)
}
