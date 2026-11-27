import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface SosPulseShaderProps {
  intensityRef: React.MutableRefObject<number>
  position?: [number, number, number]
  scale?: number
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorSecondary;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float dist = length(centered);

    // Smooth radial outer fade
    float radialMask = 1.0 - smoothstep(0.65, 1.0, dist);
    if (radialMask <= 0.001) discard;

    // Three expanding concentric emergency waves
    float wave1 = fract(dist * 2.2 - uTime * 0.55);
    float ring1 = smoothstep(0.06, 0.0, abs(wave1 - 0.5));

    float wave2 = fract(dist * 2.2 - uTime * 0.55 + 0.33);
    float ring2 = smoothstep(0.045, 0.0, abs(wave2 - 0.5));

    // Static precision radar reticle rings
    float reticle1 = smoothstep(0.012, 0.0, abs(dist - 0.42)) * 0.35;
    float reticle2 = smoothstep(0.012, 0.0, abs(dist - 0.72)) * 0.22;

    // Subtle radar sweep angle
    float angle = atan(centered.y, centered.x);
    float sweep = smoothstep(0.7, 0.0, mod(angle + uTime * 1.4, 6.283185)) * 0.25 * (1.0 - dist);

    // Core crimson-amber glow
    float coreGlow = exp(-dist * 3.1) * 0.65;

    vec3 color = mix(uColorPrimary, uColorSecondary, smoothstep(0.25, 0.85, dist));
    float alpha = (ring1 * 0.75 + ring2 * 0.45 + reticle1 + reticle2 + sweep + coreGlow) * radialMask * uIntensity;

    gl_FragColor = vec4(color * (1.15 + ring1 * 0.5), clamp(alpha, 0.0, 0.92));
  }
`

/**
 * Custom GLSL emergency beacon ring rendered behind the 3D smartphone.
 * Uniforms are mutated directly in useFrame to maintain a steady 60 fps.
 */
export function SosPulseShader({
  intensityRef,
  position = [0, 0, -0.65],
  scale = 5.4,
}: SosPulseShaderProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uColorPrimary: { value: new THREE.Color('#f50000') },
      uColorSecondary: { value: new THREE.Color('#0cc0df') },
    }),
    [],
  )

  useFrame(({ clock }) => {
    if (!materialRef.current) return
    materialRef.current.uniforms.uTime.value = clock.getElapsedTime()
    materialRef.current.uniforms.uIntensity.value = intensityRef.current
  })

  return (
    <mesh position={position} scale={[scale, scale, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}
