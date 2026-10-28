import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface GooeyAction {
  label: string
  icon: ReactNode
  href?: string
  onClick?: () => void
  /** Bubble colour; defaults to the main button colour. */
  color?: string
}

export interface GooeyActionsProps {
  /** Two to five quick actions, e.g. WhatsApp, Call, M-Pesa. */
  actions: GooeyAction[]
  /** Accessible name of the toggle, e.g. "Contact options". */
  label: string
  color?: string
  /** Where the bubbles fly out to. */
  direction?: 'up' | 'left'
  className?: string
}

const SIZE = 56
const GAP = 68

/**
 * A round button that, when tapped, melts out into a row of action bubbles like liquid (the
 * "gooey" SVG-filter effect). Only the blob shapes are filtered; icons and focus rings sit on
 * an unfiltered layer above so they stay crisp. It's a disclosure of links, not a menu: Tab
 * moves through actions, Escape closes and returns focus. Inspired by Fancy Components
 * "Gooey SVG Filter".
 */
export function GooeyActions({ actions, label, color = '#16a34a', direction = 'up', className = '' }: GooeyActionsProps) {
  const [open, setOpen] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const filterId = useId()
  const listId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  const offset = (i: number) => (open ? (i + 1) * GAP : 0)
  const pos = (i: number) => (direction === 'up' ? `0 ${-offset(i)}px` : `${-offset(i)}px 0`)
  const transition = reducedMotion ? 'none' : 'translate .5s cubic-bezier(.34,1.56,.64,1), opacity .25s'

  return (
    <div className={`relative ${className}`} style={{ width: SIZE, height: SIZE }}>
      {/* Blob layer: goo filter makes nearby circles merge like liquid. */}
      <svg aria-hidden className="absolute size-0">
        <filter id={filterId}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
        </filter>
      </svg>
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ filter: reducedMotion ? undefined : `url(#${filterId})` }}>
        {actions.map((a, i) => (
          <span
            key={a.label}
            className="absolute inset-0 rounded-full"
            style={{ background: a.color ?? color, translate: pos(i), transition, transitionDelay: open ? `${i * 0.04}s` : '0s' }}
          />
        ))}
        <span className="absolute inset-0 rounded-full" style={{ background: color }} />
      </div>

      {/* Crisp, interactive layer on top. */}
      {/* inert (not hidden) so icons can glide with the blobs; closed actions are unfocusable and unannounced. */}
      <ul id={listId} inert={!open} className={`contents ${open ? '' : '[&_a]:opacity-0 [&_button]:opacity-0'}`}>
        {actions.map((a, i) => {
          const cls = 'absolute inset-0 grid place-items-center rounded-full text-white outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black [&>svg]:size-6'
          const style = { translate: pos(i), transition, transitionDelay: open ? `${i * 0.04}s` : '0s' }
          return (
            <li key={a.label}>
              {a.href ? (
                <a href={a.href} aria-label={a.label} title={a.label} onClick={a.onClick} className={cls} style={style} {...(/^https?:/.test(a.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {a.icon}
                </a>
              ) : (
                <button type="button" aria-label={a.label} title={a.label} onClick={a.onClick} className={cls} style={style}>
                  {a.icon}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className="absolute inset-0 grid place-items-center rounded-full text-3xl leading-none text-white outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        <span aria-hidden className="transition-transform duration-300" style={{ rotate: open ? '45deg' : '0deg' }}>
          +
        </span>
      </button>
    </div>
  )
}
