import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface CustomCursorProps {
  /** Only elements inside this area get the custom cursor. */
  children: ReactNode
  color?: string
  className?: string
}

const FINE = '(hover: hover) and (pointer: fine)'
function subscribeFine(onChange: () => void) {
  const mq = matchMedia(FINE)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

/**
 * A soft follower cursor that grows and shows a label ("View", "Play", "Drag") over elements
 * marked with `data-cursor="View"` — the Cuberto mouse-follower style, without GSAP.
 * The system cursor stays visible (it is never hidden), it's off on touch screens and with
 * reduced motion, and it is purely decorative (aria-hidden).
 */
export function CustomCursor({ children, color = '#ffffff', className = '' }: CustomCursorProps) {
  const areaRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [label, setLabel] = useState<string | null>(null)
  const finePointer = useSyncExternalStore(subscribeFine, () => matchMedia(FINE).matches, () => false)
  const enabled = finePointer && !reducedMotion

  useEffect(() => {
    const area = areaRef.current
    const dot = dotRef.current
    if (!enabled || !area || !dot) return
    const target = { x: 0, y: 0 }
    const pos = { x: 0, y: 0 }
    let frame = 0
    let visible = false

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.2
      pos.y += (target.y - pos.y) * 0.2
      dot.style.translate = `${pos.x}px ${pos.y}px`
      frame = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.1 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = area.getBoundingClientRect()
      target.x = e.clientX - r.left
      target.y = e.clientY - r.top
      if (!visible) {
        visible = true
        pos.x = target.x
        pos.y = target.y
        dot.style.opacity = '1'
      }
      const hit = (e.target as Element).closest<HTMLElement>('[data-cursor]')
      setLabel(hit && area.contains(hit) ? hit.dataset.cursor || '' : null)
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onLeave = () => {
      visible = false
      dot.style.opacity = '0'
      setLabel(null)
    }
    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled])

  return (
    <div ref={areaRef} className={`relative ${className}`}>
      {children}
      {enabled && (
        <div ref={dotRef} aria-hidden className="pointer-events-none absolute top-0 left-0 z-50 opacity-0 transition-opacity duration-200">
          <div
            className={`grid -translate-1/2 place-items-center rounded-full text-xs font-semibold tracking-wide text-black uppercase transition-[width,height,background-color] duration-300 ease-out ${
              label !== null ? 'size-20' : 'size-3'
            }`}
            style={{ background: label !== null ? color : `color-mix(in srgb, ${color} 80%, transparent)`, mixBlendMode: label !== null ? 'normal' : 'difference' }}
          >
            {label}
          </div>
        </div>
      )}
    </div>
  )
}
