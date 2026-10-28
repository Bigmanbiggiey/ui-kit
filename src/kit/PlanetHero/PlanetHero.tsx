import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

// three.js only downloads on capable devices once the hero is near the screen.
const PlanetScene = lazy(() => import('./PlanetScene'))

export interface PlanetMarker {
  id: string
  label: string
  lat: number
  lng: number
  /** Shown in the card when this place is picked. */
  detail?: ReactNode
  color?: string
}

export interface PlanetHeroProps {
  markers: PlanetMarker[]
  /** Shown on low-tier devices, while 3D loads, and if WebGL fails. */
  fallback: ReactNode
  /** Accessible name of the place list, e.g. "Our branches". */
  label: string
  colors?: { sea: string; land: string; trees: string }
  onSelect?: (marker: PlanetMarker) => void
  /** Headline and CTA. */
  children?: ReactNode
  className?: string
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * A tiny low-poly planet you can spin: drag it sideways (vertical swipes still scroll the
 * page), or pick a place from the list and it turns to face you with a little pin and a card.
 * Good for branches, delivery zones, tour destinations or "where our coffee comes from". The
 * place list is real buttons, so it works without the 3D (low tier, keyboard, screen readers).
 * three.js lazy-loads on mid/high devices and pauses off screen. Inspired by the tiny-planet
 * hero of "Messenger" (Awwwards Developer Site of the Year 2025), much simplified.
 */
export function PlanetHero({ markers, fallback, label, colors = { sea: '#2563eb', land: '#65a30d', trees: '#166534' }, onSelect, children, className = '' }: PlanetHeroProps) {
  const tier = useDeviceTier()
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, '200px')
  const [armed, setArmed] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const selected = markers.find((m) => m.id === selectedId)

  // Wait until the hero is near and the browser is idle, so the CTA is usable before 3D work starts.
  useEffect(() => {
    if (!inView || armed || tier === 'low') return
    const id = setTimeout(() => setArmed(true), 300)
    return () => clearTimeout(id)
  }, [inView, armed, tier])

  const pick = (m: PlanetMarker) => {
    setSelectedId(m.id)
    onSelect?.(m)
  }

  return (
    <section ref={ref} className={`relative isolate grid min-h-[85svh] items-center gap-6 overflow-hidden px-4 py-12 md:grid-cols-[1fr_1.2fr] md:px-12 ${className}`}>
      <div className="relative z-10">
        {children}
        <ul aria-label={label} className="mt-6 flex flex-wrap gap-2">
          {markers.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                aria-pressed={m.id === selectedId}
                onClick={() => pick(m)}
                className="rounded-full border border-current/20 px-3 py-1.5 text-sm hover:border-current/50 aria-pressed:bg-white aria-pressed:text-black"
              >
                {m.label}
              </button>
            </li>
          ))}
        </ul>
        <div aria-live="polite" className="mt-4 min-h-24">
          {selected && (
            <div key={selected.id} className="rounded-2xl border border-current/15 bg-black/20 p-4 backdrop-blur motion-safe:animate-[ph-in_.35s_ease-out]">
              <p className="font-semibold">{selected.label}</p>
              {selected.detail && <div className="mt-1 text-sm opacity-80">{selected.detail}</div>}
            </div>
          )}
        </div>
      </div>
      <div className="relative aspect-square w-full max-w-[38rem] justify-self-center [touch-action:pan-y]">
        {armed && tier !== 'low' ? (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <PlanetScene markers={markers} selectedId={selectedId} onPick={pick} colors={colors} active={inView} highQuality={tier === 'high'} />
            </Suspense>
          </SceneBoundary>
        ) : (
          fallback
        )}
      </div>
      <style>{'@keyframes ph-in{from{opacity:0;translate:0 8px}}'}</style>
    </section>
  )
}
