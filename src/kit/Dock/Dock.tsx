import { useRef, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface DockItem {
  id: string
  label: string
  icon: ReactNode
  href?: string
  onClick?: () => void
}

export interface DockProps {
  items: DockItem[]
  /** Accessible name of the navigation. */
  label: string
  /** Icon size at rest and at the pointer, in px. */
  baseSize?: number
  maxSize?: number
  className?: string
}

/**
 * macOS-style dock: icons swell as the pointer passes over them, with labels on hover/focus.
 * Works as a normal nav for keyboard and touch (no magnification there). Inspired by Magic UI
 * and Motion Primitives "Dock".
 */
export function Dock({ items, label, baseSize = 44, maxSize = 72, className = '' }: DockProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLUListElement>(null)
  const [mouseX, setMouseX] = useState<number | null>(null)
  const [centres, setCentres] = useState<number[]>([])

  const sizeFor = (i: number) => {
    if (mouseX === null || reducedMotion) return baseSize
    const d = Math.abs(mouseX - (centres[i] ?? 0))
    const range = maxSize * 2
    return d > range ? baseSize : baseSize + (maxSize - baseSize) * Math.cos((d / range) * (Math.PI / 2))
  }

  return (
    <nav aria-label={label} className={className}>
      <ul
        ref={ref}
        onPointerEnter={() => {
          // Measure resting centres once per hover so icons growing don't shift the targets.
          setCentres(
            [...(ref.current?.children ?? [])].map((li) => {
              const r = li.getBoundingClientRect()
              return r.left + r.width / 2
            }),
          )
        }}
        onPointerMove={(e) => e.pointerType === 'mouse' && setMouseX(e.clientX)}
        onPointerLeave={() => setMouseX(null)}
        className="mx-auto flex w-max items-end gap-2 rounded-2xl border border-white/10 bg-white/10 px-3 pt-3 pb-2 backdrop-blur-xl"
        style={{ height: maxSize + 20 }}
      >
        {items.map((item, i) => {
          const size = sizeFor(i)
          const inner = (
            <>
              <span
                className="grid place-items-center rounded-xl bg-neutral-800 shadow-lg transition-[width,height] duration-150 ease-out [&>*]:size-1/2"
                style={{ width: size, height: size }}
              >
                {item.icon}
              </span>
              <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-md bg-black/80 px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 transition group-hover/dock:opacity-100 group-focus-visible/dock:opacity-100">
                {item.label}
              </span>
            </>
          )
          return (
            <li key={item.id} className="relative">
              {item.href ? (
                <a href={item.href} aria-label={item.label} className="group/dock relative block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white">
                  {inner}
                </a>
              ) : (
                <button type="button" aria-label={item.label} onClick={item.onClick} className="group/dock relative block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white">
                  {inner}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
