import { useEffect, useRef, useState } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { idleLevels } from './levels'

export interface DotWaveProps {
  /** Describes the picture, e.g. "Voice wave". */
  label: string
  columns?: number
  /** Odd numbers look best: the wave grows from the middle row. */
  rows?: number
  color?: string
  /** Show a "Try it with your voice" button that drives the wave from the microphone. */
  allowMic?: boolean
  className?: string
}

/**
 * A dot-matrix voice wave for voice and AI features: columns of dots rise and fall from the
 * centre line. It breathes on its own, and with `allowMic` the visitor can tap "Try it with your
 * voice" to drive it from their microphone (asked only on that tap, processed on the device and
 * never recorded). Canvas, only animating while on screen; low-tier and reduced-motion devices get a
 * still frame. Inspired by the "breath turns into a dot-matrix voice wave" start screen in @ose.builds' Kept app.
 */
export function DotWave({ label, columns = 36, rows = 11, color = '#c4b5fd', allowMic = false, className = '' }: DotWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const inView = useInView(wrapRef)
  const tier = useDeviceTier()
  const still = tier === 'low'
  const mic = useRef<{ stream: MediaStream; ctx: AudioContext; analyser: AnalyserNode } | null>(null)
  const [micOn, setMicOn] = useState(false)
  const [micError, setMicError] = useState('')

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.scale(dpr, dpr)
    const cell = Math.min(w / columns, h / rows)
    const r = cell * 0.32
    const ox = (w - cell * columns) / 2 + cell / 2
    const oy = (h - cell * rows) / 2 + cell / 2
    const mid = (rows - 1) / 2
    const freq = new Uint8Array(64)

    const draw = (levels: number[]) => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = color
      levels.forEach((level, c) => {
        const reach = level * mid
        for (let row = 0; row < rows; row++) {
          const d = Math.abs(row - mid)
          ctx.globalAlpha = d <= reach + 0.5 ? 1 - (d / (mid + 1)) * 0.5 : 0.1
          ctx.beginPath()
          ctx.arc(ox + c * cell, oy + row * cell, r, 0, Math.PI * 2)
          ctx.fill()
        }
      })
      ctx.globalAlpha = 1
    }

    if (still || !inView) {
      draw(idleLevels(columns, 0.6))
      return
    }

    let frame = 0
    const loop = (t: number) => {
      const m = mic.current
      if (m) {
        m.analyser.getByteFrequencyData(freq)
        // Mirror the voice band around the centre so the wave stays symmetric.
        const half = Math.ceil(columns / 2)
        const levels = Array.from({ length: columns }, (_, i) => {
          const k = Math.abs(i - (columns - 1) / 2) / half
          return Math.max(0.06, freq[Math.floor(k * 40) + 2] / 255)
        })
        draw(levels)
      } else {
        draw(idleLevels(columns, t / 1000))
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [columns, rows, color, still, inView])

  const stopMic = () => {
    mic.current?.stream.getTracks().forEach((track) => track.stop())
    void mic.current?.ctx.close()
    mic.current = null
    setMicOn(false)
  }

  // Release the microphone if the component unmounts while listening.
  useEffect(
    () => () => {
      mic.current?.stream.getTracks().forEach((track) => track.stop())
      void mic.current?.ctx.close()
    },
    [],
  )

  const toggleMic = async () => {
    if (micOn) return stopMic()
    setMicError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = new AudioContext()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 128
      analyser.smoothingTimeConstant = 0.75
      ctx.createMediaStreamSource(stream).connect(analyser)
      mic.current = { stream, ctx, analyser }
      setMicOn(true)
    } catch {
      setMicError('Microphone not available — the wave keeps breathing on its own.')
    }
  }

  return (
    <div ref={wrapRef} className={className}>
      <canvas ref={canvasRef} role="img" aria-label={label} className="block h-full min-h-32 w-full" />
      {allowMic && !still && (
        <div className="mt-4 text-center">
          <button type="button" aria-pressed={micOn} onClick={toggleMic} className="rounded-full border border-current/25 px-4 py-2 text-sm hover:bg-current/10">
            {micOn ? 'Stop listening' : 'Try it with your voice'}
          </button>
          <p className="mt-2 text-xs opacity-60" role="status">
            {micError || (micOn ? 'Listening on this device only — nothing is recorded.' : '')}
          </p>
        </div>
      )}
    </div>
  )
}
