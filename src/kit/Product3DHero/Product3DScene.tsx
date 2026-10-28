import { Center, Float, Resize, useGLTF } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import { MathUtils, type Group } from 'three'

interface SceneProps {
  modelUrl?: string
  accent: string
  autoRotate: boolean
  highQuality: boolean
  /** False while off screen — stops the render loop entirely. */
  active: boolean
  dracoDecoderPath?: string
}

/** Slow spin plus a gentle tilt toward the pointer. */
function PointerTilt({ autoRotate, children }: { autoRotate: boolean; children: ReactNode }) {
  const spin = useRef<Group>(null)
  const tilt = useRef<Group>(null)

  useFrame((state, delta) => {
    if (spin.current && autoRotate) spin.current.rotation.y += delta * 0.35
    if (tilt.current) {
      tilt.current.rotation.x = MathUtils.damp(tilt.current.rotation.x, -state.pointer.y * 0.25, 4, delta)
      tilt.current.rotation.z = MathUtils.damp(tilt.current.rotation.z, -state.pointer.x * 0.15, 4, delta)
    }
  })

  return (
    <group ref={tilt}>
      <group ref={spin}>{children}</group>
    </group>
  )
}

function Model({ url, dracoDecoderPath }: { url: string; dracoDecoderPath?: string }) {
  const { scene } = useGLTF(url, dracoDecoderPath ?? true)
  // Normalise any model to the same on-screen size so designers can swap files freely.
  return (
    <Resize scale={2.4}>
      <Center>
        <primitive object={scene} />
      </Center>
    </Resize>
  )
}

/** Stand-in drinks can so the hero can be designed before the Blender model exists. */
function PlaceholderCan({ accent }: { accent: string }) {
  return (
    <group rotation={[0.15, 0, -0.12]}>
      <mesh>
        <cylinderGeometry args={[0.62, 0.62, 2.1, 64]} />
        <meshStandardMaterial color={accent} metalness={0.55} roughness={0.28} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.625, 0.625, 0.9, 64]} />
        <meshStandardMaterial color="#141414" metalness={0.3} roughness={0.5} />
      </mesh>
      {[1.1, -1.1].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.56, 0.6, 0.12, 64]} />
          <meshStandardMaterial color="#d9d9d9" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
    </group>
  )
}

export default function Product3DScene({
  modelUrl,
  accent,
  autoRotate,
  highQuality,
  active,
  dracoDecoderPath,
}: SceneProps) {
  return (
    <Canvas
      dpr={highQuality ? [1, 2] : 1}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 6], fov: 35 }}
      gl={{ antialias: highQuality, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, -1, -3]} intensity={1.4} color={accent} />
      <PointerTilt autoRotate={autoRotate}>
        <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
          {modelUrl ? <Model url={modelUrl} dracoDecoderPath={dracoDecoderPath} /> : <PlaceholderCan accent={accent} />}
        </Float>
      </PointerTilt>
    </Canvas>
  )
}
