import { Line } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, BufferGeometry, Float32BufferAttribute, MathUtils, QuadraticBezierCurve3, Vector3, type Group, type Mesh } from 'three'
import { focusRotation, latLngToVector3 } from '../lib/geo'
import type { GlobeCity, GlobeRoute } from './types'

const R = 1.5

interface SceneProps {
  cities: GlobeCity[]
  routes: GlobeRoute[]
  focus: GlobeCity
  accent: string
  autoRotate: boolean
  highQuality: boolean
  active: boolean
}

/** Evenly spread dots over the sphere (Fibonacci lattice). */
function useDotGeometry(count: number) {
  return useMemo(() => {
    const positions: number[] = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2
      const radius = Math.sqrt(1 - y * y)
      const theta = golden * i
      positions.push(Math.cos(theta) * radius * R, y * R, Math.sin(theta) * radius * R)
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    return geometry
  }, [count])
}

function Arc({ from, to, accent, offset }: { from: GlobeCity; to: GlobeCity; accent: string; offset: number }) {
  const pulse = useRef<Mesh>(null)
  const curve = useMemo(() => {
    const a = new Vector3(...latLngToVector3(from.lat, from.lng, R))
    const b = new Vector3(...latLngToVector3(to.lat, to.lng, R))
    const mid = a.clone().add(b).normalize().multiplyScalar(R + a.distanceTo(b) * 0.45)
    return new QuadraticBezierCurve3(a, mid, b)
  }, [from, to])
  const points = useMemo(() => curve.getPoints(48), [curve])

  useFrame(({ clock }) => {
    if (pulse.current) pulse.current.position.copy(curve.getPoint((clock.elapsedTime * 0.25 + offset) % 1))
  })

  return (
    <>
      <Line points={points} color={accent} lineWidth={1.5} transparent opacity={0.6} />
      <mesh ref={pulse}>
        <sphereGeometry args={[0.03, 12, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </>
  )
}

function Globe({ cities, routes, focus, accent, autoRotate, highQuality }: Omit<SceneProps, 'active'>) {
  const spin = useRef<Group>(null)
  const tilt = useRef<Group>(null)
  const [fx, fy] = focusRotation(focus.lat, focus.lng)
  const dots = useDotGeometry(highQuality ? 2600 : 1400)
  const byName = useMemo(() => new Map(cities.map((c) => [c.name, c])), [cities])

  useFrame((state, delta) => {
    if (spin.current && autoRotate) spin.current.rotation.y += delta * 0.06
    if (tilt.current) {
      tilt.current.rotation.x = MathUtils.damp(tilt.current.rotation.x, fx - state.pointer.y * 0.2, 3, delta)
      tilt.current.rotation.y = MathUtils.damp(tilt.current.rotation.y, state.pointer.x * 0.3, 3, delta)
    }
  })

  return (
    <group ref={tilt}>
      <group ref={spin} rotation={[0, fy, 0]}>
        <mesh>
          <sphereGeometry args={[R * 0.995, 64, 64]} />
          <meshBasicMaterial color="#0b1220" />
        </mesh>
        <mesh scale={1.12}>
          <sphereGeometry args={[R, 48, 48]} />
          <meshBasicMaterial color={accent} transparent opacity={0.07} side={BackSide} />
        </mesh>
        <points geometry={dots}>
          <pointsMaterial size={0.018} color="#cbd5e1" transparent opacity={0.55} sizeAttenuation />
        </points>
        {cities.map((c) => (
          <mesh key={c.name} position={latLngToVector3(c.lat, c.lng, R)}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshBasicMaterial color={accent} />
          </mesh>
        ))}
        {routes.map(({ from, to }, i) => {
          const a = byName.get(from)
          const b = byName.get(to)
          return a && b ? <Arc key={`${from}-${to}`} from={a} to={b} accent={accent} offset={i / routes.length} /> : null
        })}
      </group>
    </group>
  )
}

export default function RouteGlobeScene({ active, highQuality, ...props }: SceneProps) {
  return (
    <Canvas
      dpr={highQuality ? [1, 2] : 1}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 5.2], fov: 40 }}
      gl={{ antialias: highQuality, alpha: true }}
      aria-hidden
    >
      <Globe highQuality={highQuality} {...props} />
    </Canvas>
  )
}
