import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BufferAttribute, Color, IcosahedronGeometry, MathUtils, Quaternion, Vector3, type Group } from 'three'
import { focusRotation, latLngToVector3 } from '../lib/geo'
import type { PlanetMarker } from './PlanetHero'

interface SceneProps {
  markers: PlanetMarker[]
  selectedId?: string
  onPick: (m: PlanetMarker) => void
  colors: { sea: string; land: string; trees: string }
  active: boolean
  highQuality: boolean
}

/** Cheap smooth "noise" from sines; deterministic, so the planet is the same on every visit. */
const landNoise = (p: Vector3) =>
  Math.sin(p.x * 3.1 + 1.7) * Math.sin(p.y * 2.3 + 0.4) * Math.sin(p.z * 2.9 + 2.2) + 0.45 * Math.sin(p.x * 6.3 + p.z * 4.1) * Math.sin(p.y * 5.7 + 1.3)

const isLand = (p: Vector3) => landNoise(p) > 0.05

function usePlanetGeometry(sea: string, land: string) {
  return useMemo(() => {
    const geo = new IcosahedronGeometry(1, 4)
    const pos = geo.getAttribute('position')
    const colors = new Float32Array(pos.count * 3)
    const v = new Vector3()
    const cSea = new Color(sea)
    const cLand = new Color(land)
    const cSand = new Color('#e9d8a6')
    const centre = new Vector3()
    // One colour per triangle (from its centre) keeps the faceted low-poly look crisp.
    for (let f = 0; f < pos.count; f += 3) {
      centre.set(0, 0, 0)
      for (let k = 0; k < 3; k++) centre.add(v.fromBufferAttribute(pos, f + k))
      const n = landNoise(centre.normalize())
      const c = n > 0.05 ? (n < 0.1 ? cSand : cLand) : cSea
      for (let k = 0; k < 3; k++) colors.set([c.r, c.g, c.b], (f + k) * 3)
    }
    // Displace per vertex (by position, so shared corners move together and no gaps open):
    // land sits a touch higher than the sea, which gives the stepped coastline.
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).normalize()
      const n = landNoise(v)
      v.multiplyScalar(n > 0.05 ? 1.03 + Math.min(0.04, (n - 0.05) * 0.1) : 1)
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    geo.setAttribute('color', new BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return geo
  }, [sea, land])
}

/** Tree positions on land, from an even spread of points over the sphere. */
function useTrees(count = 240) {
  return useMemo(() => {
    const up = new Vector3(0, 1, 0)
    const out: { pos: Vector3; quat: Quaternion; scale: number }[] = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const dir = new Vector3(Math.cos(golden * i) * r, y, Math.sin(golden * i) * r)
      if (!isLand(dir) || landNoise(dir) < 0.15 || i % 3) continue
      out.push({ pos: dir.clone().multiplyScalar(1.06), quat: new Quaternion().setFromUnitVectors(up, dir), scale: 0.6 + ((i * 37) % 10) / 20 })
    }
    return out
  }, [count])
}

function Planet({ markers, selectedId, onPick, colors }: Omit<SceneProps, 'active' | 'highQuality'>) {
  const group = useRef<Group>(null)
  const geometry = usePlanetGeometry(colors.sea, colors.land)
  const trees = useTrees()
  const { gl } = useThree()
  const drag = useRef({ down: false, x: 0, vel: 0 })
  const [hovered, setHovered] = useState<string>()
  const selected = markers.find((m) => m.id === selectedId)

  // Sideways drag spins the planet; the canvas is touch-action: pan-y so vertical swipes scroll.
  useEffect(() => {
    const el = gl.domElement
    const down = (e: PointerEvent) => {
      drag.current = { down: true, x: e.clientX, vel: 0 }
    }
    const move = (e: PointerEvent) => {
      if (!drag.current.down) return
      drag.current.vel = (e.clientX - drag.current.x) * 0.006
      drag.current.x = e.clientX
      if (group.current) group.current.rotation.y += drag.current.vel
    }
    const up = () => (drag.current.down = false)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [gl])

  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    if (drag.current.down) return
    if (selected) {
      const [tx, ty] = focusRotation(selected.lat, selected.lng)
      // Turn the short way round.
      const y = ty + Math.round((g.rotation.y - ty) / (Math.PI * 2)) * Math.PI * 2
      g.rotation.x = MathUtils.damp(g.rotation.x, tx, 3, delta)
      g.rotation.y = MathUtils.damp(g.rotation.y, y, 3, delta)
    } else {
      // Coast after a throw, then settle into a slow spin.
      drag.current.vel *= 0.94
      g.rotation.y += drag.current.vel + delta * 0.12
      g.rotation.x = MathUtils.damp(g.rotation.x, 0.25, 2, delta)
    }
  })

  const click = (m: PlanetMarker) => (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return // it was a drag, not a tap
    e.stopPropagation()
    onPick(m)
  }

  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        <meshStandardMaterial vertexColors flatShading roughness={0.9} />
      </mesh>
      {trees.map((t, i) => (
        <mesh key={i} position={t.pos} quaternion={t.quat} scale={t.scale}>
          <coneGeometry args={[0.035, 0.11, 5]} />
          <meshStandardMaterial color={colors.trees} flatShading />
        </mesh>
      ))}
      {markers.map((m) => {
        const [x, y, z] = latLngToVector3(m.lat, m.lng, 1.04)
        const normal = new Vector3(x, y, z).normalize()
        const on = m.id === selectedId || m.id === hovered
        return (
          <group key={m.id} position={[x, y, z]} quaternion={new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), normal)} scale={on ? 1.5 : 1}>
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.006, 0.006, 0.16, 6]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 0.17, 0]} onClick={click(m)} onPointerOver={() => setHovered(m.id)} onPointerOut={() => setHovered(undefined)}>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshStandardMaterial color={m.color ?? '#f43f5e'} emissive={m.color ?? '#f43f5e'} emissiveIntensity={on ? 0.8 : 0.3} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

export default function PlanetScene({ active, highQuality, ...rest }: SceneProps) {
  return (
    <Canvas
      dpr={highQuality ? [1, 2] : 1}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 4.3], fov: 40 }}
      gl={{ antialias: highQuality, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 3, 4]} intensity={2.4} />
      <directionalLight position={[-4, -2, -2]} intensity={0.6} color="#93c5fd" />
      <Planet {...rest} />
    </Canvas>
  )
}
