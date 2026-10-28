import type { ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'

export interface FlutedGlassProps {
  /** What sits behind the glass: a gradient, photo, video or glowing shapes. */
  background: ReactNode
  /** Content in front of the glass (a phone mockup, headline…). */
  children?: ReactNode
  /** Width of each rib in px. */
  rib?: number
  /** Frost strength in px. */
  blur?: number
  className?: string
}

/**
 * Reeded ("fluted") glass: whatever is behind it is broken into soft vertical ribs, the
 * premium backdrop seen behind phone mockups and product shots. Each rib is a strip with its
 * own backdrop blur and a light-to-shadow gradient, so the glass catches light like a real
 * pane. Low-tier devices skip the blur (the costly part) but keep the ribbed highlights.
 * Inspired by the backdrop of @ose.builds' "Kept" app shots.
 */
export function FlutedGlass({ background, children, rib = 28, blur = 10, className = '' }: FlutedGlassProps) {
  const tier = useDeviceTier()
  const frosted = tier !== 'low'

  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      <div className="absolute inset-0 -z-20" aria-hidden>
        {background}
      </div>
      <div
        className="absolute inset-0 -z-10"
        aria-hidden
        style={{
          // One rib = light edge, clear middle, shadow edge, repeated across.
          backgroundImage: `repeating-linear-gradient(90deg, rgb(255 255 255 / .22) 0, rgb(255 255 255 / .04) ${rib * 0.3}px, rgb(0 0 0 / .02) ${rib * 0.65}px, rgb(0 0 0 / .22) ${rib - 1}px, rgb(255 255 255 / .3) ${rib}px)`,
          backdropFilter: frosted ? `blur(${blur}px) saturate(1.3)` : undefined,
          WebkitBackdropFilter: frosted ? `blur(${blur}px) saturate(1.3)` : undefined,
        }}
      />
      {children}
    </div>
  )
}
