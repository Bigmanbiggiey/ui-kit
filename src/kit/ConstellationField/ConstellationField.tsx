import { useEffect, useRef, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface ConstellationFieldProps {
  /** Dot colour (any CSS colour). */
  color?: string
  /** Dots per 10,000 px² before the tier cap is applied. */
  density?: number
  /** Dots closer than this (px) are joined by a line. */
  linkDistance?: number
  /** Whether dots reach toward the pointer. */
  interactive?: boolean
  className?: string
  /** Foreground content (collage art, headline). */
  children?: ReactNode
}

interface Dot {
  x: number
  y: number
  vx: number
  vy: number
}

const MAX_DOTS = { high: 160, mid: 90, low: 60 } as const

/**
 * Drifting points joined by fine lines that reach toward the pointer — the glowing
 * "constellation" behind a hero. Plain 2D canvas, no WebGL. It only animates while on screen,
 * and low-tier or reduced-motion devices get a single still frame.
 */
export function ConstellationField({
  color = '#ffffff',
  density = 0.9,
  linkDistance = 130,
  interactive = true,
  className = '',
  children,
}: ConstellationFieldProps) {
  const tier = useDeviceTier()
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inView = useInView(sectionRef)
  const animate = tier !== 'low'

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const dpr = tier === 'high' ? Math.min(window.devicePixelRatio, 2) : 1
    const pointer = { x: -9999, y: -9999 }
    let dots: Dot[] = []
    let width = 0
    let height = 0
    let frame = 0

    const seed = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(MAX_DOTS[tier], Math.round(((width * height) / 10000) * density))
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = color
      ctx.strokeStyle = color
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i]
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < linkDistance) {
            ctx.globalAlpha = (1 - d / linkDistance) * 0.35
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
        const dp = Math.hypot(a.x - pointer.x, a.y - pointer.y)
        if (dp < linkDistance * 1.5) {
          ctx.globalAlpha = (1 - dp / (linkDistance * 1.5)) * 0.8
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.stroke()
        }
        ctx.globalAlpha = 0.9
        ctx.beginPath()
        ctx.arc(a.x, a.y, 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    const step = () => {
      for (const d of dots) {
        d.x += d.vx
        d.y += d.vy
        if (d.x < 0 || d.x > width) d.vx *= -1
        if (d.y < 0 || d.y > height) d.vy *= -1
      }
      draw()
      frame = requestAnimationFrame(step)
    }

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      if (!animate) draw()
    }
    const onLeave = () => {
      pointer.x = pointer.y = -9999
      if (!animate) draw()
    }

    const resize = new ResizeObserver(() => {
      seed()
      draw()
    })
    resize.observe(canvas)

    const section = sectionRef.current
    if (interactive && section) {
      section.addEventListener('pointermove', onPointer)
      section.addEventListener('pointerleave', onLeave)
    }
    if (animate && inView) frame = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      section?.removeEventListener('pointermove', onPointer)
      section?.removeEventListener('pointerleave', onLeave)
    }
  }, [tier, animate, inView, color, density, linkDistance, interactive])

  return (
    <section ref={sectionRef} className={`relative isolate overflow-hidden ${className}`}>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 -z-10 h-full w-full" />
      {children}
    </section>
  )
}
