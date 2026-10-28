import { useEffect, useRef, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface HelixFieldProps {
  /** Two strand colours. */
  colors?: [string, string]
  /** Rotations per minute. */
  speed?: number
  /** Where the helix sits across the section, 0 (left) to 1 (right). */
  position?: number
  className?: string
  children?: ReactNode
}

/**
 * A glowing, rotating double helix of particles (the "Reach your target audience" DNA hero) —
 * good for health, biotech, data and marketing brands. 2D canvas, pauses off screen, a single
 * still frame on low-tier devices.
 */
export function HelixField({
  colors = ['#22d3ee', '#a855f7'],
  speed = 6,
  position = 0.72,
  className = '',
  children,
}: HelixFieldProps) {
  const tier = useDeviceTier()
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inView = useInView(sectionRef)
  // Compare colours by value so an inline array doesn't restart the animation every render.
  const [colorA, colorB] = colors

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = tier === 'high' ? Math.min(devicePixelRatio, 2) : 1
    const steps = tier === 'high' ? 70 : 44
    let frame = 0
    let w = 0
    let h = 0
    const start = performance.now()

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const phase = ((t - start) / 60000) * speed * Math.PI * 2
      const cx = w * position
      const amp = Math.min(w * 0.12, 140)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < steps; i++) {
        const y = (i / (steps - 1)) * h * 1.2 - h * 0.1
        const a = i * 0.32 + phase
        // Slight diagonal tilt, like the reference.
        const tilt = (y - h / 2) * -0.35
        for (let s = 0; s < 2; s++) {
          const angle = a + s * Math.PI
          const depth = (Math.cos(angle) + 1) / 2 // 0 back, 1 front
          const x = cx + tilt + Math.sin(angle) * amp
          const r = 1.5 + depth * 3.5
          ctx.globalAlpha = 0.25 + depth * 0.75
          ctx.fillStyle = s ? colorB : colorA
          ctx.shadowColor = s ? colorB : colorA
          ctx.shadowBlur = tier === 'high' ? 12 * depth : 0
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fill()
        }
        // Rungs between the strands
        if (i % 3 === 0) {
          ctx.globalAlpha = 0.18
          ctx.strokeStyle = '#ffffff'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(cx + tilt + Math.sin(a) * amp, y)
          ctx.lineTo(cx + tilt + Math.sin(a + Math.PI) * amp, y)
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
      ctx.globalCompositeOperation = 'source-over'
    }

    const loop = (t: number) => {
      draw(t)
      frame = requestAnimationFrame(loop)
    }
    const ro = new ResizeObserver(() => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(performance.now())
    })
    ro.observe(canvas)
    if (tier !== 'low' && inView) frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [tier, inView, colorA, colorB, speed, position])

  return (
    <section ref={sectionRef} className={`relative isolate overflow-hidden ${className}`}>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 -z-10 h-full w-full" />
      {children}
    </section>
  )
}
