/**
 * Finds where movement happened between two greyscale frames: the centre of all pixels whose
 * brightness changed by more than `threshold`. Returns null when too little moved.
 * x/y are 0..1 of the frame. Cheap enough for a 64×48 frame every animation frame.
 */
export function motionCentroid(prev: Uint8ClampedArray, next: Uint8ClampedArray, width: number, height: number, threshold = 32, minPixels = 12): { x: number; y: number; amount: number } | null {
  let sx = 0
  let sy = 0
  let n = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      if (Math.abs(next[i] - prev[i]) > threshold) {
        sx += x
        sy += y
        n++
      }
    }
  }
  if (n < minPixels) return null
  return { x: sx / n / (width - 1), y: sy / n / (height - 1), amount: n / (width * height) }
}

/** RGBA → one byte of luminance per pixel. */
export function toGrey(rgba: Uint8ClampedArray, out: Uint8ClampedArray) {
  for (let i = 0, j = 0; i < rgba.length; i += 4, j++) out[j] = (rgba[i] * 77 + rgba[i + 1] * 150 + rgba[i + 2] * 29) >> 8
  return out
}
