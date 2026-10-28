import { useEffect, useRef, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { bodyWidth, createFish, swim, type Fish } from './fish'

export interface KoiPondProps {
  /** Describes the scene for screen readers. */
  label: string
  /** Fish colours (one fish each); white koi with these as spot colours. */
  colors?: string[]
  water?: [string, string]
  /** Content over the pond (headline, CTA). */
  children?: ReactNode
  className?: string
}

/**
 * A pond of koi that swim on their own and come to follow your cursor; click or tap and they
 * dart toward the ripple. Each fish is a chain of points steered by its head (no sprites, no
 * 3D), drawn on a 2D canvas that only runs while on screen. A calm, memorable hero for spas,
 * restaurants, hotels and wellness brands. Low-tier and reduced-motion devices get a still
 * frame. Inspired by the cursor-following 3D koi in @ose.builds' work, rebuilt in 2D so it runs on any phone.
 */
export function KoiPond({ label, colors = ['#f97316', '#dc2626', '#facc15'], water = ['#0f3d3e', '#06201f'], children, className = '' }: KoiPondProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tier = useDeviceTier()
  const inView = useInView(wrapRef)
  const colorKey = colors.join(',')
  const [deep, shallow] = water

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !wrap || !ctx) return
    const still = tier === 'low'
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    const resize = () => {
      w = wrap.clientWidth
      h = wrap.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const size = Math.max(18, Math.min(w, h) * 0.075)
    const fish: Fish[] = colorKey.split(',').map((c, i) => createFish(w * (0.25 + i * 0.25), h * (0.4 + (i % 2) * 0.2), size * (1 - i * 0.12), c, i + 1))
    const ripples: { x: number; y: number; t: number }[] = []
    let pointer: { x: number; y: number } | null = null
    let dart = 0

    const drawFish = (f: Fish, shadow = false) => {
      const tint = (c: string) => (shadow ? '#000' : c)
      const s = f.spine
      const side = (i: number, dir: 1 | -1) => {
        const a = s[Math.max(0, i - 1)]
        const b = s[Math.min(s.length - 1, i + 1)]
        const ang = Math.atan2(b.y - a.y, b.x - a.x) + (dir * Math.PI) / 2
        const wd = bodyWidth(i, f.size)
        return { x: s[i].x + Math.cos(ang) * wd, y: s[i].y + Math.sin(ang) * wd }
      }
      // Pectoral fins.
      const finAt = (i: number) => {
        const a = s[i]
        const b = s[i + 1]
        const ang = Math.atan2(b.y - a.y, b.x - a.x)
        ctx.fillStyle = tint('rgba(255,255,255,.55)')
        for (const dir of [1, -1]) {
          ctx.beginPath()
          ctx.ellipse(a.x + Math.cos(ang + dir * 1.9) * f.size * 0.45, a.y + Math.sin(ang + dir * 1.9) * f.size * 0.45, f.size * 0.42, f.size * 0.16, ang + dir * 0.9, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      finAt(2)
      // Tail fin follows the last two points.
      const tail = s[s.length - 1]
      const pre = s[s.length - 2]
      const ta = Math.atan2(tail.y - pre.y, tail.x - pre.x)
      ctx.fillStyle = tint('rgba(255,255,255,.6)')
      ctx.beginPath()
      ctx.moveTo(tail.x, tail.y)
      ctx.lineTo(tail.x + Math.cos(ta + 0.5) * f.size * 0.9, tail.y + Math.sin(ta + 0.5) * f.size * 0.9)
      ctx.lineTo(tail.x + Math.cos(ta) * f.size * 0.5, tail.y + Math.sin(ta) * f.size * 0.5)
      ctx.lineTo(tail.x + Math.cos(ta - 0.5) * f.size * 0.9, tail.y + Math.sin(ta - 0.5) * f.size * 0.9)
      ctx.closePath()
      ctx.fill()
      // Body outline: down one side, back up the other.
      ctx.fillStyle = tint('#fbf7ef')
      ctx.beginPath()
      s.forEach((_, i) => {
        const p = side(i, 1)
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })
      for (let i = s.length - 1; i >= 0; i--) {
        const p = side(i, -1)
        ctx.lineTo(p.x, p.y)
      }
      ctx.closePath()
      ctx.fill()
      if (shadow) return
      // Koi patches.
      ctx.save()
      ctx.clip()
      ctx.fillStyle = f.color
      for (const spot of f.spots) {
        const p = s[spot.at]
        const q = side(spot.at, spot.side > 0 ? 1 : -1)
        ctx.beginPath()
        ctx.arc(p.x + (q.x - p.x) * Math.abs(spot.side), p.y + (q.y - p.y) * Math.abs(spot.side), f.size * spot.r * 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    const draw = (dt: number) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7)
      g.addColorStop(0, deep)
      g.addColorStop(1, shallow)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      // Ripples.
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]
        r.t += dt
        if (r.t > 1.6) {
          ripples.splice(i, 1)
          continue
        }
        ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - r.t / 1.6)})`
        ctx.lineWidth = 2
        for (const k of [1, 0.6]) {
          ctx.beginPath()
          ctx.arc(r.x, r.y, r.t * 90 * k, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      // Soft shadows, then fish.
      fish.forEach((f) => {
        ctx.save()
        ctx.translate(6, 10)
        ctx.globalAlpha = 0.22
        drawFish(f, true)
        ctx.restore()
        drawFish(f)
      })
    }

    if (still) {
      for (let i = 0; i < 60; i++) fish.forEach((f) => swim(f, { x: f.spine[0].x + 100, y: f.spine[0].y + 20 * Math.sin(i / 6) }, 1 / 30, false))
      draw(0)
      return
    }
    if (!inView) {
      draw(0)
      return
    }

    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      dart = Math.max(0, dart - dt)
      fish.forEach((f, i) => {
        const head = f.spine[0]
        if (Math.hypot(f.goal.x - head.x, f.goal.y - head.y) < f.size * 2) {
          f.goal = { x: w * (0.1 + Math.random() * 0.8), y: h * (0.15 + Math.random() * 0.7) }
        }
        // Followers trail the leader a little, so they don't all stack on the cursor.
        const target = pointer ? { x: pointer.x - i * f.size * 1.4, y: pointer.y + (i % 2 ? 1 : -1) * i * f.size } : f.goal
        swim(f, target, dt, !!pointer && (dart > 0 || i === 0))
      })
      draw(dt)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    const local = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') pointer = local(e)
    }
    const leave = () => (pointer = null)
    const down = (e: PointerEvent) => {
      pointer = local(e)
      ripples.push({ ...pointer, t: 0 })
      dart = 1.2
    }
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    wrap.addEventListener('pointermove', move)
    wrap.addEventListener('pointerleave', leave)
    wrap.addEventListener('pointerdown', down)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      wrap.removeEventListener('pointermove', move)
      wrap.removeEventListener('pointerleave', leave)
      wrap.removeEventListener('pointerdown', down)
    }
  }, [tier, inView, colorKey, deep, shallow])

  return (
    <div ref={wrapRef} className={`relative isolate overflow-hidden ${className}`}>
      <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 -z-10 h-full w-full" />
      {children}
    </div>
  )
}
