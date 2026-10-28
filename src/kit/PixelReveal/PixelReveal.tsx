import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface PixelRevealProps {
  src: string
  alt: string
  /** Block sizes (px) stepped through, from blockiest to sharp. */
  steps?: number[]
  /** Milliseconds per step. */
  stepDuration?: number
  /** Reveal when scrolled into view, or when hovered (re-pixelates on leave). */
  trigger?: 'view' | 'hover'
  aspectRatio?: string
  className?: string
}

const DEFAULT_STEPS = [48, 32, 20, 12, 6, 3]

/**
 * An image that starts as chunky pixels and sharpens into place — a retro reveal for gaming,
 * tech and youth brands (also known as a "pixelate filter"). A canvas over a normal <img>: the
 * real image (with its alt text) is always underneath, so if anything fails you just see the
 * photo. With reduced motion it appears sharp straight away.
 * Inspired by Fancy Components "Pixelate SVG Filter" — done on canvas, as SVG pixelation is
 * unreliable in Safari.
 */
export function PixelReveal({
  src,
  alt,
  steps = DEFAULT_STEPS,
  stepDuration = 110,
  trigger = 'view',
  aspectRatio = '4 / 3',
  className = '',
}: PixelRevealProps) {
  const reducedMotion = usePrefersReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [done, setDone] = useState(false)
  const runRef = useRef<(forward: boolean) => void>(() => {})
  // Compare steps by value so an inline array doesn't restart the effect on every render.
  const stepsKey = steps.join(',')

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !wrap || !ctx || reducedMotion) return
    const blocks = stepsKey.split(',').map(Number)
    const img = new Image()
    img.src = src
    let timer = 0
    let ready = false
    let observer: IntersectionObserver | undefined

    const draw = (block: number) => {
      const w = (canvas.width = wrap.clientWidth)
      const h = (canvas.height = wrap.clientHeight)
      // Draw tiny, then scale up without smoothing: instant pixel art. Uses "cover" cropping.
      const sw = Math.max(1, Math.ceil(w / block))
      const sh = Math.max(1, Math.ceil(h / block))
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
      const cw = w / scale
      const ch = h / scale
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(img, (img.naturalWidth - cw) / 2, (img.naturalHeight - ch) / 2, cw, ch, 0, 0, sw, sh)
      ctx.drawImage(canvas, 0, 0, sw, sh, 0, 0, w, h)
    }

    runRef.current = (forward) => {
      if (!ready) return
      clearTimeout(timer)
      setDone(false)
      const seq = forward ? blocks : [...blocks].reverse()
      let i = 0
      const next = () => {
        draw(seq[i])
        i++
        if (i < seq.length) timer = window.setTimeout(next, stepDuration)
        else if (forward) timer = window.setTimeout(() => setDone(true), stepDuration)
      }
      next()
    }

    img.onload = () => {
      ready = true
      draw(blocks[0])
      if (trigger === 'hover') return
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            runRef.current(true)
            observer?.disconnect()
          }
        },
        { threshold: 0.5 },
      )
      observer.observe(wrap)
    }
    return () => {
      clearTimeout(timer)
      observer?.disconnect()
      img.onload = null
    }
  }, [src, stepsKey, stepDuration, trigger, reducedMotion])

  return (
    <div
      ref={wrapRef}
      onPointerEnter={trigger === 'hover' ? () => runRef.current(true) : undefined}
      onPointerLeave={trigger === 'hover' ? () => runRef.current(false) : undefined}
      className={`relative overflow-hidden ${className}`}
      style={{ aspectRatio }}
    >
      <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
      {!reducedMotion && (
        <canvas ref={canvasRef} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-200 ${done ? 'opacity-0' : 'opacity-100'}`} />
      )}
    </div>
  )
}
