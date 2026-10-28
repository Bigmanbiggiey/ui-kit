import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export interface CoverflowProps<T> {
  items: T[]
  /** Renders one card. Keep cards the same size. */
  renderItem: (item: T, active: boolean) => ReactNode
  /** Accessible name of each slide, e.g. the passenger or product name. */
  itemLabel: (item: T) => string
  /** Accessible name for the carousel. */
  label: string
  initialIndex?: number
  onChange?: (item: T, index: number) => void
  className?: string
}

/**
 * Coverflow carousel: the current card faces you, neighbours fan out at an angle (the
 * boarding-pass "shipping queue" style). Arrow buttons, keyboard arrows and swipe all work.
 */
export function Coverflow<T>({
  items,
  renderItem,
  itemLabel,
  label,
  initialIndex = 0,
  onChange,
  className = '',
}: CoverflowProps<T>) {
  const [index, setIndex] = useState(initialIndex)
  const dragStart = useRef<number | null>(null)

  const go = (next: number) => {
    const i = Math.max(0, Math.min(items.length - 1, next))
    if (i === index) return
    setIndex(i)
    onChange?.(items[i], i)
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(index + 1)
    if (e.key === 'ArrowLeft') go(index - 1)
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKey}
      className={`relative outline-none focus-visible:ring-2 focus-visible:ring-current/40 ${className}`}
    >
      <div
        className="relative h-[22rem] touch-pan-y overflow-hidden [perspective:1100px]"
        onPointerDown={(e) => (dragStart.current = e.clientX)}
        onPointerUp={(e) => {
          if (dragStart.current === null) return
          const dx = e.clientX - dragStart.current
          dragStart.current = null
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
        }}
      >
        {items.map((item, i) => {
          const offset = i - index
          const abs = Math.abs(offset)
          const active = offset === 0
          return (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}: ${itemLabel(item)}`}
              aria-hidden={!active}
              onClick={() => go(i)}
              className="absolute top-1/2 left-1/2 w-72 cursor-pointer select-none motion-safe:transition-[transform,opacity] motion-safe:duration-500 motion-safe:ease-out"
              style={{
                transform: `translate(-50%, -50%) translateX(${offset * 42 + Math.sign(offset) * 40}%) translateZ(${-abs * 140}px) rotateY(${-Math.sign(offset) * Math.min(abs, 1) * 50}deg)`,
                zIndex: 100 - abs,
                opacity: abs > 3 ? 0 : 1 - abs * 0.15,
                pointerEvents: abs > 3 ? 'none' : undefined,
              }}
            >
              {renderItem(item, active)}
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex items-center justify-center gap-4">
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous" className="grid size-10 place-items-center rounded-full border border-current/20 disabled:opacity-30">
          ←
        </button>
        <span aria-live="polite" className="min-w-16 text-center text-sm tabular-nums text-current/70">
          {index + 1} / {items.length}
        </span>
        <button type="button" onClick={() => go(index + 1)} disabled={index === items.length - 1} aria-label="Next" className="grid size-10 place-items-center rounded-full border border-current/20 disabled:opacity-30">
          →
        </button>
      </div>
    </div>
  )
}
