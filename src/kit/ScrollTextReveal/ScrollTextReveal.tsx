import { Fragment, useRef, type CSSProperties, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

/** A run of text, or a small inline picture (a leaf, a drop, a product) between words. */
export type RevealToken = string | { node: ReactNode; alt: string }

export interface ScrollTextRevealProps {
  content: RevealToken[]
  /** Opacity of words that haven't been "read" yet. */
  dimOpacity?: number
  as?: 'p' | 'h2' | 'h3'
  className?: string
}

/**
 * A statement that lights up word by word as you scroll, with little inline pictures between
 * the words ("Every fragrance captures a little 🍃 piece of nature"). Each word's opacity is a
 * CSS calc on one scroll variable, so scrolling never re-renders React.
 */
export function ScrollTextReveal({ content, dimOpacity = 0.18, as: Tag = 'p', className = '' }: ScrollTextRevealProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLParagraphElement>(null)

  useScrollProgress(ref, (p) => ref.current?.style.setProperty('--read', String(p)), {
    mode: 'reveal',
    enabled: !reducedMotion,
  })

  // Flatten into words and pictures so each can be revealed in turn.
  const units: { key: string; node: ReactNode }[] = []
  content.forEach((token, t) => {
    if (typeof token === 'string') {
      token
        .split(/\s+/)
        .filter(Boolean)
        .forEach((word, w) => units.push({ key: `${t}-${w}`, node: word }))
    } else {
      units.push({
        key: `${t}-img`,
        node: (
          <span role="img" aria-label={token.alt} className="mx-[0.1em] inline-grid h-[0.9em] w-[1.6em] place-items-center overflow-hidden rounded-full bg-current/10 align-[-0.1em] [&>*]:h-full [&>*]:w-full [&>*]:object-cover">
            {token.node}
          </span>
        ),
      })
    }
  })
  const n = units.length

  return (
    <Tag ref={ref} className={className} style={{ '--read': reducedMotion ? 1 : 0 } as CSSProperties}>
      {units.map((u, i) => (
        <Fragment key={u.key}>
          <span
            className="transition-opacity duration-150"
            style={{ opacity: `clamp(${dimOpacity}, calc(var(--read) * ${n + 2} - ${i}), 1)` }}
          >
            {u.node}
          </span>{' '}
        </Fragment>
      ))}
    </Tag>
  )
}
