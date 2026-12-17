export interface ChallengeProgress {
  done: number
  total: number
  percent: number
  /** The first day without an entry, or null when the challenge is finished. */
  next: number | null
}

/** Progress of an "N days, N logos" series from the days already posted (1-based day numbers). */
export function challengeProgress(days: number[], total: number): ChallengeProgress {
  const posted = new Set(days.filter((d) => d >= 1 && d <= total))
  let next: number | null = null
  for (let d = 1; d <= total; d++) {
    if (!posted.has(d)) {
      next = d
      break
    }
  }
  return { done: posted.size, total, percent: total ? Math.round((posted.size / total) * 100) : 0, next }
}
