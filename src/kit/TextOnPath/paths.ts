/** Ready-made curves for TextOnPath, in a 1000 × 300 box. */
export const CURVES = {
  wave: 'M0 150 C 125 50, 250 50, 375 150 S 625 250, 750 150 S 1000 50, 1125 150',
  arc: 'M60 260 Q 500 -40 940 260',
  smile: 'M60 60 Q 500 360 940 60',
  circle: 'M500 150 m -130 0 a 130 130 0 1 1 260 0 a 130 130 0 1 1 -260 0',
} as const

export type CurveName = keyof typeof CURVES
