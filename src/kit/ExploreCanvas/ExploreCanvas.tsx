import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { centreOn, clampPan } from './pan'

export interface CanvasItem {
  id: string
  /** Position of the item's centre in the world, px. */
  x: number
  y: number
  /** Width in px. */
  width?: number
  /** The card. Put links or buttons inside so it's keyboard-reachable. */
  content: ReactNode
}

export interface ExploreCanvasProps {
  items: CanvasItem[]
  /** Size of the world, px. */
  world?: { w: number; h: number }
  /** Accessible name, e.g. "Map of our projects". */
  label: string
  /** Height of the inline view. */
  height?: string
  /** Background of the world (dots, grid, colour). */
  worldClassName?: string
  className?: string
}

/**
 * A big board of work you explore by dragging, instead of scrolling a grid — the "map"
 * portfolios of 2026. Desktop: drag (with a little momentum), use the arrow keys, or Tab
 * through the cards and the board glides to each one. Phones: the board shows inline as a
 * still preview and "Explore" opens it full screen, so dragging never fights page scrolling.
 * Inspired by Awwwards 2026 explorable-canvas portfolios.
 */
export function ExploreCanvas({ items, world = { w: 2400, h: 1600 }, label, height = '70svh', worldClassName = '', className = '' }: ExploreCanvasProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [full, setFull] = useState(false)
  const [finePointer] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches)

  const open = () => {
    dialogRef.current?.showModal()
    setFull(true)
  }

  return (
    <div className={className}>
      <div className="relative overflow-hidden rounded-3xl" style={{ height }}>
        <Board items={items} worldW={world.w} worldH={world.h} label={label} interactive={finePointer && !full} worldClassName={worldClassName} />
        {!finePointer && (
          <button type="button" onClick={open} className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white px-5 py-2.5 font-semibold text-black shadow-xl">
            Explore the map
          </button>
        )}
      </div>
      <dialog ref={dialogRef} onClose={() => setFull(false)} aria-label={label} className="m-0 h-dvh max-h-none w-screen max-w-none bg-neutral-950 p-0 backdrop:bg-black/80">
        {full && <Board items={items} worldW={world.w} worldH={world.h} label={label} interactive worldClassName={worldClassName} />}
        <button type="button" onClick={() => dialogRef.current?.close()} className="fixed top-4 right-4 z-10 rounded-full bg-white px-4 py-2 font-semibold text-black shadow-xl">
          Close
        </button>
      </dialog>
    </div>
  )
}

function Board({ items, worldW, worldH, label, interactive, worldClassName }: { items: CanvasItem[]; worldW: number; worldH: number; label: string; interactive: boolean; worldClassName: string }) {
  // Stable object, so a parent passing a fresh {w, h} each render doesn't re-centre the board.
  const world = useMemo(() => ({ w: worldW, h: worldH }), [worldW, worldH])
  const viewRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const pan = useRef({ x: 0, y: 0 })
  const glide = useRef(0)
  const reducedMotion = usePrefersReducedMotion()
  const [dragging, setDragging] = useState(false)

  const view = () => ({ w: viewRef.current?.clientWidth ?? 0, h: viewRef.current?.clientHeight ?? 0 })
  const apply = () => {
    if (worldRef.current) worldRef.current.style.transform = `translate3d(${pan.current.x}px, ${pan.current.y}px, 0)`
  }
  /** Animate to a pan position (or jump with reduced motion). */
  const glideTo = (to: { x: number; y: number }) => {
    cancelAnimationFrame(glide.current)
    if (reducedMotion) {
      pan.current = to
      return apply()
    }
    const step = () => {
      pan.current = { x: pan.current.x + (to.x - pan.current.x) * 0.16, y: pan.current.y + (to.y - pan.current.y) * 0.16 }
      apply()
      if (Math.abs(to.x - pan.current.x) + Math.abs(to.y - pan.current.y) > 0.5) glide.current = requestAnimationFrame(step)
    }
    glide.current = requestAnimationFrame(step)
  }

  // Start in the middle of the world.
  useEffect(() => {
    const el = viewRef.current
    pan.current = centreOn(world.w / 2, world.h / 2, { w: el?.clientWidth ?? 0, h: el?.clientHeight ?? 0 }, world)
    if (worldRef.current) worldRef.current.style.transform = `translate3d(${pan.current.x}px, ${pan.current.y}px, 0)`
    return () => cancelAnimationFrame(glide.current)
  }, [world])

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || e.button !== 0 || (e.target as HTMLElement).closest('a,button,input,select,textarea')) return
    cancelAnimationFrame(glide.current)
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    setDragging(true)
    let lastX = e.clientX
    let lastY = e.clientY
    let lastT = performance.now()
    let vx = 0
    let vy = 0
    const move = (ev: PointerEvent) => {
      const now = performance.now()
      const dt = Math.max(1, now - lastT)
      vx = (ev.clientX - lastX) / dt
      vy = (ev.clientY - lastY) / dt
      pan.current = clampPan(pan.current.x + ev.clientX - lastX, pan.current.y + ev.clientY - lastY, view(), world)
      lastX = ev.clientX
      lastY = ev.clientY
      lastT = now
      apply()
    }
    const up = () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('lostpointercapture', up)
      setDragging(false)
      // A short coast in the direction of the throw.
      if (!reducedMotion) glideTo(clampPan(pan.current.x + vx * 220, pan.current.y + vy * 220, view(), world))
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('lostpointercapture', up)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const d = 160
    const moves: Record<string, [number, number]> = { ArrowLeft: [d, 0], ArrowRight: [-d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }
    const m = moves[e.key]
    if (!m || e.target !== e.currentTarget) return
    e.preventDefault()
    glideTo(clampPan(pan.current.x + m[0], pan.current.y + m[1], view(), world))
  }

  return (
    <div
      ref={viewRef}
      role="region"
      aria-label={`${label}. Drag or use the arrow keys to look around; Tab moves between items.`}
      tabIndex={interactive ? 0 : -1}
      onPointerDown={onPointerDown}
      onKeyDown={interactive ? onKeyDown : undefined}
      // Tabbing to a card glides the board so the card is in the middle.
      onFocus={(e) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>('[data-card]')
        if (!card) return
        viewRef.current?.scrollTo(0, 0) // undo the browser's own scroll-into-view
        glideTo(centreOn(Number(card.dataset.x), Number(card.dataset.y), view(), world))
      }}
      className={`relative h-full w-full overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset ${interactive ? (dragging ? 'cursor-grabbing touch-none select-none' : 'cursor-grab touch-none') : ''}`}
    >
      <div ref={worldRef} className={`absolute top-0 left-0 will-change-transform ${worldClassName}`} style={{ width: world.w, height: world.h }}>
        {items.map((item) => (
          <div
            key={item.id}
            data-card
            data-x={item.x}
            data-y={item.y}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: item.x, top: item.y, width: item.width ?? 280 }}
          >
            {item.content}
          </div>
        ))}
      </div>
    </div>
  )
}
