import { useCallback, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface ScrollSequenceProps {
  /** Number of frames in the sequence (e.g. 60–120 frames rendered from Blender). */
  frameCount: number
  /** URL for frame `index` (0-based), e.g. `i => `/burger/${String(i + 1).padStart(3, '0')}.webp``. */
  frameUrl: (index: number) => string
  /** Describes the sequence for screen readers. */
  alt: string
  /** Still image for low-tier devices. Defaults to the last frame (the "finished" state). */
  poster?: string
  /** How many screen-heights of scrolling the sequence lasts. */
  scrollLength?: number
  fit?: 'cover' | 'contain'
  className?: string
  /**
   * Overlay content (headline, CTA). The section exposes `--progress` (0..1) as a CSS
   * variable, so overlays can animate without re-rendering, e.g.
   * `style={{ opacity: 'calc(1 - var(--progress) * 3)' }}`.
   */
  children?: ReactNode
}

function drawFitted(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  fit: 'cover' | 'contain',
) {
  const scale = (fit === 'cover' ? Math.max : Math.min)(width / img.naturalWidth, height / img.naturalHeight)
  const w = img.naturalWidth * scale
  const h = img.naturalHeight * scale
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h)
}

/**
 * Plays an image sequence as the user scrolls (the "exploding burger" effect).
 * Cheaper and more reliable than real-time 3D: frames are plain images drawn to a canvas.
 * Scrolling stays native; low-tier devices get a single still image instead.
 */
export function ScrollSequence({
  frameCount,
  frameUrl,
  alt,
  poster,
  scrollLength = 3,
  fit = 'cover',
  className = '',
  children,
}: ScrollSequenceProps) {
  const tier = useDeviceTier()
  const isStatic = tier === 'low'
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const framesRef = useRef<HTMLImageElement[]>([])
  const currentRef = useRef(0)
  // frameUrl is usually an inline arrow; keep the latest in a ref so a re-render doesn't
  // restart loading every frame.
  const frameUrlRef = useRef(frameUrl)
  useEffect(() => {
    frameUrlRef.current = frameUrl
  })

  const draw = useCallback(
    (index: number) => {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) return
      // Frames load progressively — fall back to the nearest earlier frame that is ready.
      for (let i = index; i >= 0; i--) {
        const img = framesRef.current[i]
        if (img?.complete && img.naturalWidth) {
          drawFitted(ctx, img, canvas.width, canvas.height, fit)
          return
        }
      }
    },
    [fit],
  )

  // Load frame 0 first so something shows immediately, then the rest in order.
  useEffect(() => {
    if (isStatic) return
    let cancelled = false
    const frames: HTMLImageElement[] = []
    framesRef.current = frames

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image()
        img.decoding = 'async'
        img.onload = img.onerror = () => {
          if (!cancelled && i <= currentRef.current) draw(currentRef.current)
          resolve()
        }
        img.src = frameUrlRef.current(i)
        frames[i] = img
      })

    void (async () => {
      await load(0)
      // Small batches keep the network from being flooded on slow connections.
      for (let start = 1; start < frameCount && !cancelled; start += 6) {
        const batch = []
        for (let i = start; i < Math.min(start + 6, frameCount); i++) batch.push(load(i))
        await Promise.all(batch)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [frameCount, isStatic, draw])

  // Match the canvas buffer to its displayed size. Mid-tier stays at 1x to save GPU.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || isStatic) return
    const dpr = tier === 'high' ? Math.min(window.devicePixelRatio, 2) : 1
    const observer = new ResizeObserver(() => {
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      draw(currentRef.current)
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [tier, isStatic, draw])

  useScrollProgress(
    sectionRef,
    (p) => {
      sectionRef.current?.style.setProperty('--progress', String(p))
      const index = Math.round(p * (frameCount - 1))
      if (index !== currentRef.current) {
        currentRef.current = index
        draw(index)
      }
    },
    { mode: 'sticky', enabled: !isStatic },
  )

  const style = {
    '--progress': isStatic ? 1 : 0,
    height: isStatic ? undefined : `${scrollLength * 100}svh`,
  } as CSSProperties

  return (
    <section ref={sectionRef} style={style} className={`relative ${className}`}>
      <div className={isStatic ? 'relative h-svh' : 'sticky top-0 h-svh overflow-hidden'}>
        {isStatic ? (
          <img
            src={poster ?? frameUrl(frameCount - 1)}
            alt={alt}
            className={`absolute inset-0 h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`}
          />
        ) : (
          <canvas ref={canvasRef} role="img" aria-label={alt} className="absolute inset-0 h-full w-full" />
        )}
        {children && <div className="relative h-full">{children}</div>}
      </div>
    </section>
  )
}
