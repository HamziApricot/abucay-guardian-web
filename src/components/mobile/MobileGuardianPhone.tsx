import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  Float,
  Html,
  useGLTF,
  useTexture,
  useVideoTexture,
} from '@react-three/drei'
import * as THREE from 'three'

export interface MobileGuardianPhoneProps {
  scrollProgress: React.MutableRefObject<number>
  modelUrl?: string
  screenTextureUrl?: string
  videoTextureUrl?: string
}

const MOBILE_CALLOUTS = [
  {
    title: 'Covert SOS',
    detail: '3x Volume Press',
    position: [-0.85, 0.55, 0.25] as [number, number, number],
  },
  {
    title: 'Offline SMS',
    detail: 'Zero-Data Failover',
    position: [0.85, 0.25, 0.25] as [number, number, number],
  },
  {
    title: '3D Abucay Map',
    detail: 'Barangay Pins',
    position: [-0.75, -0.55, 0.25] as [number, number, number],
  },
]

const RADAR_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const RADAR_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uAlpha;
  varying vec2 vUv;
  void main() {
    float d = distance(vUv, vec2(0.5));
    float wave = fract(d * 3.2 - uTime * 0.85);
    float ring = smoothstep(0.84, 1.0, wave) * (1.0 - smoothstep(0.22, 0.5, d));
    gl_FragColor = vec4(uColor, ring * uAlpha);
  }
