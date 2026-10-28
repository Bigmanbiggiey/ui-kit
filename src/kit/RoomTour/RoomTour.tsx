import { useState, type ReactNode } from 'react'

export interface TourRoom {
  id: string
  label: string
  image: string
  alt: string
  /** Where this room is on the floor plan, in the plan's viewBox units. */
  at: { x: number; y: number }
  note?: string
}

export interface RoomTourProps {
  rooms: TourRoom[]
  /** SVG content of the floor plan (walls, room outlines). */
  plan: ReactNode
  planViewBox: string
  accent?: string
  className?: string
}

/**
 * Walk a home room by room, with a floor-plan minimap showing where you are (the house
 * walkthrough style). Photos cross-fade with a slow zoom; jump by tapping the map, the room
 * list, or the arrows.
 */
export function RoomTour({ rooms, plan, planViewBox, accent = '#f59e0b', className = '' }: RoomTourProps) {
  const [index, setIndex] = useState(0)
  const room = rooms[index]
  const go = (i: number) => setIndex((i + rooms.length) % rooms.length)

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Room tour" className={`relative overflow-hidden rounded-2xl bg-black ${className}`}>
      <div className="relative aspect-[16/10] w-full">
        {rooms.map((r, i) => (
          <img
            key={r.id}
            src={r.image}
            alt={i === index ? r.alt : ''}
            aria-hidden={i !== index}
            className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-[opacity,scale] motion-safe:duration-[1200ms] ${
              i === index ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent" />

        <div aria-live="polite" className="absolute bottom-5 left-5 max-w-sm text-white">
          <p className="text-sm text-white/70">
            {index + 1} / {rooms.length}
          </p>
          <p className="font-serif text-3xl md:text-4xl">{room.label}</p>
          {room.note && <p className="mt-1 text-white/80">{room.note}</p>}
        </div>

        <svg viewBox={planViewBox} className="absolute top-4 right-4 w-28 rounded-xl bg-white/90 p-2 text-neutral-800 shadow-xl md:w-44" aria-label="Floor plan">
          {plan}
          {rooms.map((r, i) => (
            <g key={r.id}>
              {i === index && (
                <circle cx={r.at.x} cy={r.at.y} r={14} fill={accent} opacity={0.35} className="motion-safe:animate-ping [transform-box:fill-box] [transform-origin:center]" />
              )}
              <circle
                cx={r.at.x}
                cy={r.at.y}
                r={i === index ? 7 : 5}
                fill={i === index ? accent : '#525252'}
                role="button"
                tabIndex={0}
                aria-label={`Go to ${r.label}`}
                className="cursor-pointer outline-none focus-visible:stroke-black focus-visible:stroke-2"
                onClick={() => go(i)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go(i))}
              />
            </g>
          ))}
        </svg>

        <button type="button" onClick={() => go(index - 1)} aria-label="Previous room" className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black shadow">
          ←
        </button>
        <button type="button" onClick={() => go(index + 1)} aria-label="Next room" className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black shadow">
          →
        </button>
      </div>
    </div>
  )
}
