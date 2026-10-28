import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

// three.js is ~600 KB; it only downloads when a capable device scrolls the hero into view.
const Product3DScene = lazy(() => import('./Product3DScene'))

export interface Product3DHeroProps {
  /**
   * glTF/GLB model exported from Blender (compress with Draco or Meshopt).
   * Leave empty to show the built-in placeholder can while designing.
   */
  modelUrl?: string
  /** Shown on low-tier devices, while the 3D loads, and if WebGL fails. Usually an <img>. */
  fallback: ReactNode
  /** Brand colour used for the rim light and placeholder model. */
  accent?: string
  autoRotate?: boolean
  /** Where to fetch the Draco decoder. Defaults to Google's CDN; self-host for offline/privacy. */
  dracoDecoderPath?: string
  className?: string
  /** Positions the 3D stage inside the hero, e.g. `absolute inset-y-0 right-0 w-1/2`. */
  stageClassName?: string
  /** Headline, copy and CTA rendered above the 3D stage. */
  children?: ReactNode
}

/** If the model 404s or WebGL crashes, show the fallback instead of a blank hero. */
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
 * Hero with a single interactive 3D product (the "can on a pedestal" style).
 * - low tier: fallback image only, three.js never downloads
 * - mid tier: 3D at 1x pixel density without antialiasing
 * - high tier: 3D at up to 2x pixel density
 * Rendering pauses whenever the hero is off screen.
 */
export function Product3DHero({
  modelUrl,
  fallback,
  accent = '#c8a24a',
  autoRotate = true,
  dracoDecoderPath,
  className = '',
  stageClassName = 'absolute inset-0',
  children,
}: Product3DHeroProps) {
  const tier = useDeviceTier()
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, '200px')
  const [armed, setArmed] = useState(false)

  // Wait until the hero is near the screen and the browser is idle, so the headline and
  // CTA are interactive before any 3D work starts.
  useEffect(() => {
    if (!inView || armed || tier === 'low') return
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(() => setArmed(true), { timeout: 1500 })
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(() => setArmed(true), 300)
    return () => clearTimeout(id)
  }, [inView, armed, tier])

  const show3D = armed && tier !== 'low'

  return (
    <section ref={ref} className={`relative isolate overflow-hidden ${className}`}>
      <div className={`-z-10 ${stageClassName}`}>
        {show3D ? (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <Product3DScene
                modelUrl={modelUrl}
                accent={accent}
                autoRotate={autoRotate}
                highQuality={tier === 'high'}
                active={inView}
                dracoDecoderPath={dracoDecoderPath}
              />
            </Suspense>
          </SceneBoundary>
        ) : (
          fallback
        )}
      </div>
      {children}
    </section>
  )
}
