import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { GuardianPhoneMesh } from './GuardianPhoneMesh'
import { roundRect } from './phoneCanvasUtils'
import { SosPulseShader } from './SosPulseShader'

function AdaptiveGuardianModel({ children }: { children: ReactNode }) {
  const { viewport } = useThree()
  const isMobile = viewport.aspect < 0.85
  const responsiveScale = isMobile ? Math.min(0.62, viewport.width / 4.2) : 1

  return <group scale={responsiveScale}>{children}</group>
}

interface HeroPhoneSceneProps {
  scrollProgressRef: React.MutableRefObject<number>
}

interface ExplodedLayerConfig {
  id: string
  tag: string
  title: string
  detail: string
  accent: string
  baseZ: number
  offsetX: number
  offsetY: number
}

const EXPLODED_LAYERS: ExplodedLayerConfig[] = [
  {
    id: 'covert-sos',
    tag: 'LAYER 01 // TRIGGER',
    title: 'Covert SOS Triggers',
    detail: '3x Volume Down or Silent Shake Dispatch',
    accent: '#f50000',
    baseZ: 0.42,
    offsetX: -0.22,
    offsetY: 0.62,
  },
  {
    id: 'live-gps',
    tag: 'LAYER 02 // TELEMETRY',
    title: 'Live Family GPS Mesh',
    detail: '14.7214° N, 120.5348° E • 4m Accuracy',
    accent: '#0cc0df',
    baseZ: 0.88,
    offsetX: 0.24,
    offsetY: -0.02,
  },
  {
    id: 'sms-failover',
    tag: 'LAYER 03 // RESILIENCE',
    title: 'Offline SMS Failover',
    detail: 'Auto-Switch to GSM Burst in 5.0s',
    accent: '#0cc0df',
    baseZ: 1.32,
    offsetX: -0.14,
    offsetY: -0.68,
  },
]

function createLayerTexture(layer: ExplodedLayerConfig): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 176
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    ctx.fillStyle = 'rgba(11, 18, 32, 0.88)'
    roundRect(ctx, 8, 8, 496, 160, 22)
    ctx.fill()

    ctx.strokeStyle = layer.accent
    ctx.lineWidth = 3
    roundRect(ctx, 8, 8, 496, 160, 22)
    ctx.stroke()

    ctx.fillStyle = layer.accent
    roundRect(ctx, 26, 30, 8, 116, 4)
    ctx.fill()

    ctx.fillStyle = layer.accent
    ctx.font = '600 18px "JetBrains Mono", monospace'
    ctx.fillText(layer.tag, 52, 54)

    ctx.fillStyle = '#F8FAFC'
    ctx.font = '700 30px "Space Grotesk", sans-serif'
    ctx.fillText(layer.title, 52, 98)

    ctx.fillStyle = '#94A3B8'
    ctx.font = '500 20px "Inter", sans-serif'
    ctx.fillText(layer.detail, 52, 134)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/**
 * Scroll-driven 3D smartphone mockup with live dynamic screen texture,
 * exploded glass UI layers, and custom GLSL SOS beacon ring.
 * Mutates Three.js refs directly inside useFrame() for zero-allocation 60 fps.
 */
