import { useEffect, useRef, useState } from 'react'
import { useDeviceTier } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { createShaderQuad, GLSL_NOISE, loadTexture } from '../lib/webgl'

export interface ShaderRevealProps {
  /** The picture shown first. */
  from: { src: string; alt: string }
  /** The picture it dissolves into (e.g. the "after", the product in use, the night version). */
  to: { src: string; alt: string }
  /** 'hover' plays forward on hover/focus and back on leave; 'view' plays once when it scrolls into view. */
  trigger?: 'hover' | 'view'
  /** Colour of the burning edge. */
  edge?: string
  /** Seconds. */
  duration?: number
  className?: string
}

const FRAGMENT = `
uniform sampler2D uA; uniform sampler2D uB;
uniform vec2 uRes; uniform vec2 uSizeA; uniform vec2 uSizeB;
uniform float uP; uniform vec3 uEdge;
${GLSL_NOISE}
vec2 cover(vec2 uv, vec2 img){
  float r = (uRes.x / uRes.y) / (img.x / img.y);
  return r > 1. ? vec2(uv.x, (uv.y - .5) / r + .5) : vec2((uv.x - .5) * r + .5, uv.y);
}
void main(){
  vec4 a = texture2D(uA, cover(vUv, uSizeA));
  vec4 b = texture2D(uB, cover(vUv, uSizeB));
  float n = fbm(vUv * vec2(uRes.x / uRes.y, 1.) * 3.5);
  // Sweep diagonally, broken up by noise; t crosses the threshold over the whole range.
  float field = n * .55 + (1. - vUv.y) * .25 + vUv.x * .2;
  float t = uP * 1.25 - .12;
  float m = smoothstep(t - .04, t + .04, field);
  float glow = smoothstep(.09, 0., abs(field - t)) * step(.001, uP) * step(uP, .999);
  vec3 col = mix(b.rgb, a.rgb, m) + uEdge * glow * 1.6;
  gl_FragColor = vec4(col, 1.);
}`

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255) as [number, number, number]
}

/**
 * One image burns into another along a noisy, glowing edge — the shader transition from
 * award-winning gallery sites, without three.js (a ~60-line WebGL fragment shader). Use it for
 * before/after, day/night or product-in-use reveals. The first image is a real <img> underneath, so
 * it loads fast and screen readers get its alt text. Only mid/high tier devices get the shader; low
 * tier, reduced motion and WebGL failures get a soft crossfade. Inspired by the Codrops shader reveal galleries (2026).
 */
export function ShaderReveal({ from, to, trigger = 'hover', edge = '#ffb347', duration = 1.4, className = '' }: ShaderRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tier = useDeviceTier()
  const inView = useInView(wrapRef, '100px')
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [revealed, setRevealed] = useState(false)
  // Latches true the first time it's near the screen, so textures load once and stay loaded.
  const [armed, setArmed] = useState(false)
  const target = useRef(0)
  const kick = useRef<() => void>(() => {})
  const useShader = tier !== 'low' && !failed

  if (inView && !armed) setArmed(true)
  // 'view' trigger: play once when it comes into view.
  if (trigger === 'view' && inView && !revealed) setRevealed(true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !useShader || !armed) return
    const quad = createShaderQuad(canvas, FRAGMENT)
    if (!quad) {
      queueMicrotask(() => setFailed(true))
      return
    }
    const { gl, uniform } = quad
    let alive = true
    let frame = 0
    let p = 0
    let last = 0

    const render = () => {
      quad.resize(Math.min(2, window.devicePixelRatio || 1) * (tier === 'high' ? 1 : 0.6))
      gl.uniform2f(uniform('uRes'), canvas.width, canvas.height)
      gl.uniform1f(uniform('uP'), p)
      quad.draw()
    }
    const loop = (t: number) => {
      const dt = last ? (t - last) / 1000 : 0
      last = t
      const dir = Math.sign(target.current - p)
      p = Math.min(1, Math.max(0, p + (dir * dt) / duration))
      render()
      if (p !== target.current) frame = requestAnimationFrame(loop)
      else {
        frame = 0
        last = 0
      }
    }
    kick.current = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }

    Promise.all([loadTexture(gl, from.src, 0), loadTexture(gl, to.src, 1)])
      .then(([a, b]) => {
        if (!alive) return
        gl.uniform1i(uniform('uA'), 0)
        gl.uniform1i(uniform('uB'), 1)
        gl.uniform2f(uniform('uSizeA'), a.width, a.height)
        gl.uniform2f(uniform('uSizeB'), b.width, b.height)
        gl.uniform3f(uniform('uEdge'), ...hexToRgb(edge))
        render()
        setReady(true)
        kick.current()
      })
      .catch(() => alive && setFailed(true))

    const onResize = () => render()
    window.addEventListener('resize', onResize)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      kick.current = () => {}
      quad.dispose()
    }
  }, [useShader, armed, from.src, to.src, edge, duration, tier])

  // Point the animation at the new state; the loop runs only while it's moving.
  useEffect(() => {
    target.current = revealed ? 1 : 0
    kick.current()
  }, [revealed])

  const set = (on: boolean) => setRevealed(on)

  const hover = trigger === 'hover'
  return (
    <div
      ref={wrapRef}
      className={`relative overflow-hidden ${className}`}
      onPointerEnter={hover ? () => set(true) : undefined}
      onPointerLeave={hover ? () => set(false) : undefined}
      onFocus={hover ? () => set(true) : undefined}
      onBlur={hover ? () => set(false) : undefined}
      tabIndex={hover ? 0 : undefined}
      role="img"
      aria-label={revealed ? to.alt : from.alt}
    >
      <img src={from.src} alt="" className="block h-full w-full object-cover" />
      <img
        src={to.src}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
        style={{ opacity: (!useShader || !ready) && revealed ? 1 : 0 }}
      />
      {useShader && <canvas key={`${from.src}|${to.src}|${edge}|${duration}|${tier}`} ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full transition-opacity duration-300" style={{ opacity: ready ? 1 : 0 }} />}
    </div>
  )
}
