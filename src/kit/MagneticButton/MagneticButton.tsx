import { useRef, type AnchorHTMLAttributes, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'

export interface MagneticButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode
  /** How far (0–1) the button follows the pointer. */
  strength?: number
}

/**
 * A call-to-action link that leans toward the pointer and springs back — the "magnetic" button
 * from studio sites like Cuberto. Only mouse/pen pointers move it (touch scrolling is never
 * affected), and it stays still with reduced motion. Inspired by Motion Primitives "Magnetic".
 */
export function MagneticButton({ children, strength = 0.35, className = '', ...rest }: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  const innerRef = useRef<HTMLSpanElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  const move = (x: number, y: number) => {
    if (ref.current) ref.current.style.translate = `${x}px ${y}px`
    if (innerRef.current) innerRef.current.style.translate = `${x * 0.4}px ${y * 0.4}px`
  }

  return (
    <a
      ref={ref}
      {...rest}
      onPointerMove={(e) => {
        if (reducedMotion || e.pointerType === 'touch') return
        const r = e.currentTarget.getBoundingClientRect()
        move((e.clientX - (r.left + r.width / 2)) * strength, (e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onPointerLeave={() => move(0, 0)}
      className={`inline-block transition-[translate] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] ${className}`}
    >
      <span ref={innerRef} className="inline-block transition-[translate] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]">
        {children}
      </span>
    </a>
  )
}