export function HeroPhoneScene({ scrollProgressRef }: HeroPhoneSceneProps) {
  const rootGroupRef = useRef<THREE.Group>(null)
  const phoneGroupRef = useRef<THREE.Group>(null)
  const layerRefs = useRef<(THREE.Group | null)[]>([])
  const beaconIntensityRef = useRef<number>(1.0)
  const { size, viewport } = useThree()

  const isCompact = size.width < 900
  const isPortrait = viewport.aspect < 0.85
  const isTouchPointer = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches,
    [],
  )

  const layerTextures = useMemo(
    () => EXPLODED_LAYERS.map((layer) => createLayerTexture(layer)),
    [],
  )

  useEffect(() => {
    return () => {
      layerTextures.forEach((tex) => tex.dispose())
    }
  }, [layerTextures])

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1)
    const elapsed = state.clock.getElapsedTime()

    if (!rootGroupRef.current || !phoneGroupRef.current) return

    const explodeFactor =
      p < 0.3
        ? 0
        : p < 0.65
          ? THREE.MathUtils.smoothstep(p, 0.3, 0.45)
          : 1 - THREE.MathUtils.smoothstep(p, 0.65, 0.82)

    const dockFactor = THREE.MathUtils.smoothstep(p, 0.65, 0.94)

    const heroX = isPortrait ? 0 : isCompact ? 0.55 : 1.55
    const explodeX = isPortrait ? 0 : isCompact ? 0.35 : 1.15
    const dockX = isPortrait ? 0 : isCompact ? -0.45 : -1.55

    const targetX =
      p < 0.65
        ? THREE.MathUtils.lerp(heroX, explodeX, explodeFactor)
        : THREE.MathUtils.lerp(explodeX, dockX, dockFactor)

    const targetY =
      (isPortrait ? -1.45 : isCompact ? -0.25 : -0.1) +
      Math.sin(elapsed * 1.3) * 0.055 * (1 - dockFactor * 0.5)

    const targetScale = THREE.MathUtils.lerp(
      isCompact ? 0.88 : 1.0,
      isCompact ? 0.76 : 0.84,
      dockFactor,
    )

    const lerpAlpha = 1 - Math.exp(-delta * 6.5)

    rootGroupRef.current.position.x = THREE.MathUtils.lerp(
      rootGroupRef.current.position.x,
      targetX,
      lerpAlpha,
    )
    rootGroupRef.current.position.y = THREE.MathUtils.lerp(
      rootGroupRef.current.position.y,
      targetY,
      lerpAlpha,
    )
    rootGroupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(rootGroupRef.current.scale.x, targetScale, lerpAlpha),
    )

    const pointerTiltY = isTouchPointer
      ? Math.sin(elapsed * 1.1) * 0.1 * (1 - dockFactor * 0.4)
      : state.pointer.x * 0.16 * (1 - dockFactor * 0.4)
    const pointerTiltX = isTouchPointer
      ? Math.cos(elapsed * 0.85) * 0.05
      : -state.pointer.y * 0.1

    const heroRotY = -0.18
    const explodeRotY = isPortrait ? 0.48 : 0.61
    const dockRotY = 0.24

    const baseRotY =
      p < 0.65
        ? THREE.MathUtils.lerp(heroRotY, explodeRotY, explodeFactor)
        : THREE.MathUtils.lerp(explodeRotY, dockRotY, dockFactor)

    const targetRotX =
      pointerTiltX + THREE.MathUtils.lerp(0.05, -0.08, explodeFactor)

    phoneGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      phoneGroupRef.current.rotation.y,
      baseRotY + pointerTiltY,
      lerpAlpha,
    )
    phoneGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      phoneGroupRef.current.rotation.x,
      targetRotX,
      lerpAlpha,
    )

    EXPLODED_LAYERS.forEach((layer, idx) => {
      const layerObj = layerRefs.current[idx]
      if (!layerObj) return

      const portraitY = idx === 0 ? 0.96 : idx === 1 ? 0 : -0.96
      const portraitZ = idx === 0 ? 0.46 : idx === 1 ? 0.84 : 1.22

      const destX = isPortrait ? 0 : layer.offsetX
      const destY = isPortrait ? portraitY : layer.offsetY
      const destZ = isPortrait ? portraitZ : layer.baseZ

      const targetZ = THREE.MathUtils.lerp(0.07, destZ, explodeFactor)
      const targetLayerX = THREE.MathUtils.lerp(0, destX, explodeFactor)
      const targetLayerY = THREE.MathUtils.lerp(0, destY, explodeFactor)
      const layerScale = THREE.MathUtils.lerp(
        0.55,
        isPortrait ? 0.88 : 1.0,
        explodeFactor,
      )

      layerObj.position.z = THREE.MathUtils.lerp(
        layerObj.position.z,
        targetZ,
        lerpAlpha,
      )
      layerObj.position.x = THREE.MathUtils.lerp(
        layerObj.position.x,
        targetLayerX,
        lerpAlpha,
      )
      layerObj.position.y = THREE.MathUtils.lerp(
        layerObj.position.y,
        targetLayerY,
        lerpAlpha,
      )
      layerObj.scale.setScalar(
        THREE.MathUtils.lerp(layerObj.scale.x, layerScale, lerpAlpha),
      )
      layerObj.visible = explodeFactor > 0.04
    })

    beaconIntensityRef.current = THREE.MathUtils.lerp(1.05, 0.45, dockFactor)
  })

  return (
    <>
      <ambientLight intensity={0.45} color="#cbd5e1" />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color="#f8fafc" />
      <pointLight position={[-3.5, 2, -2]} intensity={6} color="#f50000" distance={10} />
      <pointLight position={[3.5, -2.5, 2.5]} intensity={4.5} color="#0cc0df" distance={10} />

      <AdaptiveGuardianModel>
        <group
          ref={rootGroupRef}
          position={[isPortrait ? 0 : 1.55, isPortrait ? -1.45 : -0.1, 0]}
        >
          <SosPulseShader intensityRef={beaconIntensityRef} />

          <group ref={phoneGroupRef}>
            <GuardianPhoneMesh scrollProgressRef={scrollProgressRef}>
              {EXPLODED_LAYERS.map((layer, index) => (
                <group
                  key={layer.id}
                  ref={(el) => {
                    layerRefs.current[index] = el
                  }}
                  position={[0, 0, 0.08]}
                  visible={false}
                >
                  <mesh>
                    <planeGeometry args={[2.05, 0.7]} />
                    <meshBasicMaterial
                      map={layerTextures[index]}
                      transparent
                      depthWrite={false}
                      toneMapped={false}
                    />
                  </mesh>
                </group>
              ))}
            </GuardianPhoneMesh>
          </group>
        </group>
      </AdaptiveGuardianModel>
    </>
  )
}
