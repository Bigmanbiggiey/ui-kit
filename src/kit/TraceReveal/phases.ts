export type TracePhase = 'idle' | 'trace' | 'select' | 'mark'

export interface TraceTimings {
  /** ms the marker takes to draw the outline. */
  trace: number
  /** ms the selection box and handles stay on before the logo appears. */
  select: number
}

export const DEFAULT_TIMINGS: TraceTimings = { trace: 1600, select: 800 }
