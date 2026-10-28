import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface Slide {
  id: string
  image: string
  alt: string
  title: string
  subtitle?: string
}

export interface FullBleedSliderProps {
  slides: Slide[]
  /** Seconds per slide when auto-playing. 0 turns auto-play off. */
  interval?: number
  label: string
  className?: string
}

/**
 * Edge-to-edge photo slider with a slow zoom and serif captions ("Where every room feels like
 * home"). Auto-play pauses on hover, focus, when off screen, and with reduced motion, and there is
 * a pause button. Swipe, arrows and numbered dots all work.
 */
export function FullBleedSlider({ slides, interval = 6, label, className = '' }: FullBleedSliderProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const dragStart = useRef<number | null>(null)
  const go = (i: number) => setIndex((i + slides.length) % slides.length)
  const autoplay = interval > 0 && !reducedMotion && !paused && !hovered && inView

  useEffect(() => {
    if (!autoplay) return
    const id = setTimeout(() => setIndex((i) => (i + 1) % slides.length), interval * 1000)
    return () => clearTimeout(id)
  }, [autoplay, index, interval, slides.length])

  const slide = slides[index]

  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onPointerDown={(e) => (dragStart.current = e.clientX)}
      onPointerUp={(e) => {
        if (dragStart.current === null) return
        const dx = e.clientX - dragStart.current
        dragStart.current = null
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1))
      }}
      className={`relative h-[85svh] touch-pan-y overflow-hidden bg-black text-white ${className}`}
    >
      {slides.map((s, i) => (
        <img
          key={s.id}
          src={s.image}
          alt={i === index ? s.alt : ''}
          aria-hidden={i !== index}
          draggable={false}
          className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-[opacity,scale] motion-safe:duration-[1500ms] motion-safe:ease-out ${
            i === index ? 'scale-110 opacity-100' : 'scale-100 opacity-0'
          }`}
          style={{ transitionDuration: i === index ? `1500ms, ${interval * 1000 + 1500}ms` : undefined }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/10 to-transparent" />

      <div aria-live={autoplay ? 'off' : 'polite'} className="absolute bottom-12 left-6 max-w-xl md:left-12">
        <h3 key={slide.id} className="font-serif text-4xl leading-tight md:text-6xl">
          {slide.title}
        </h3>
        {slide.subtitle && <p className="mt-3 text-lg text-white/80">{slide.subtitle}</p>}
      </div>

      <div className="absolute top-1/2 right-4 flex -translate-y-1/2 flex-col items-center gap-3 rounded-full bg-black/35 px-2 py-3 backdrop-blur md:right-8">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`Slide ${i + 1}: ${s.title}`}
            aria-current={i === index}
            className={`font-mono text-xs transition ${i === index ? 'text-white' : 'text-white/40 hover:text-white/80'}`}
          >
            {String(i + 1).padStart(2, '0')}
          </button>
        ))}
      </div>

      <div className="absolute right-4 bottom-6 flex gap-2 md:right-8">
        <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="grid size-10 place-items-center rounded-full border border-white/40 hover:bg-white/10">←</button>
        <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="grid size-10 place-items-center rounded-full border border-white/40 hover:bg-white/10">→</button>
        {interval > 0 && !reducedMotion && (
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} className="grid size-10 place-items-center rounded-full border border-white/40 hover:bg-white/10">
            {paused ? '▶' : '❚❚'}
          </button>
        )}
      </div>
    </div>
  )
}
