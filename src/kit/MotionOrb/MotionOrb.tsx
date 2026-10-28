import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { motionCentroid, toGrey } from './motion'

export interface MotionOrbProps {
  /** Headline under the orb; the orb inverts it where they overlap. */
  children: ReactNode
  /** Offer "Control it with your hand" (camera, opt-in). */
  allowCamera?: boolean
  color?: string
  className?: string
}

const W = 64
const H = 48

/**
 * A glowing orb that follows the pointer, or, if the visitor opts in, follows their hand on
 * camera. Wave at it and it comes to you. The camera feed is reduced to 64×48 greyscale and
 * compared frame to frame on the device: no video is shown, stored or sent, and the camera
 * switches off when you stop or scroll away. Where the orb crosses the headline it inverts the
 * text. Low-tier devices get a still orb. Inspired by @ose.builds' "website you control with your
 * hand", done with simple motion detection instead of an ML hand-tracking model.
 */
export function MotionOrb({ children, allowCamera = true, color = '#a5f3fc', className = '' }: MotionOrbProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const orbRef = useRef<HTMLDivElement>(null)
  const tier = useDeviceTier()
  const inView = useInView(wrapRef)
  const target = useRef({ x: 0.5, y: 0.5 })
  const cam = useRef<{ stream: MediaStream; video: HTMLVideoElement } | null>(null)
  const [camOn, setCamOn] = useState(false)
  const [camMsg, setCamMsg] = useState('')
  const animated = tier !== 'low'

  const stopCamera = () => {
    cam.current?.stream.getTracks().forEach((t) => t.stop())
    cam.current = null
    setCamOn(false)
  }


  useEffect(() => {
    const wrap = wrapRef.current
    const orb = orbRef.current
    if (!wrap || !orb || !animated || !inView) return
    const pos = { x: target.current.x, y: target.current.y }
    const sample = document.createElement('canvas')
    sample.width = W
    sample.height = H
    const sctx = sample.getContext('2d', { willReadFrequently: true })
    let prev: Uint8ClampedArray | null = null
    let frame = 0
    let tick = 0

    const loop = (t: number) => {
      const c = cam.current
      if (c && sctx && c.video.readyState >= 2 && tick++ % 2 === 0) {
        // Mirror so moving your right hand moves the orb right.
        sctx.setTransform(-1, 0, 0, 1, W, 0)
        sctx.drawImage(c.video, 0, 0, W, H)
        const grey = toGrey(sctx.getImageData(0, 0, W, H).data, new Uint8ClampedArray(W * H))
        const hit = prev && motionCentroid(prev, grey, W, H)
        if (hit) target.current = { x: hit.x, y: hit.y }
        prev = grey
      } else if (!c) {
        // Idle drift so the orb feels alive before anyone touches it.
        if (!wrap.matches(':hover')) target.current = { x: 0.5 + Math.sin(t / 2100) * 0.25, y: 0.5 + Math.cos(t / 1700) * 0.18 }
      }
      pos.x += (target.current.x - pos.x) * 0.08
      pos.y += (target.current.y - pos.y) * 0.08
      orb.style.left = `${pos.x * 100}%`
      orb.style.top = `${pos.y * 100}%`
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    const move = (e: PointerEvent) => {
      if (cam.current) return
      const r = wrap.getBoundingClientRect()
      target.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
    }
    wrap.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(frame)
      wrap.removeEventListener('pointermove', move)
    }
  }, [animated, inView])

  // Switch the camera off when the section scrolls away.
  useEffect(() => {
    if (inView || !cam.current) return
    cam.current.stream.getTracks().forEach((t) => t.stop())
    cam.current = null
    queueMicrotask(() => setCamOn(false))
  }, [inView])

  // Always release the camera on unmount.
  useEffect(
    () => () => {
      cam.current?.stream.getTracks().forEach((t) => t.stop())
    },
    [],
  )

  const toggleCamera = async () => {
    if (camOn) return stopCamera()
    setCamMsg('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' }, audio: false })
      const video = document.createElement('video')
      video.muted = true
      video.playsInline = true
      video.srcObject = stream
      await video.play()
      cam.current = { stream, video }
      setCamOn(true)
    } catch {
      setCamMsg('Camera not available, so the orb follows your pointer instead.')
    }
  }

  return (
    <div ref={wrapRef} className={`relative isolate grid min-h-[70svh] place-items-center overflow-hidden ${className}`}>
      <div className="relative z-10 px-4 text-center">{children}</div>
      <div
        ref={orbRef}
        aria-hidden
        className="pointer-events-none absolute z-20 size-[clamp(8rem,22vw,16rem)] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-difference"
        style={{ left: '50%', top: '50%', background: `radial-gradient(circle at 35% 30%, #fff, ${color} 45%, transparent 70%)`, filter: 'blur(2px)' }}
      />
      {allowCamera && animated && (
        <div className="absolute bottom-4 left-1/2 z-30 -translate-x-1/2 text-center">
          <button type="button" aria-pressed={camOn} onClick={toggleCamera} className="rounded-full border border-current/25 bg-black/30 px-4 py-2 text-sm backdrop-blur hover:bg-black/50">
            {camOn ? 'Stop camera' : 'Control it with your hand'}
          </button>
          <p role="status" className="mt-2 text-xs opacity-70">
            {camMsg || (camOn ? 'Wave your hand. Processed on this device; nothing is recorded.' : '')}
          </p>
        </div>
      )}
    </div>
  )
}
