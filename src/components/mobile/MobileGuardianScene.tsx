import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, Html, Sparkles, Torus } from '@react-three/drei'
import * as THREE from 'three'
import { GuardianPhoneMesh } from '../canvas/GuardianPhoneMesh'

interface MobileSceneProps {
  scrollProgress: React.MutableRefObject<number>
}

const ORBIT_BADGES = [
  {
    label: 'Covert SOS',
    sub: '3x Volume Press',
    angle: 0.45,
    radius: 1.06,
    yOffset: 0.72,
    zOffset: 0.34,
  },
  {
    label: 'Offline SMS',
    sub: 'Zero-Data Failover',
    angle: 2.65,
    radius: 1.06,
    yOffset: 0.18,
    zOffset: 0.56,
  },
  {
    label: '3D Abucay Map',
    sub: 'Live Barangay Pins',
    angle: 4.7,
    radius: 0.96,
    yOffset: -0.72,
    zOffset: 0.44,
  },
]

/**
 * Portrait-native R3F 3D scene for mobile viewports (`< 768px`) featuring
 * multi-stage scroll choreography, dual counter-rotating 3D telemetry rings,
 * the full Guardian 3D phone & live screen, orbital badges, and tap haptics.
 */
export function MobileGuardianScene({ scrollProgress }: MobileSceneProps) {
  const phoneGroupRef = useRef<THREE.Group>(null)
  const badgesGroupRef = useRef<THREE.Group>(null)
  const badgeItemRefs = useRef<(THREE.Group | null)[]>([])
  const outerRingRef = useRef<THREE.Mesh>(null)
  const innerRingRef = useRef<THREE.Mesh>(null)
  const pulseMatRef = useRef<THREE.ShaderMaterial>(null)
  const [sosActive, setSosActive] = useState(false)

  const { viewport } = useThree()
  const responsiveScale = Math.min(0.7, viewport.width / 3.95)

  const pulseUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#f50000') },
      uIntensity: { value: 0.65 },
    }),
    [],
  )

  const targetAlertColor = useMemo(() => new THREE.Color('#f50000'), [])
  const targetStandbyColor = useMemo(() => new THREE.Color('#0cc0df'), [])

  useEffect(() => {
    const mat = pulseMatRef.current
    return () => {
      mat?.dispose()
    }
  }, [])

  const handleTapPhone = () => {
    setSosActive((prev) => !prev)
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([40, 30, 60])
    }
  }

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const p = THREE.MathUtils.clamp(scrollProgress.current, 0, 1)
    const alertMode = sosActive || p > 0.25

    // Phase weights:
    // 0.00 - 0.28: Hero bottom-docked
    // 0.28 - 0.72: Rises to center, 34-deg orbit, Z-exploded orbital pills
    // 0.72 - 1.00: Showcase spin & handoff
    const midFactor =
      p < 0.28
        ? THREE.MathUtils.smoothstep(p, 0.14, 0.34)
        : 1 - THREE.MathUtils.smoothstep(p, 0.72, 0.94)
    const endFactor = THREE.MathUtils.smoothstep(p, 0.72, 1.0)

    if (pulseMatRef.current) {
      pulseMatRef.current.uniforms.uTime.value += delta * (alertMode ? 1.9 : 0.95)
      pulseMatRef.current.uniforms.uColor.value.lerp(
        alertMode ? targetAlertColor : targetStandbyColor,
        0.08,
      )
      pulseMatRef.current.uniforms.uIntensity.value = THREE.MathUtils.lerp(
        pulseMatRef.current.uniforms.uIntensity.value,
        alertMode ? 0.98 : 0.48,
        0.08,
      )
    }

    // Dual counter-rotating 3D gyroscope telemetry rings
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * (alertMode ? 0.55 : 0.22)
      outerRingRef.current.rotation.x = THREE.MathUtils.lerp(
        outerRingRef.current.rotation.x,
        0.65 + p * 0.8,
        0.08,
      )
      outerRingRef.current.rotation.y = Math.sin(t * 0.6) * 0.35
      outerRingRef.current.scale.setScalar(
        THREE.MathUtils.lerp(0.95, 1.18, midFactor),
      )
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * (alertMode ? 0.72 : 0.32)
      innerRingRef.current.rotation.y = THREE.MathUtils.lerp(
        innerRingRef.current.rotation.y,
        -0.5 + p * 1.1,
        0.08,
      )
      innerRingRef.current.rotation.x = Math.cos(t * 0.5) * 0.3
    }

    // Phone multi-stage 3D position, rotation, and scale
    if (phoneGroupRef.current) {
      const targetRotY =
        Math.sin(p * Math.PI) * 0.62 +
        endFactor * 0.45 +
        Math.sin(t * 0.85) * 0.1
      const targetRotX = -0.08 - midFactor * 0.14 + endFactor * 0.22
      const targetRotZ = Math.sin(p * Math.PI * 2) * 0.06

      // Starts low (-0.84) under top copy, rises toward center (-0.22) as top copy fades
      const targetY =
        THREE.MathUtils.lerp(-0.84, -0.22, midFactor) - endFactor * 0.28
      const targetScale = THREE.MathUtils.lerp(1.0, 1.08, midFactor) - endFactor * 0.12

      phoneGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        phoneGroupRef.current.rotation.y,
        targetRotY,
        0.1,
      )
      phoneGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        phoneGroupRef.current.rotation.x,
        targetRotX,
        0.1,
      )
      phoneGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        phoneGroupRef.current.rotation.z,
        targetRotZ,
        0.1,
      )
      phoneGroupRef.current.position.y = THREE.MathUtils.lerp(
        phoneGroupRef.current.position.y,
        targetY,
        0.1,
      )
      phoneGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(phoneGroupRef.current.scale.x, targetScale, 0.1),
      )
    }

    // Fan out the 3 orbital feature badges along X/Y/Z during mid-scroll
    if (badgesGroupRef.current) {
      badgesGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(0.001, 1, midFactor),
      )
      badgesGroupRef.current.rotation.z = Math.sin(t * 0.55) * 0.05

      ORBIT_BADGES.forEach((badge, idx) => {
        const item = badgeItemRefs.current[idx]
        if (!item) return
        item.position.z = THREE.MathUtils.lerp(0.08, badge.zOffset, midFactor)
        item.position.y =
          badge.yOffset + Math.sin(t * 1.4 + idx * 1.3) * 0.06 * midFactor
      })
    }
  })

  return (
    <group scale={responsiveScale}>
      <ambientLight intensity={0.65} color="#cbd5e1" />
      <directionalLight position={[2.5, 4, 3]} intensity={1.85} color="#f8fafc" />
      <pointLight
        position={[-2.5, -1, 2.5]}
        intensity={3.6}
        color={sosActive ? '#f50000' : '#0cc0df'}
        distance={9}
      />

      <Sparkles
        count={24}
        scale={3.4}
        size={1.6}
        speed={0.35}
        opacity={0.42}
        color="#94a3b8"
      />

      {/* Main 3D Phone + Gyro Rings + Shockwave Rig */}
      <group
        ref={phoneGroupRef}
        position={[0, -0.84, 0]}
        onClick={handleTapPhone}
      >
        <Float speed={2.1} rotationIntensity={0.12} floatIntensity={0.18}>
          <GuardianPhoneMesh
            scrollProgressRef={scrollProgress}
            sosTriggered={sosActive}
          />

          <Html
            position={[0, -1.78, 0.1]}
            center
            distanceFactor={4.4}
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap rounded-full border border-white/15 bg-black/80 px-2.5 py-1 text-[10px] font-medium text-white shadow-lg">
              {sosActive ? 'SOS Signal Active • Tap to Reset' : 'Tap 3D Phone to Test SOS'}
            </div>
          </Html>
        </Float>

        {/* Counter-Rotating 3D Gyroscope Rings */}
        <Torus
          ref={outerRingRef}
          args={[1.65, 0.014, 12, 72]}
          position={[0, 0, -0.18]}
        >
          <meshBasicMaterial
            color={sosActive ? '#f50000' : '#0cc0df'}
            transparent
            opacity={0.46}
          />
        </Torus>

        <Torus
          ref={innerRingRef}
          args={[1.38, 0.012, 12, 64]}
          position={[0, 0, -0.12]}
        >
          <meshBasicMaterial color="#f50000" transparent opacity={0.36} />
        </Torus>

        {/* Expanding GLSL Radar Ring Behind Phone */}
        <mesh position={[0, 0.05, -0.25]}>
          <planeGeometry args={[3.9, 3.9]} />
          <shaderMaterial
            ref={pulseMatRef}
            transparent
            depthWrite={false}
            uniforms={pulseUniforms}
            vertexShader={`
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `}
            fragmentShader={`
              uniform float uTime;
              uniform vec3 uColor;
              uniform float uIntensity;
              varying vec2 vUv;
              void main() {
                float dist = distance(vUv, vec2(0.5));
                float ring = fract(dist * 3.0 - uTime * 0.8);
                float alpha = smoothstep(0.85, 1.0, ring) * (1.0 - smoothstep(0.25, 0.5, dist));
                gl_FragColor = vec4(uColor, alpha * uIntensity);
              }
            `}
          />
        </mesh>

        {/* Portrait-Safe Orbital Feature Pills */}
        <group ref={badgesGroupRef} scale={0.001}>
          {ORBIT_BADGES.map((badge, idx) => {
            const x = Math.cos(badge.angle) * badge.radius
            return (
              <group
                key={badge.label}
                ref={(el) => {
                  badgeItemRefs.current[idx] = el
                }}
                position={[x, badge.yOffset, badge.zOffset]}
              >
                <Html
                  center
                  distanceFactor={4.3}
                  style={{ pointerEvents: 'none' }}
                >
                  <div className="min-w-[108px] rounded-xl border border-[#0cc0df]/40 bg-[#090D16]/92 px-2.5 py-1.5 text-left shadow-lg backdrop-blur-md">
                    <p className="text-[10px] font-bold leading-tight text-white">
                      {badge.label}
                    </p>
                    <p className="mt-0.5 text-[8.5px] leading-tight text-[#0cc0df]">
                      {badge.sub}
                    </p>
                  </div>
                </Html>
              </group>
            )
          })}
        </group>
      </group>
    </group>
  )
}
