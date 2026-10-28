import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useDeviceTier, usePrefersReducedMotion } from '../hooks/useDeviceTier'
import { useInView } from '../hooks/useInView'
import { createShaderQuad, GLSL_NOISE } from '../lib/webgl'

export interface LiquidBackgroundProps {
  /** Three #hex colours: shadow, body and highlight of the liquid. */
  colors?: [string, string, string]
  /** 'chrome' adds bright metallic bands; 'silk' stays soft. */
  look?: 'chrome' | 'silk'
  speed?: number
  /** Content on top (headline, CTA). */
  children?: ReactNode
  className?: string
}

const FRAGMENT = `
uniform vec2 uRes; uniform float uTime; uniform vec2 uPointer; uniform float uChrome;
uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2;
${GLSL_NOISE}
void main(){
  vec2 uv = vUv * vec2(uRes.x / uRes.y, 1.);
  vec2 pt = uPointer * vec2(uRes.x / uRes.y, 1.);
  float t = uTime * .06;
  // Domain warping: noise feeding noise gives the slow, folding liquid shapes.
  vec2 q = vec2(fbm(uv * 1.6 + t), fbm(uv * 1.6 - t + 4.2));
  float d = length(uv - pt);
  q += (uv - pt) * .35 * exp(-d * d * 6.); // the pointer pushes the liquid
  vec2 r = vec2(fbm(uv * 1.8 + 3. * q + vec2(1.7, 9.2) + t * 1.4), fbm(uv * 1.8 + 3. * q + vec2(8.3, 2.8) - t));
  float f = fbm(uv * 1.4 + 2.5 * r);
  vec3 col = mix(uC0, uC1, smoothstep(.2, .7, f));
  col = mix(col, uC2, smoothstep(.55, .95, length(r) * .9));
  // Chrome: thin bright bands where the surface folds.
  float band = pow(abs(sin(f * 11. + r.x * 5.)), 24.);
  col += band * uChrome * .4;
  gl_FragColor = vec4(col, 1.);
}`

const rgb = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as [number, number, number]
}

/**
 * A slowly folding liquid-metal / silk background for hero sections, with the liquid
 * leaning away from the pointer. A small raw-WebGL shader (no three.js), drawn at reduced
 * resolution and stopped while off screen. Low tier and WebGL failures get a matching CSS
 * gradient; reduced motion gets one still frame. Inspired by React Bits' "Liquid Chrome" and
 * fluid-glass backgrounds.
 */
export function LiquidBackground({ colors = ['#0b0b12', '#4c1d95', '#f0abfc'], look = 'chrome', speed = 1, children, className = '' }: LiquidBackgroundProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tier = useDeviceTier()
  const inView = useInView(wrapRef)
  const [failed, setFailed] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const useShader = tier !== 'low' && !failed
  const [c0, c1, c2] = colors
  // Create the shader once the first time it's near the screen; afterwards only pause/resume
  // (a disposed WebGL context can't be recreated on the same canvas).
  const [armed, setArmed] = useState(false)
  if (inView && !armed) setArmed(true)
  const active = useRef(inView)
  const resume = useRef<() => void>(() => {})

  useEffect(() => {
    active.current = inView
    if (inView) resume.current()
  }, [inView])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap || !useShader || !armed) return
    const quad = createShaderQuad(canvas, FRAGMENT)
    if (!quad) {
      queueMicrotask(() => setFailed(true))
      return
    }
    const { gl, uniform } = quad
    gl.uniform3f(uniform('uC0'), ...rgb(c0))
    gl.uniform3f(uniform('uC1'), ...rgb(c1))
    gl.uniform3f(uniform('uC2'), ...rgb(c2))
    gl.uniform1f(uniform('uChrome'), look === 'chrome' ? 1 : 0)
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    // Liquid doesn't need full resolution: half (or less) keeps it cheap on laptops.
    const scale = tier === 'high' ? 0.5 : 0.33
    let frame = 0
    const start = performance.now()

    const render = (now: number) => {
      quad.resize(scale)
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05
      gl.uniform2f(uniform('uRes'), canvas.width, canvas.height)
      gl.uniform1f(uniform('uTime'), ((now - start) / 1000) * speed + 20)
      gl.uniform2f(uniform('uPointer'), pointer.x, pointer.y)
      quad.draw()
    }
    const loop = (now: number) => {
      render(now)
      frame = active.current ? requestAnimationFrame(loop) : 0
    }
    resume.current = () => {
      if (reducedMotion) render(performance.now())
      else if (!frame) frame = requestAnimationFrame(loop)
    }
    resume.current()

    const move = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      pointer.tx = (e.clientX - r.left) / r.width
      pointer.ty = 1 - (e.clientY - r.top) / r.height
    }
    wrap.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(frame)
      wrap.removeEventListener('pointermove', move)
      resume.current = () => {}
      quad.dispose()
    }
  }, [useShader, armed, tier, c0, c1, c2, look, speed, reducedMotion])

  return (
    <div
      ref={wrapRef}
      className={`relative isolate overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 90% at 30% 20%, ${c2}55, transparent 60%), radial-gradient(90% 80% at 80% 80%, ${c1}, transparent 70%), ${c0}` }}
    >
      {useShader && <canvas key={`${c0}${c1}${c2}${look}${tier}`} ref={canvasRef} aria-hidden className="absolute inset-0 -z-10 h-full w-full" />}
      {children}
    </div>
  )
}
