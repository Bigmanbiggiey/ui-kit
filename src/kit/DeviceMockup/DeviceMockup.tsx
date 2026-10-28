import { useEffect, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface DeviceMockupProps {
  device: 'laptop' | 'phone'
  /** Screenshot to show on the screen. Use a full-page (tall) capture with `autoScroll`. */
  src?: string
  alt?: string
  /** Live content instead of a screenshot (e.g. an embedded demo component). */
  children?: ReactNode
  /** Slowly scroll a tall screenshot top-to-bottom and back while on screen. */
  autoScroll?: boolean
  /** Pixels per second for `autoScroll`. */
  scrollSpeed?: number
  className?: string
}

/**
 * Laptop or phone frame for presenting a site or app, as in "here's the website, and the
 * mobile version". Pure CSS frames, no images to load. Tall screenshots can scroll inside the
 * screen to show the whole page; that pauses off screen and is skipped with reduced motion.
 */
export function DeviceMockup({
  device,
  src,
  alt = '',
  children,
  autoScroll = false,
  scrollSpeed = 120,
  className = '',
}: DeviceMockupProps) {
  const screenRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const inView = useInView(screenRef)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const screen = screenRef.current
    const img = imgRef.current
    if (!autoScroll || reducedMotion || !inView || !screen || !img) return

    let animation: Animation | undefined
    const start = () => {
      const distance = img.offsetHeight - screen.clientHeight
      if (distance <= 0) return
      animation = img.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-${distance}px)` }], {
        duration: (distance / scrollSpeed) * 1000,
        delay: 800,
        endDelay: 800,
        direction: 'alternate',
        iterations: Infinity,
        easing: 'ease-in-out',
      })
    }
    if (img.complete) start()
    else img.addEventListener('load', start, { once: true })

    return () => {
      img.removeEventListener('load', start)
      animation?.cancel()
    }
  }, [autoScroll, reducedMotion, inView, scrollSpeed])

  const screenContent = children ?? (
    <img ref={imgRef} src={src} alt={alt} draggable={false} className="block w-full" />
  )

  if (device === 'phone') {
    return (
      <div className={`mx-auto w-full max-w-[18rem] ${className}`}>
        <div className="relative rounded-[2.75rem] bg-neutral-900 p-2.5 shadow-2xl ring-1 ring-white/10">
          <div aria-hidden className="absolute top-4 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
          <div ref={screenRef} className="aspect-[9/19.5] overflow-hidden rounded-[2.2rem] bg-white">
            {screenContent}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`mx-auto w-full ${className}`}>
      <div className="mx-[6%] rounded-t-2xl bg-neutral-900 p-[1.6%] pb-[2.4%] shadow-2xl ring-1 ring-white/10">
        <div ref={screenRef} className="aspect-[16/10] overflow-hidden rounded-sm bg-white">
          {screenContent}
        </div>
      </div>
      <div aria-hidden className="relative h-3 rounded-b-xl bg-gradient-to-b from-neutral-400 to-neutral-600 md:h-4">
        <div className="absolute top-0 left-1/2 h-1.5 w-[14%] -translate-x-1/2 rounded-b-md bg-neutral-700" />
      </div>
    </div>
  )
}
