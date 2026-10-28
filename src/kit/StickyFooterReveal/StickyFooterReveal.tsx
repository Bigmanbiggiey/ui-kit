import { useEffect, useRef, useState, type ReactNode } from 'react'

export interface StickyFooterRevealProps {
  /** The page content that slides up to uncover the footer. */
  children: ReactNode
  /** The big footer underneath (contact, socials, giant logo). */
  footer: ReactNode
  className?: string
}

/**
 * The page lifts away at the end to uncover a footer that was sitting underneath it — a
 * favourite agency-site finish. The footer is `position: fixed` inside a clip-path "window" the
 * same height as the footer, so it only shows once that window scrolls into view; no scroll
 * listeners at all. Inspired by Fancy Components "Sticky Footer".
 */
export function StickyFooterReveal({ children, footer, className = '' }: StickyFooterRevealProps) {
  const footerRef = useRef<HTMLElement>(null)
  const [height, setHeight] = useState(0)

  useEffect(() => {
    const el = footerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div className={className}>
      <div className="relative z-10 overflow-hidden rounded-b-[2.5rem] shadow-[0_30px_60px_-20px_rgb(0_0_0/.6)]">{children}</div>
      {/* clip-path clips even fixed-position descendants, turning this box into a window onto the footer. */}
      <div className="relative -mt-10 [clip-path:polygon(0_0,100%_0,100%_100%,0_100%)]" style={{ height: height + 40 }}>
        <footer ref={footerRef} className="fixed bottom-0 left-0 w-full">
          {footer}
        </footer>
      </div>
    </div>
  )
}
