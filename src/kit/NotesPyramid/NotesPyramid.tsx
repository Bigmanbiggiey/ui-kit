import { useId, useState } from 'react'

export interface PyramidTier {
  id: string
  /** e.g. "Top notes". */
  label: string
  /** The notes or ingredients in this layer. */
  notes: string[]
  /** How long it lasts, e.g. "First 15 minutes" or "6 h+". */
  lasts?: string
  /** Hours this layer is noticeable, for the wear timeline. */
  hours?: number
  color: string
}

export interface NotesPyramidProps {
  /** Top layer first. */
  tiers: PyramidTier[]
  /** Accessible name, e.g. "Notes in Usiku Eau de Parfum". */
  label: string
  /** Show a bar of how each layer wears across the day. */
  showTimeline?: boolean
  className?: string
}

/**
 * A layered breakdown drawn as a pyramid: tap a tier to see what's in it and how long it
 * lasts. Built for fragrance notes (top, heart, base) but it works for anything layered:
 * coffee tasting notes, a skincare routine, a cocktail, a course syllabus. Tiers are toggle
 * buttons and the detail updates politely for screen readers. The optional timeline shows how
 * the layers hand over through the day. Inspired by the scent finder in @ose.builds' Sillage app.
 */
export function NotesPyramid({ tiers, label, showTimeline = true, className = '' }: NotesPyramidProps) {
  const panelId = useId()
  const [activeId, setActiveId] = useState(tiers[0]?.id)
  const active = tiers.find((t) => t.id === activeId) ?? tiers[0]
  const n = tiers.length
  const totalHours = Math.max(...tiers.map((t) => t.hours ?? 0))

  return (
    <div role="group" aria-label={label} className={`grid items-center gap-8 md:grid-cols-2 ${className}`}>
      <div className="mx-auto flex w-full max-w-sm flex-col gap-1.5">
        {tiers.map((t, i) => {
          // Each tier is a trapezoid; together they make one pyramid.
          const top = (i / n) * 50
          const bottom = ((i + 1) / n) * 50
          const on = t.id === active?.id
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              aria-controls={panelId}
              onClick={() => setActiveId(t.id)}
              // clip-path would cut off an outline, so focus shows as a brighter tier with an underlined label.
              className="group relative h-20 transition-[filter,scale] duration-300 outline-none hover:brightness-110 focus-visible:brightness-125"
              style={{
                clipPath: `polygon(${50 - top}% 0, ${50 + top}% 0, ${50 + bottom}% 100%, ${50 - bottom}% 100%)`,
                background: on ? t.color : `color-mix(in oklab, ${t.color} 45%, transparent)`,
                scale: on ? '1.03' : '1',
              }}
            >
              <span className={`text-sm font-semibold underline-offset-4 group-focus-visible:underline ${i === 0 ? 'mt-6 block' : ''}`} style={{ color: on ? '#111' : 'inherit' }}>
                {t.label}
              </span>
            </button>
          )
        })}
      </div>

      <div id={panelId} aria-live="polite">
        {active && (
          <div key={active.id} className="motion-safe:animate-[np-in_.35s_ease-out]">
            <p className="text-sm tracking-widest uppercase opacity-60">{active.label}</p>
            {active.lasts && <p className="mt-1 text-2xl font-semibold">{active.lasts}</p>}
            <ul className="mt-4 flex flex-wrap gap-2">
              {active.notes.map((note) => (
                <li key={note} className="rounded-full px-3 py-1.5 text-sm" style={{ background: `color-mix(in oklab, ${active.color} 25%, transparent)` }}>
                  {note}
                </li>
              ))}
            </ul>
          </div>
        )}

        {showTimeline && totalHours > 0 && (
          <div className="mt-8">
            <p className="text-xs tracking-widest uppercase opacity-60">How it wears</p>
            <div className="mt-2 space-y-1.5" aria-hidden>
              {tiers.map((t) => (
                <div key={t.id} className="h-2 rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${((t.hours ?? 0) / totalHours) * 100}%`, background: t.color, opacity: t.id === active?.id ? 1 : 0.45 }} />
                </div>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-xs opacity-50" aria-hidden>
              <span>On skin</span>
              <span>{totalHours} h</span>
            </div>
          </div>
        )}
      </div>
      <style>{'@keyframes np-in{from{opacity:0;translate:0 8px}}'}</style>
    </div>
  )
}
