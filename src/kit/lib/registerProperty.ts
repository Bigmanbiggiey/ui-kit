const registered = new Set<string>()

/**
 * Registers a typed CSS custom property (`@property`) once, so it can be transitioned — e.g. the
 * size of a mask gradient. Safe to call repeatedly and in browsers without support (the
 * effect then jumps instead of animating).
 */
export function registerProperty(name: string, syntax: string, initialValue: string, inherits = true) {
  if (registered.has(name) || typeof CSS === 'undefined' || !('registerProperty' in CSS)) return
  registered.add(name)
  try {
    CSS.registerProperty({ name, syntax, inherits, initialValue })
  } catch {
    // Already registered (e.g. by hot reload) — fine.
  }
}