`

function StaticImageScreenLoader({
  url,
  onReady,
}: {
  url: string
  onReady: (tex: THREE.Texture) => void
}) {
  const texture = useTexture(url)
  useEffect(() => {
    onReady(texture)
  }, [texture, onReady])
  return null
}

function VideoScreenLoader({
  url,
  onReady,
}: {
  url: string
  onReady: (tex: THREE.Texture) => void
}) {
  const texture = useVideoTexture(url, {
    muted: true,
    loop: true,
    start: true,
    playsInline: true,
  })
  useEffect(() => {
    onReady(texture)
  }, [texture, onReady])
  return null
}

/**
 * Mobile-exclusive 3D scene that loads the compressed `.glb` phone model,
 * normalizes its bounding box, and maps the Abucay Guardian UI image or
 * looping video texture directly onto the `"screen"` / `"display"` mesh.
 */
export function MobileGuardianPhone({
  scrollProgress,
  modelUrl = '/models/guardian-phone-opt.glb',
  screenTextureUrl = '/textures/abucay-guardian-screen.webp',
  videoTextureUrl,
}: MobileGuardianPhoneProps) {
  const rigRef = useRef<THREE.Group>(null)
  const calloutsRef = useRef<THREE.Group>(null)
  const radarMatRef = useRef<THREE.ShaderMaterial>(null)
  const screenMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const [sosTriggered, setSosTriggered] = useState(false)

  const { viewport } = useThree()
  const { scene } = useGLTF(modelUrl)

  const radarUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#0cc0df') },
      uAlpha: { value: 0.5 },
    }),
    [],
  )

  const alertColor = useMemo(() => new THREE.Color('#f50000'), [])
  const standbyColor = useMemo(() => new THREE.Color('#0cc0df'), [])

  // Clone the GLTF scene and normalize scale to ~2.35 units tall
  const clonedPhone = useMemo(() => {
    const clone = scene.clone(true)
    const box = new THREE.Box3().setFromObject(clone)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxAxis = Math.max(size.x, size.y, size.z) || 1
    const normalizeFactor = 2.35 / maxAxis
    clone.scale.setScalar(normalizeFactor)
    clone.position.sub(center.multiplyScalar(normalizeFactor))
    return clone
  }, [scene])

  // Bind a MeshStandardMaterial to the "screen" / "display" mesh on mount
  useEffect(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.05,
    })
    screenMatRef.current = mat

    clonedPhone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        const name = mesh.name.toLowerCase()
        if (name.includes('screen') || name.includes('display')) {
          mesh.material = mat
        }
      }
    })

    return () => {
      mat.dispose()
      screenMatRef.current = null
    }
  }, [clonedPhone])

  const handleTextureReady = useCallback((tex: THREE.Texture) => {
    const mat = screenMatRef.current
    if (!mat) return

    const cloned = tex.clone()
    cloned.colorSpace = THREE.SRGBColorSpace
    cloned.flipY = false
    cloned.anisotropy = 4
    cloned.needsUpdate = true

    mat.map = cloned
    mat.emissiveMap = cloned
    mat.needsUpdate = true
  }, [])

  // Update screen glow tint when user taps the phone to test SOS
  useEffect(() => {
    const mat = screenMatRef.current
    if (!mat) return
    mat.emissive.set(sosTriggered ? '#fca5a5' : '#ffffff')
    mat.emissiveIntensity = sosTriggered ? 0.85 : 0.55
  }, [sosTriggered])

  const mobileScale = Math.min(0.76, viewport.width / 3.7)

  const handlePhoneTap = () => {
    setSosTriggered((prev) => !prev)
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([35, 25, 50])
    }
  }

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const progress = scrollProgress.current
    const isAlert = sosTriggered || progress > 0.3

    if (radarMatRef.current) {
      radarMatRef.current.uniforms.uTime.value += delta * (isAlert ? 1.7 : 0.9)
      radarMatRef.current.uniforms.uColor.value.lerp(
        isAlert ? alertColor : standbyColor,
        0.08,
      )
      radarMatRef.current.uniforms.uAlpha.value = THREE.MathUtils.lerp(
        radarMatRef.current.uniforms.uAlpha.value,
        isAlert ? 0.9 : 0.45,
        0.08,
      )
    }

    if (rigRef.current) {
      const targetRotY =
        Math.sin(progress * Math.PI) * 0.52 + Math.sin(t * 0.7) * 0.08
      const targetRotX = -0.1 + progress * 0.2
      const targetY = -0.78 + progress * 0.24

      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetRotY,
        0.1,
      )
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        targetRotX,
        0.1,
      )
      rigRef.current.position.y = THREE.MathUtils.lerp(
        rigRef.current.position.y,
        targetY,
        0.1,
      )
    }

    if (calloutsRef.current) {
      const visibility = Math.sin(
        Math.min(1, Math.max(0, (progress - 0.12) / 0.76)) * Math.PI,
      )
      calloutsRef.current.scale.setScalar(
        THREE.MathUtils.lerp(0.001, 1, visibility),
      )
    }
  })

  return (
    <group scale={mobileScale}>
      {videoTextureUrl ? (
        <VideoScreenLoader
          url={videoTextureUrl}
          onReady={handleTextureReady}
        />
      ) : (
        <StaticImageScreenLoader
          url={screenTextureUrl}
          onReady={handleTextureReady}
        />
      )}

      <ambientLight intensity={0.85} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.9} />
      <pointLight
        position={[-2, -1, 2.5]}
        intensity={1.2}
        color={sosTriggered ? '#f50000' : '#0cc0df'}
      />

      <group ref={rigRef} position={[0, -0.78, 0]} onClick={handlePhoneTap}>
        <Float speed={1.8} rotationIntensity={0.1} floatIntensity={0.18}>
          <primitive object={clonedPhone} />

          <Html
            position={[0, -1.32, 0.1]}
            center
            distanceFactor={4.2}
            style={{ pointerEvents: 'none' }}
          >
            <span className="whitespace-nowrap rounded-full border border-white/15 bg-[#090D16]/85 px-2.5 py-1 text-[10px] font-medium text-slate-200 shadow">
              {sosTriggered
                ? 'SOS Active • Tap Phone to Reset'
                : 'Tap 3D Phone to Test SOS'}
            </span>
          </Html>
        </Float>

        <mesh position={[0, 0, -0.2]}>
          <planeGeometry args={[3.3, 3.3]} />
          <shaderMaterial
            ref={radarMatRef}
            transparent
            depthWrite={false}
            uniforms={radarUniforms}
            vertexShader={RADAR_VERTEX}
            fragmentShader={RADAR_FRAGMENT}
          />
        </mesh>

        <group ref={calloutsRef} scale={0.001}>
          {MOBILE_CALLOUTS.map((item) => (
            <Html
              key={item.title}
              position={item.position}
              center
              distanceFactor={4.4}
              style={{ pointerEvents: 'none' }}
            >
              <div className="min-w-[98px] rounded-xl border border-[#0cc0df]/40 bg-[#090D16]/90 px-2.5 py-1.5 shadow-lg backdrop-blur-md">
                <p className="text-[10px] font-bold leading-tight text-white">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[8.5px] leading-tight text-[#0cc0df]">
                  {item.detail}
                </p>
              </div>
            </Html>
          ))}
        </group>
      </group>
    </group>
  )
}
