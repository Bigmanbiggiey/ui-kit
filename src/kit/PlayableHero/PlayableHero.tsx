import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'

export interface PlayableHeroProps {
  /** Shown after a win (and to anyone who skips the game), e.g. a discount code. */
  reward: ReactNode
  /** Called once when the player sinks the ball. */
  onWin?: () => void
  /** Instruction under the game, e.g. "Drag back and release to putt". */
  hint?: string
  turfColor?: string
  className?: string
  /** Headline over the game. */
  children?: ReactNode
}

interface Ball {
  x: number
  y: number
  vx: number
  vy: number
}

const BALL_R = 10
const HOLE_R = 16

/**
 * A tiny playable hero: drag back from the ball and release to putt it into the hole (the
 * golf / "car ramp" style of playful sites). Winning reveals a reward such as a discount code.
 * Plain 2D canvas physics. Anyone can skip the game, and keyboard users can putt with Space.
 */
export function PlayableHero({
  reward,
  onWin,
  hint = 'Drag back from the ball and release to putt — or press Space',
  turfColor = '#3f8f3a',
  className = '',
  children,
}: PlayableHeroProps) {
  const tier = useDeviceTier()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [won, setWon] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const [shots, setShots] = useState(0)
  const onWinRef = useRef(onWin)
  useEffect(() => {
    onWinRef.current = onWin
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || won) return

    const dpr = tier === 'high' ? Math.min(devicePixelRatio, 2) : 1
    let w = 0
    let h = 0
    let hole = { x: 0, y: 0 }
    let ball: Ball = { x: 0, y: 0, vx: 0, vy: 0 }
    let aim: { x: number; y: number } | null = null
    let frame = 0
    let sinking = 0

    const reset = () => {
      ball = { x: w * 0.5, y: h * 0.82, vx: 0, vy: 0 }
    }
    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      hole = { x: w * 0.5, y: h * 0.22 }
      reset()
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      // Mowing stripes
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'
        ctx.fillRect(0, (h / 12) * i, w, h / 12)
      }
      // Hole and flag
      ctx.fillStyle = '#111'
      ctx.beginPath()
      ctx.ellipse(hole.x, hole.y, HOLE_R, HOLE_R * 0.6, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#eee'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(hole.x, hole.y)
      ctx.lineTo(hole.x, hole.y - 70)
      ctx.stroke()
      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.moveTo(hole.x, hole.y - 70)
      ctx.lineTo(hole.x + 34, hole.y - 60)
      ctx.lineTo(hole.x, hole.y - 50)
      ctx.fill()
      // Aim line
      if (aim) {
        ctx.setLineDash([6, 6])
        ctx.strokeStyle = 'rgba(255,255,255,.8)'
        ctx.beginPath()
        ctx.moveTo(ball.x, ball.y)
        ctx.lineTo(ball.x - (aim.x - ball.x), ball.y - (aim.y - ball.y))
        ctx.stroke()
        ctx.setLineDash([])
      }
      // Ball
      const r = BALL_R * (1 - sinking)
      ctx.fillStyle = 'rgba(0,0,0,.25)'
      ctx.beginPath()
      ctx.ellipse(ball.x + 3, ball.y + 4, r, r * 0.6, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const step = () => {
      frame = 0
      ball.x += ball.vx
      ball.y += ball.vy
      ball.vx *= 0.985
      ball.vy *= 0.985
      if (ball.x < BALL_R || ball.x > w - BALL_R) ball.vx *= -0.8
      if (ball.y < BALL_R || ball.y > h - BALL_R) ball.vy *= -0.8
      ball.x = Math.min(w - BALL_R, Math.max(BALL_R, ball.x))
      ball.y = Math.min(h - BALL_R, Math.max(BALL_R, ball.y))

      const speed = Math.hypot(ball.vx, ball.vy)
      const dist = Math.hypot(ball.x - hole.x, ball.y - hole.y)
      // The ball drops if it rolls over the hole slowly enough.
      if (dist < HOLE_R && speed < 9) {
        ball.vx = (hole.x - ball.x) * 0.2
        ball.vy = (hole.y - ball.y) * 0.2
        sinking = Math.min(1, sinking + 0.08)
      }
      draw()
      if (sinking >= 1) {
        setWon(true)
        onWinRef.current?.()
        return
      }
      if (speed > 0.05 || sinking > 0) frame = requestAnimationFrame(step)
      else if (dist > HOLE_R) {
        ball.vx = ball.vy = 0
      }
    }

    const shoot = (vx: number, vy: number) => {
      ball.vx = vx
      ball.vy = vy
      setShots((s) => s + 1)
      if (!frame) frame = requestAnimationFrame(step)
    }

    const pos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const down = (e: PointerEvent) => {
      const p = pos(e)
      if (Math.hypot(p.x - ball.x, p.y - ball.y) > 60 || Math.hypot(ball.vx, ball.vy) > 0.05) return
      aim = p
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!aim) return
      aim = pos(e)
      draw()
    }
    const up = () => {
      if (!aim) return
      const dx = ball.x - aim.x
      const dy = ball.y - aim.y
      aim = null
      const power = Math.min(Math.hypot(dx, dy), 180) / 180
      const angle = Math.atan2(dy, dx)
      shoot(Math.cos(angle) * power * 22, Math.sin(angle) * power * 22)
    }
    // Keyboard: a straight putt toward the hole with a little random wobble.
    const key = (e: KeyboardEvent) => {
      if (e.key !== ' ' || document.activeElement !== canvas) return
      e.preventDefault()
      if (Math.hypot(ball.vx, ball.vy) > 0.05) return
      const angle = Math.atan2(hole.y - ball.y, hole.x - ball.x) + (Math.random() - 0.5) * 0.12
      shoot(Math.cos(angle) * 13, Math.sin(angle) * 13)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      window.removeEventListener('keydown', key)
    }
  }, [tier, won])

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: turfColor }}>
      {children && <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-6 text-center">{children}</div>}
      {won ? (
        <div role="status" className="grid h-full min-h-[inherit] place-items-center p-6 text-center">
          <div>
            <p className="text-sm tracking-widest uppercase opacity-80">
              {skipped ? 'No putting required' : shots === 1 ? 'Hole in one!' : `Sunk in ${shots} shots!`}
            </p>
            <div className="mt-3">{reward}</div>
          </div>
        </div>
      ) : (
        <>
          <canvas
            ref={canvasRef}
            tabIndex={0}
            role="application"
            aria-label="Mini golf game. Press Space to putt toward the hole."
            className="block h-full min-h-[inherit] w-full cursor-crosshair touch-none outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-3 p-4 text-sm">
            <span className="rounded-full bg-black/40 px-3 py-1">{hint}</span>
            <span className="rounded-full bg-black/40 px-3 py-1 tabular-nums">Shots: {shots}</span>
            <button type="button" onClick={() => {
                setSkipped(true)
                setWon(true)
              }}
              className="rounded-full bg-white/90 px-3 py-1 font-semibold text-black">
              Skip game
            </button>
          </div>
        </>
      )}
    </div>
  )
}
