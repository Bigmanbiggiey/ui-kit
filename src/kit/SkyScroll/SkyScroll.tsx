import { useRef, useState, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useScrollProgress } from '../hooks/useScrollProgress'
import { mixHex, skyAt } from './sky'

export interface SkyStep {
  /** Clock text, e.g. "2:47 AM". */
  time: string
  title: string
  body?: string
  /** Sky gradient for this moment: [top, bottom] as #hex. */
  sky: [string, string]
  /** Light text on dark skies, dark text on bright ones. */
  ink?: 'light' | 'dark'
}

export interface SkyScrollProps {
  steps: SkyStep[]
  /** The product in the middle (an app screen, a device mockup). */
  children?: ReactNode
  /** Scroll length per step. */
  stepHeight?: number
  className?: string
}

/**
 * A landing page that tells its story across one night: as you scroll, the sky glides from
 * 2:47 AM blue-black through dawn to bright morning, the clock ticks forward, clouds drift past
 * and one short line per feature takes its turn. Native scroll with a sticky stage; colours are
 * written straight to CSS variables, so React only re-renders when the step changes. Low-tier
 * and reduced-motion devices get one plain section per step, each with its own sky. Inspired by
 * @ose.builds' QuizWhiz landing page.
 */
export function SkyScroll({ steps, children, stepHeight = 90, className = '' }: SkyScrollProps) {
  const ref = useRef<HTMLElement>(null)
  const tier = useDeviceTier()
  const animated = tier !== 'low'
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  useScrollProgress(
    ref,
    (p) => {
      const el = ref.current
      if (!el) return
      const { index, next, blend } = skyAt(p, steps.length)
      const [a, b] = [steps[index], steps[next]]
      el.style.setProperty('--sky-top', mixHex(a.sky[0], b.sky[0], blend))
      el.style.setProperty('--sky-bottom', mixHex(a.sky[1], b.sky[1], blend))
      el.style.setProperty('--drift', String(p))
      const shown = blend > 0.5 ? next : index
      if (shown !== activeRef.current) {
        activeRef.current = shown
        setActive(shown)
      }
    },
    { enabled: animated },
  )

  if (!animated) {
    return (
      <div className={className}>
        {steps.map((s) => (
          <section key={s.time} className={`px-4 py-20 text-center ${s.ink === 'dark' ? 'text-neutral-900' : 'text-white'}`} style={{ background: `linear-gradient(${s.sky[0]}, ${s.sky[1]})` }}>
            <p className="font-mono text-sm opacity-70">{s.time}</p>
            <h3 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">{s.title}</h3>
            {s.body && <p className="mx-auto mt-3 max-w-md opacity-80">{s.body}</p>}
          </section>
        ))}
        {children && <div className="py-12">{children}</div>}
      </div>
    )
  }

  const step = steps[active]
  const first = steps[0]
  return (
    <section
      ref={ref}
      className={`relative ${className}`}
      style={{ height: `${steps.length * stepHeight + 100}svh`, ['--sky-top' as string]: first.sky[0], ['--sky-bottom' as string]: first.sky[1], ['--drift' as string]: 0 }}
    >
      <div
        className={`sticky top-0 flex h-svh flex-col items-center overflow-hidden px-4 pt-16 text-center transition-colors duration-500 ${step.ink === 'dark' ? 'text-neutral-900' : 'text-white'}`}
        style={{ background: 'linear-gradient(var(--sky-top), var(--sky-bottom))' }}
      >
        <Clouds />
        <p className="relative font-mono text-sm tracking-widest opacity-70" aria-hidden>
          {step.time}
        </p>
        <ol className="relative mt-2 grid w-full max-w-3xl">
          {steps.map((s, i) => (
            <li key={s.time} className="col-start-1 row-start-1 transition-[opacity,translate] duration-500" style={{ opacity: i === active ? 1 : 0, translate: `0 ${i === active ? 0 : i < active ? -16 : 16}px` }} aria-current={i === active ? 'step' : undefined}>
              <span className="sr-only">{s.time}: </span>
              <h3 className="text-3xl leading-tight font-black tracking-tight md:text-6xl">{s.title}</h3>
              {s.body && <p className="mx-auto mt-3 max-w-md opacity-80">{s.body}</p>}
            </li>
          ))}
        </ol>
        {children && <div className="relative mt-8 w-full max-w-3xl flex-1">{children}</div>}
      </div>
    </section>
  )
}

/** Soft clouds drifting sideways with the scroll. */
function Clouds() {
  const clouds = [
    { top: '18%', left: '-10%', w: 340, speed: 60, o: 0.35 },
    { top: '42%', left: '70%', w: 420, speed: -45, o: 0.25 },
    { top: '70%', left: '5%', w: 520, speed: 35, o: 0.3 },
    { top: '85%', left: '60%', w: 380, speed: -70, o: 0.4 },
  ]
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {clouds.map((c, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white blur-2xl"
          style={{ top: c.top, left: c.left, width: c.w, height: c.w * 0.32, opacity: c.o, translate: `calc(var(--drift) * ${c.speed}vw) 0` }}
        />
      ))}
    </div>
  )
}
