import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { RouteMap } from './RouteMap'
import type { GlobeCity, GlobeRoute } from './types'

const RouteGlobeScene = lazy(() => import('./RouteGlobeScene'))

export interface RouteGlobeProps {
  cities: GlobeCity[]
  /** Pairs of city names. Each route gets an arc with a travelling pulse. */
  routes: GlobeRoute[]
  /** City (by name) turned toward the viewer at start. Defaults to the first city. */
  focus?: string
  accent?: string
  autoRotate?: boolean
  /** Describes the network for screen readers, e.g. "Routes from Nairobi to …". */
  label: string
  className?: string
  /** Headline/CTA layered over the globe. */
  children?: ReactNode
}

class GlobeBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * Dotted 3D globe with shipping/flight routes (the "Every leg of the journey" logistics hero).
 * Low-tier devices, and devices where WebGL fails, get a flat 2D route map instead.
 */
export function RouteGlobe({
  cities,
  routes,
  focus,
  accent = '#38bdf8',
  autoRotate = true,
  label,
  className = '',
  children,
}: RouteGlobeProps) {
  const tier = useDeviceTier()
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, '200px')
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!inView || armed || tier === 'low') return
    const id = setTimeout(() => setArmed(true), 200)
    return () => clearTimeout(id)
  }, [inView, armed, tier])

  const flat = <RouteMap cities={cities} routes={routes} accent={accent} className="h-full w-full" />
  const focusCity = cities.find((c) => c.name === focus) ?? cities[0]

  return (
    <section ref={ref} className={`relative isolate overflow-hidden ${className}`}>
      <div role="img" aria-label={label} className="absolute inset-0 -z-10">
        {armed && tier !== 'low' ? (
          <GlobeBoundary fallback={flat}>
            <Suspense fallback={null}>
              <RouteGlobeScene
                cities={cities}
                routes={routes}
                focus={focusCity}
                accent={accent}
                autoRotate={autoRotate}
                highQuality={tier === 'high'}
                active={inView}
              />
            </Suspense>
          </GlobeBoundary>
        ) : tier === 'low' ? (
          flat
        ) : null}
      </div>
      {children}
    </section>
  )
}
