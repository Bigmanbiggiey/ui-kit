import { useRef, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'

export interface SplitHeroProps {
  /** Words left of the product, e.g. "Pay". */
  before: string
  /** Words right of the product, e.g. "anyone.". */
  after: string
  /** The product shot in the gap (transparent PNG/SVG or a phone mockup). */
  product: ReactNode
  /** Small line above, e.g. the brand. */
  eyebrow?: ReactNode
  /** Under the headline: supporting copy and CTA. */
  children?: ReactNode
  /** Use 'h2' when the page already has an <h1>. */
  as?: 'h1' | 'h2'
  className?: string
}

/**
 * The "split" hero: the headline breaks open around your product, which sits in the gap
 * between the words. As you scroll, the words slide further apart and the product grows into
 * the space, so the one thing you sell is literally the centre of the sentence. Strong for
 * fintech, SaaS and single-product brands. The headline is one real heading sentence for screen
 * readers and SEO; on phones the words stack above and below the product. Inspired by
 * @ose.builds' "5 hero styles" (Split).
 */
export function SplitHero({ before, after, product, eyebrow, children, as: Heading = 'h1', className = '' }: SplitHeroProps) {
  const ref = useRef<HTMLElement>(null)
  const tier = useDeviceTier()
  const animated = tier !== 'low'

  useScrollProgress(ref, (p) => ref.current?.style.setProperty('--split', String(p)), { mode: 'sticky', enabled: animated })

  return (
    <section ref={ref} className={`relative ${animated ? 'h-[160svh]' : ''} ${className}`} style={{ ['--split' as string]: 0 }}>
      <div className="sticky top-0 flex min-h-svh flex-col items-center justify-center overflow-hidden px-4">
        {eyebrow && <div className="mb-4 text-sm tracking-widest uppercase opacity-70">{eyebrow}</div>}
        <Heading className="grid w-full max-w-7xl items-center gap-2 text-center text-[17vw] leading-[0.85] font-black tracking-tighter uppercase md:grid-cols-[1fr_auto_1fr] md:gap-0 md:text-[10vw]">
          <span className="md:text-right" style={{ translate: 'calc(var(--split) * -12vw) 0' }}>
            {before}
          </span>
          <span
            aria-hidden
            className="mx-auto block w-[42vw] md:w-[22vw]"
            style={{ scale: 'calc(1 + var(--split) * .45)', rotate: 'calc(var(--split) * -8deg)' }}
          >
            {product}
          </span>
          <span className="md:text-left" style={{ translate: 'calc(var(--split) * 12vw) 0' }}>
            {' '}
            {after}
          </span>
        </Heading>
        {children && (
          <div className="mt-8 text-center">{children}</div>
        )}
      </div>
    </section>
  )
}
