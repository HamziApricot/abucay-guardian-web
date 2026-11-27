import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { drawPhoneScreen } from './phoneCanvasUtils'

interface GuardianPhoneMeshProps {
  scrollProgressRef: React.MutableRefObject<number>
  sosTriggered?: boolean
  children?: ReactNode
}

/**
 * Shared 3D Abucay Guardian smartphone hardware & live animated CanvasTexture screen
 * used by both desktop and mobile-only 3D experiences.
 */
export function GuardianPhoneMesh({
  scrollProgressRef,
  sosTriggered = false,
  children,
}: GuardianPhoneMeshProps) {
  const { screenTexture, screenCtx } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 480
    canvas.height = 880
    const ctx = canvas.getContext('2d')!
    drawPhoneScreen(ctx, 0, 0, false)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return { screenTexture: tex, screenCtx: ctx }
  }, [])

  const screenTextureRef = useRef<THREE.CanvasTexture>(screenTexture)
  const lastDrawRef = useRef<number>(0)

  useEffect(() => {
    screenTextureRef.current = screenTexture
    return () => {
      screenTexture.dispose()
    }
  }, [screenTexture])

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime()
    if (elapsed - lastDrawRef.current > 0.033) {
      drawPhoneScreen(
        screenCtx,
        elapsed,
        THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1),
        sosTriggered,
      )
      screenTextureRef.current.needsUpdate = true
      lastDrawRef.current = elapsed
    }
  })

  return (
    <group>
      {/* Metallic Chassis */}
      <RoundedBox args={[1.56, 3.12, 0.14]} radius={0.14} smoothness={4}>
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.85}
          roughness={0.22}
        />
      </RoundedBox>

      {/* Inner Dark Frame Bezel */}
      <RoundedBox args={[1.48, 3.04, 0.145]} radius={0.12} smoothness={4}>
        <meshStandardMaterial color="#050810" metalness={0.3} roughness={0.4} />
      </RoundedBox>

      {/* Side Volume & Power / SOS Hardware Keys */}
      <mesh position={[-0.79, 0.55, 0]}>
        <boxGeometry args={[0.03, 0.28, 0.05]} />
        <meshStandardMaterial
          color="#ef4444"
          metalness={0.7}
          roughness={0.25}
          emissive="#7f1d1d"
          emissiveIntensity={0.6}
        />
      </mesh>
      <mesh position={[-0.79, 0.18, 0]}>
        <boxGeometry args={[0.03, 0.28, 0.05]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0.79, 0.38, 0]}>
        <boxGeometry args={[0.03, 0.36, 0.05]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Live Interactive App Screen */}
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[1.38, 2.86]} />
        <meshBasicMaterial map={screenTexture} toneMapped={false} />
      </mesh>

      {/* Dynamic Island / Front Sensor */}
      <mesh position={[0, 1.32, 0.077]}>
        <capsuleGeometry args={[0.032, 0.16, 4, 8]} />
        <meshBasicMaterial color="#020617" />
      </mesh>

      {/* Rear Camera Bump (visible when rotated) */}
      <RoundedBox
        args={[0.52, 0.56, 0.05]}
        radius={0.08}
        smoothness={3}
        position={[0.38, 1.05, -0.08]}
      >
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.18} />
      </RoundedBox>

      {children}
    </group>
  )
}
