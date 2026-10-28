import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getTierSignals, useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'

export interface VideoSource {
  src: string
  /** e.g. 'video/webm' or 'video/mp4'. List WebM first: it is smaller. */
  type: string
}

export interface CinematicVideoHeroProps {
  /** Short (5–15 s), muted, looping clip — a caramel pour, a kitchen pan, steam. */
  sources: VideoSource[]
  /** Still frame shown first, on low-tier/data-saver devices, and if the video fails. */
  poster: string
  /** Darkening gradient over the video so text stays readable. */
  overlay?: string
  className?: string
  children?: ReactNode
}

/**
 * Full-bleed looping video hero ("liquid caramel pour", "Scribed to the wall" kitchens).
 * The video only downloads on mid/high devices without data saver, plays only while on
 * screen, and users can pause it (WCAG 2.2.2). Everyone else gets the poster.
 */
export function CinematicVideoHero({
  sources,
  poster,
  overlay = 'linear-gradient(to top, rgb(0 0 0 / .7), rgb(0 0 0 / .1) 60%)',
  className = '',
  children,
}: CinematicVideoHeroProps) {
  const tier = useDeviceTier()
  const ref = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const inView = useInView(ref)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState(false)
  const playVideo = tier !== 'low' && !getTierSignals().saveData && !failed

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (inView && !paused) void video.play().catch(() => setPaused(true))
    else video.pause()
  }, [inView, paused])

  return (
    <section ref={ref} className={`relative isolate overflow-hidden ${className}`}>
      {playVideo ? (
        <video
          ref={videoRef}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          onError={() => setFailed(true)}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        >
          {sources.map((s, i) => (
            // A <video> reports a bad source on the <source> element; fall back once the last one fails.
            <source key={s.src} src={s.src} type={s.type} onError={i === sources.length - 1 ? () => setFailed(true) : undefined} />
          ))}
        </video>
      ) : (
        <img src={poster} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      )}
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: overlay }} />
      {children}
      {playVideo && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Play background video' : 'Pause background video'}
          className="absolute right-4 bottom-4 grid size-10 place-items-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
            {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
          </svg>
        </button>
      )}
    </section>
  )
}
