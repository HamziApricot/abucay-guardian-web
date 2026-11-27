import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Canvas, type RootState } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { ShieldAlert, Signal, Smartphone } from 'lucide-react'
import {
  useGpuCapability,
  type FallbackReason,
} from '../../hooks/useGpuCapability'

const HeroPhoneScene = lazy(() =>
  import('./HeroPhoneScene').then((mod) => ({ default: mod.HeroPhoneScene })),
)

interface SceneContainerProps {
  scrollProgressRef: React.MutableRefObject<number>
  wrapperRef?: React.RefObject<HTMLDivElement | null>
}

interface ErrorBoundaryState {
  hasError: boolean
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

const REASON_LABELS: Record<FallbackReason | 'context-lost', string> = {
  ok: 'ADAPTIVE MODE',
  'reduced-motion': 'REDUCED MOTION',
  'save-data': 'DATA SAVER ACTIVE',
  'low-gpu': 'LITE GPU MODE',
  'no-webgl': 'WEBGL UNAVAILABLE',
  'context-lost': 'WEBGL RECOVERY',
}

function PhoneFallbackRender({
  reason = 'low-gpu',
}: {
  reason?: FallbackReason | 'context-lost'
}) {
  return (
    <div className="pointer-events-none flex h-full w-full items-end justify-center pb-8 md:items-center md:justify-end md:pr-6 md:pb-0 lg:pr-20">
      <div className="relative flex h-[340px] w-[185px] flex-col justify-between rounded-[2rem] border border-slate-700/70 bg-[#0B1120]/95 p-4 shadow-[0_0_80px_-12px_rgba(239,68,68,0.42)] sm:h-[430px] sm:w-[225px]">
        <div className="flex items-center justify-between font-mono text-[10px] text-[#0cc0df]">
          <span>ABUCAY MESH</span>
          <span className="flex items-center gap-1">
            <Signal className="h-3 w-3" /> LTE+SMS
          </span>
        </div>

        <div className="relative mx-auto flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
          <div className="animate-radar-ring absolute inset-0 rounded-full border border-[#f50000]/60" />
          <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#f50000] to-[#990000] shadow-[0_0_32px_rgba(245,0,0,0.65)] sm:h-24 sm:w-24">
            <ShieldAlert className="h-6 w-6 text-white" />
            <span className="mt-1 font-display text-sm font-bold tracking-wider text-white">
              SOS
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#0cc0df]/35 bg-slate-900/90 p-2.5 text-[11px]">
          <div className="flex items-center gap-1.5 font-mono text-[#0cc0df]">
            <Smartphone className="h-3.5 w-3.5" />
            {REASON_LABELS[reason]}
          </div>
          <p className="mt-1 hidden text-slate-400 sm:block">
            Lightweight sequence active for battery &amp; 4G/LTE efficiency.
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Sticky 3D WebGL viewport container with adaptive DPR (`[1, 1.5]` -> `1`),
 * `PerformanceMonitor`, conditional Bloom post-processing, procedural studio
 * Lightformers, WebGL context-lost recovery, and Data Saver / reduced-motion fallback.
 */
export function SceneContainer({
  scrollProgressRef,
  wrapperRef,
}: SceneContainerProps) {
  const { canRenderWebGL, reason, ready } = useGpuCapability()
  const [highQuality, setHighQuality] = useState(true)
  const [contextLost, setContextLost] = useState(false)
  const canvasElRef = useRef<HTMLCanvasElement | null>(null)

  const handleContextLost = useCallback((event: Event) => {
    event.preventDefault()
    setContextLost(true)
  }, [])

  const handleContextRestored = useCallback(() => {
    setContextLost(false)
  }, [])

  const handleCreated = useCallback(
    ({ gl }: RootState) => {
      const el = gl.domElement
      canvasElRef.current = el
      el.addEventListener('webglcontextlost', handleContextLost, false)
      el.addEventListener('webglcontextrestored', handleContextRestored, false)
    },
    [handleContextLost, handleContextRestored],
  )

  useEffect(() => {
    return () => {
      const el = canvasElRef.current
      if (!el) return
      el.removeEventListener('webglcontextlost', handleContextLost, false)
      el.removeEventListener(
        'webglcontextrestored',
        handleContextRestored,
        false,
      )
    }
  }, [handleContextLost, handleContextRestored])

  if ((ready && !canRenderWebGL) || contextLost) {
    return (
      <div ref={wrapperRef} className="pointer-events-none fixed inset-0 z-0">
        <PhoneFallbackRender reason={contextLost ? 'context-lost' : reason} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090D16]/85 via-[#090D16]/30 to-[#090D16]/90 md:hidden" />
      </div>
    )
  }

  return (
    <div
      ref={wrapperRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    >
      <CanvasErrorBoundary fallback={<PhoneFallbackRender reason="no-webgl" />}>
        <Suspense fallback={null}>
          <Canvas
            // Cap DPR at 1.5 on capable phones; drop to 1x if frame budget dips
            dpr={highQuality ? [1, 1.5] : 1}
            camera={{ position: [0, 0, 5.5], fov: 40 }}
            gl={{
              antialias: highQuality,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            onCreated={handleCreated}
            style={{ pointerEvents: 'none' }}
          >
            <PerformanceMonitor
              onDecline={() => setHighQuality(false)}
              onIncline={() => setHighQuality(true)}
            />

            {/* Procedural studio environment (zero external HDR fetch on 4G/LTE) */}
            <Environment resolution={highQuality ? 256 : 64}>
              <Lightformer
                form="rect"
                intensity={2.4}
                color="#f8fafc"
                position={[3, 4, 3]}
                scale={[6, 3, 1]}
              />
              <Lightformer
                form="rect"
                intensity={3.0}
                color="#f50000"
                position={[-4, 1, -2]}
                scale={[5, 4, 1]}
              />
              <Lightformer
                form="ring"
                intensity={1.8}
                color="#0cc0df"
                position={[4, -2, -1]}
                scale={3}
              />
            </Environment>

            <HeroPhoneScene scrollProgressRef={scrollProgressRef} />

            {/* Keep core 3D motion & GLSL pulse on all devices; toggle Bloom only on stronger GPUs */}
            {highQuality && (
              <EffectComposer multisampling={0}>
                <Bloom
                  intensity={0.6}
                  luminanceThreshold={0.85}
                  mipmapBlur
                />
              </EffectComposer>
            )}
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
      {/* Mobile gradient scrim keeps white headlines readable over the 3D scene */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#090D16]/85 via-[#090D16]/25 to-[#090D16]/90 md:hidden" />
    </div>
  )
}
