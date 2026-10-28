import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { settled, step, type Body } from './physics'

export interface GravityTag {
  label: string
  /** Pill colour. */
  color?: string
}

export interface GravityTagsProps {
  tags: GravityTag[]
  /** Accessible name of the list, e.g. "Services". */
  label: string
  /** Height of the box the tags fall into. */
  height?: string
  className?: string
}

/**
 * Tags drop into a box, pile up, and can be grabbed and thrown (services, skills, menu
 * highlights). A tiny built-in physics step — no physics library. Following the drag
 * guidance: only the primary button starts a drag, the pointer is captured so a fast throw
 * isn't lost, and only the tags (not the whole box) block touch scrolling. The tags are a real
 * list for screen readers, the "Shake" button gives keyboard users the same fun, and low-tier
 * or reduced-motion devices get a neat static row. Inspired by Fancy Components "Gravity".
 */
export function GravityTags({ tags, label, height = '22rem', className = '' }: GravityTagsProps) {
  const tier = useDeviceTier()
  const boxRef = useRef<HTMLDivElement>(null)
  const tagRefs = useRef<HTMLLIElement[]>([])
  const bodies = useRef<Body[]>([])
  const frame = useRef(0)
  const inView = useInView(boxRef, '100px')
  const started = useRef(false)
  const animate = tier !== 'low'

  const render = () => {
    bodies.current.forEach((b, i) => {
      const el = tagRefs.current[i]
      if (!el) return
      el.style.translate = `${b.x}px ${b.y}px`
      el.style.rotate = `${Math.max(-12, Math.min(12, b.vx * 0.015))}deg`
    })
  }

  const wake = useCallback(() => {
    if (frame.current) return
    let last = performance.now()
    const loop = (t: number) => {
      const box = boxRef.current
      if (!box) return
      const dt = Math.min(1 / 30, (t - last) / 1000)
      last = t
      // Two half-steps per frame keeps stacks steady.
      step(bodies.current, box.clientWidth, box.clientHeight, dt / 2)
      step(bodies.current, box.clientWidth, box.clientHeight, dt / 2)
      render()
      frame.current = settled(bodies.current) ? 0 : requestAnimationFrame(loop)
    }
    frame.current = requestAnimationFrame(loop)
  }, [])

  // Drop the tags the first time the box comes into view.
  useEffect(() => {
    const box = boxRef.current
    if (!animate || !inView || started.current || !box) return
    started.current = true
    const width = box.clientWidth
    bodies.current = tagRefs.current.map((el, i) => ({
      w: el.offsetWidth,
      h: el.offsetHeight,
      x: Math.random() * Math.max(0, width - el.offsetWidth),
      y: -el.offsetHeight - i * 40 - Math.random() * 60,
      vx: (Math.random() - 0.5) * 200,
      vy: 0,
      held: false,
    }))
    render()
    wake()
  }, [animate, inView, wake])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  // Pointer dragging, one tag at a time.
  const grab = (i: number) => (e: ReactPointerEvent<HTMLLIElement>) => {
    const b = bodies.current[i]
    const box = boxRef.current
    if (!b || !box || e.button !== 0) return
    const rect = box.getBoundingClientRect()
    const offsetX = e.clientX - rect.left - b.x
    const offsetY = e.clientY - rect.top - b.y
    let lastX = e.clientX
    let lastY = e.clientY
    let lastT = performance.now()
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    el.dataset.dragging = 'true'
    b.held = true
    wake()

    const move = (ev: PointerEvent) => {
      const now = performance.now()
      const dt = Math.max(1, now - lastT) / 1000
      b.vx = (ev.clientX - lastX) / dt
      b.vy = (ev.clientY - lastY) / dt
      lastX = ev.clientX
      lastY = ev.clientY
      lastT = now
      b.x = Math.max(0, Math.min(box.clientWidth - b.w, ev.clientX - rect.left - offsetX))
      b.y = Math.max(0, Math.min(box.clientHeight - b.h, ev.clientY - rect.top - offsetY))
      wake()
    }
    const release = () => {
      b.held = false
      // Cap the throw so tags don't tunnel through each other.
      b.vx = Math.max(-2500, Math.min(2500, b.vx))
      b.vy = Math.max(-2500, Math.min(2500, b.vy))
      delete el.dataset.dragging
      el.removeEventListener('pointermove', move)
      el.removeEventListener('lostpointercapture', release)
      wake()
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('lostpointercapture', release)
  }

  const shake = () => {
    bodies.current.forEach((b) => {
      b.vx += (Math.random() - 0.5) * 1600
      b.vy -= 600 + Math.random() * 900
    })
    wake()
  }

  if (!animate) {
    return (
      <ul aria-label={label} className={`flex flex-wrap gap-3 ${className}`}>
        {tags.map((t) => (
          <li key={t.label} className="rounded-full px-5 py-2.5 font-semibold text-white" style={{ background: t.color ?? '#16a34a' }}>
            {t.label}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className={className}>
      <div ref={boxRef} className="relative overflow-hidden rounded-3xl" style={{ height }}>
        <ul aria-label={label}>
          {tags.map((t, i) => (
            <li
              key={t.label}
              ref={(el) => {
                if (el) tagRefs.current[i] = el
              }}
              onPointerDown={grab(i)}
              className="absolute top-0 left-0 cursor-grab touch-none rounded-full px-5 py-2.5 font-semibold whitespace-nowrap text-white shadow-lg select-none [-webkit-user-select:none] data-dragging:cursor-grabbing data-dragging:shadow-2xl"
              style={{ background: t.color ?? '#16a34a', translate: '0 -200px' }}
            >
              {t.label}
            </li>
          ))}
        </ul>
      </div>
      <button type="button" onClick={shake} className="mt-3 rounded-full border border-current/20 px-4 py-2 text-sm hover:bg-current/10">
        Shake them up
      </button>
    </div>
  )
}
