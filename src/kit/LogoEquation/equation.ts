/** How many ingredients are lit `elapsed` ms after playing starts; `count` means the result shows. */
export function equationStep(elapsed: number, count: number, stepMs: number) {
  if (elapsed < 0) return -1
  return Math.min(count, Math.floor(elapsed / stepMs))
}
