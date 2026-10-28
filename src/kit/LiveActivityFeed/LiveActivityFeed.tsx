import { useEffect, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface Activity {
  id: string
  icon?: ReactNode
  title: string
  detail?: string
  /** e.g. "2 min ago". */
  time?: string
}

export interface LiveActivityFeedProps {
  /** Real recent activity (orders, bookings, sign-ups) — never invent these for a live site. */
  items: Activity[]
  /** How many cards are visible at once. */
  visible?: number
  /** Seconds between new items appearing. */
  interval?: number
  /** Accessible name, e.g. "Recent orders". */
  label: string
  className?: string
}

/**
 * A stack of notification cards where new activity slides in on top ("Wanjiru booked a
 * braid — 2 min ago"). Social proof for shops, salons and booking sites. New items are not
 * announced (to avoid chatter), there is a pause button, and with reduced motion the list is
 * static. Inspired by Magic UI "Animated List".
 */
export function LiveActivityFeed({ items, visible = 4, interval = 2.5, label, className = '' }: LiveActivityFeedProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [count, setCount] = useState(reducedMotion ? visible : 1)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reducedMotion || paused) return
    const id = setInterval(() => setCount((c) => c + 1), interval * 1000)
    return () => clearInterval(id)
  }, [reducedMotion, paused, interval])

  // Newest first; loop through the items so the demo keeps moving.
  const shown = Array.from({ length: Math.min(count, visible) }, (_, k) => {
    const n = count - 1 - k
    return { item: items[n % items.length], key: n }
  })

  return (
    <div className={className}>
      <ul aria-label={label} className="flex flex-col gap-3">
        {shown.map(({ item, key }, k) => (
          <li
            key={key}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur motion-safe:animate-[feed-in_.5s_cubic-bezier(.2,.8,.2,1)]"
            style={{ opacity: 1 - k * (0.5 / visible) }}
          >
            {item.icon && <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-lg">{item.icon}</span>}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{item.title}</span>
              {item.detail && <span className="block truncate text-sm text-current/60">{item.detail}</span>}
            </span>
            {item.time && <span className="shrink-0 text-xs text-current/50">{item.time}</span>}
          </li>
        ))}
      </ul>
      {!reducedMotion && (
        <button type="button" onClick={() => setPaused((p) => !p)} className="mt-3 text-xs text-current/60 underline-offset-2 hover:underline">
          {paused ? 'Resume live feed' : 'Pause live feed'}
        </button>
      )}
      <style>{'@keyframes feed-in{from{opacity:0;translate:0 -12px;scale:.96}}'}</style>
    </div>
  )
}
