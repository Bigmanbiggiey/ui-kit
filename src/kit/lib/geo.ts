const DEG = Math.PI / 180

/**
 * Point on a sphere of radius `r` for a latitude/longitude (three.js axes, y up).
 * Longitude -90° faces the camera (+z) when the globe is unrotated.
 */
export function latLngToVector3(lat: number, lng: number, r = 1): [number, number, number] {
  const phi = (90 - lat) * DEG
  const theta = (lng + 180) * DEG
  return [-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)]
}

/** Globe rotation (radians, [x, y]) that turns a location to face the camera. */
export function focusRotation(lat: number, lng: number): [number, number] {
  return [lat * DEG, -(lng + 90) * DEG]
}

/** Equirectangular projection into a `width` × `height` box (for the flat 2D map). */
export function equirect(lat: number, lng: number, width: number, height: number): [number, number] {
  return [((lng + 180) / 360) * width, ((90 - lat) / 180) * height]
}
