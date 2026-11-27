import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, RoundedBox, Sparkles, Torus } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence, motion } from 'motion/react'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Pause,
  Phone,
  Play,
  Rotate3D,
  Smartphone,
  User,
  Users,
} from 'lucide-react'
import * as THREE from 'three'
import { useGpuCapability } from '../../hooks/useGpuCapability'

gsap.registerPlugin(ScrollTrigger)

interface AppScreenItem {
  id: 'home' | 'hotlines' | 'guide' | 'tracker' | 'family' | 'profile'
  label: string
  title: string
  tag: string
  image: string
  description: string
  highlights: string[]
  icon: typeof Home
  accent: 'red' | 'blue'
}

const APP_SCREENS: AppScreenItem[] = [
  {
    id: 'home',
    label: 'Home',
    title: 'One-Tap SOS Command Home',
    tag: '01 // HOME SCREEN',
    image: '/screens/home.jpg',
    description:
      'Instant SOS Emergency button in a high-contrast navy header, paired with 6 quick-action shortcuts and one-tap 911 / MDRRMO calling.',
    highlights: [
      'Central SOS Emergency trigger',
      '6 Quick Actions grid',
      'Direct 911 & MDRRMO quick call',
    ],
    icon: Home,
    accent: 'red',
  },
  {
    id: 'hotlines',
    label: 'Hotlines',
    title: 'Abucay Emergency & Utility Hotlines',
    tag: '02 // DIRECTORY',
    image: '/screens/hotline.jpg',
    description:
      'Searchable directory of local responders across Abucay with category chips for Emergency, Medical, and Police contacts.',
    highlights: [
      '911 Emergency & MDRRMO-Abucay',
      'RHU Medical & PNP Police lines',
      'Instant search & category filters',
    ],
    icon: Phone,
    accent: 'blue',
  },
  {
    id: 'guide',
    label: 'Guide',
    title: 'Offline Survival & Response Procedures',
    tag: '03 // OFFLINE GUIDES',
    image: '/screens/guide.jpg',
    description:
      '20 locally cached emergency protocols covering Earthquakes (Lindol), Typhoons & Flooding (Bagyo at Baha), and Fires (Sunog).',
    highlights: [
      'Works 100% offline during blackouts',
      '9-step bilingual (EN/Tagalog) protocols',
      'Embedded quick hotline buttons',
    ],
    icon: BookOpen,
    accent: 'blue',
  },
  {
    id: 'tracker',
    label: 'Tracker',
    title: 'Live 3D Family Distress Tracker',
    tag: '04 // LIVE TRACKER',
    image: '/screens/tracker.jpg',
    description:
      '3D extruded building map with radar overlay, real-time SOS distress alerts, GPS accuracy readout, and family battery telemetry.',
    highlights: [
      '3D Liberty map + weather radar toggle',
      'Live IN DANGER alert banner',
      'Per-member battery & active status',
    ],
    icon: MapPin,
    accent: 'red',
  },
  {
    id: 'family',
    label: 'Family',
    title: 'Family Hub & Circle Protection',
    tag: '05 // FAMILY HUB',
    image: '/screens/family.jpg',
    description:
      'Manage protected household members, pair instantly via QR My Code, check battery levels, and jump to locate or call anyone.',
    highlights: [
      'Add Someone & QR code pairing',
      'Role filters (Parent, Sibling, Friend)',
      'One-tap locate & call actions',
    ],
    icon: Users,
    accent: 'blue',
  },
  {
    id: 'profile',
    label: 'Profile',
    title: 'Verified Citizen Guardian Profile',
    tag: '06 // IDENTITY',
    image: '/screens/profile.jpg',
    description:
      'Verified Citizen status with your unique shareable Guardian Code, primary +63 emergency contact, and Abucay municipality assignment.',
    highlights: [
      'Verified Citizen identity badge',
      'Unique Guardian pairing code',
      'Municipality & service assignment',
    ],
    icon: User,
    accent: 'blue',
  },
]

interface ExplorePhoneMeshProps {
  activeScreen: AppScreenItem
  dragYawRef: React.MutableRefObject<number>
  spinOffsetRef: React.MutableRefObject<number>
}

function ExplorePhoneMesh({
  activeScreen,
  dragYawRef,
  spinOffsetRef,
}: ExplorePhoneMeshProps) {
  const groupRef = useRef<THREE.Group>(null)
  const ringRef = useRef<THREE.Mesh>(null)
  const screenMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const texturesMapRef = useRef<Map<string, THREE.Texture>>(new Map())

  const [texturesReady, setTexturesReady] = useState(false)

  // Preload all 6 real app screenshots once
  useEffect(() => {
    let active = true
    const loader = new THREE.TextureLoader()
    const loadedMap = texturesMapRef.current

    Promise.all(
      APP_SCREENS.map(
        (screen) =>
          new Promise<void>((resolve) => {
            loader.load(
              screen.image,
              (tex) => {
                tex.colorSpace = THREE.SRGBColorSpace
                tex.anisotropy = 4
                loadedMap.set(screen.id, tex)
                resolve()
              },
              undefined,
              () => resolve(),
            )
          }),
      ),
    ).then(() => {
      if (active) setTexturesReady(true)
    })

    return () => {
      active = false
      loadedMap.forEach((tex) => tex.dispose())
      loadedMap.clear()
    }
  }, [])

  // Swap screen texture immediately whenever the selected screen changes
  useEffect(() => {
    const mat = screenMatRef.current
    const tex = texturesMapRef.current.get(activeScreen.id)
    if (!mat || !tex) return
    mat.map = tex
    mat.needsUpdate = true
  }, [activeScreen.id, texturesReady])

  const initialColor = useMemo(() => new THREE.Color('#0B1120'), [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const lerpAlpha = 1 - Math.exp(-delta * 8.5)

    if (groupRef.current) {
      const targetRotY =
        dragYawRef.current +
        spinOffsetRef.current +
        state.pointer.x * 0.14 +
        Math.sin(t * 0.9) * 0.06
      const targetRotX = -state.pointer.y * 0.08 + Math.cos(t * 0.7) * 0.03

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        lerpAlpha,
      )
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        lerpAlpha,
      )
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.35
      ringRef.current.rotation.x = 0.75 + Math.sin(t * 0.6) * 0.12
    }
  })

  const ringColor = activeScreen.accent === 'red' ? '#f50000' : '#0cc0df'

  return (
    <>
      <ambientLight intensity={0.75} color="#e2e8f0" />
      <directionalLight position={[4, 6, 5]} intensity={1.9} color="#ffffff" />
      <pointLight
        position={[-3, 1.5, -2]}
        intensity={5.5}
        color="#f50000"
        distance={10}
      />
      <pointLight
        position={[3, -2, 2.5]}
        intensity={4.5}
        color="#0cc0df"
        distance={10}
      />

      <Sparkles
        count={22}
        scale={4.2}
        size={1.6}
        speed={0.3}
        opacity={0.35}
        color="#0cc0df"
      />

      <group ref={groupRef}>
        <Float speed={1.9} rotationIntensity={0.08} floatIntensity={0.14}>
          {/* Metallic Chassis */}
          <RoundedBox args={[1.56, 3.24, 0.14]} radius={0.14} smoothness={4}>
            <meshStandardMaterial
              color="#1e293b"
              metalness={0.85}
              roughness={0.22}
            />
          </RoundedBox>

          {/* Inner Dark Frame Bezel */}
          <RoundedBox args={[1.48, 3.16, 0.145]} radius={0.12} smoothness={4}>
            <meshStandardMaterial
              color="#050810"
              metalness={0.3}
              roughness={0.4}
            />
          </RoundedBox>

          {/* Hardware Keys */}
          <mesh position={[-0.79, 0.55, 0]}>
            <boxGeometry args={[0.03, 0.28, 0.05]} />
            <meshStandardMaterial
              color="#f50000"
              metalness={0.7}
              roughness={0.25}
              emissive="#880000"
              emissiveIntensity={0.6}
            />
          </mesh>
          <mesh position={[-0.79, 0.18, 0]}>
            <boxGeometry args={[0.03, 0.28, 0.05]} />
            <meshStandardMaterial
              color="#475569"
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0.79, 0.38, 0]}>
            <boxGeometry args={[0.03, 0.36, 0.05]} />
            <meshStandardMaterial
              color="#475569"
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>

          {/* Real App Screenshot Screen Surface */}
          <mesh position={[0, 0, 0.075]}>
            <planeGeometry args={[1.38, 2.98]} />
            <meshBasicMaterial
              ref={screenMatRef}
              color={texturesReady ? '#ffffff' : initialColor}
              toneMapped={false}
            />
          </mesh>

          {/* Front Camera Pill */}
          <mesh position={[0, 1.4, 0.077]}>
            <capsuleGeometry args={[0.026, 0.14, 4, 8]} />
            <meshBasicMaterial color="#020617" />
          </mesh>

          {/* Rear Camera Bump */}
          <RoundedBox
            args={[0.52, 0.56, 0.05]}
            radius={0.08}
            smoothness={3}
            position={[0.38, 1.1, -0.08]}
          >
            <meshStandardMaterial
              color="#0f172a"
              metalness={0.9}
              roughness={0.18}
            />
          </RoundedBox>
        </Float>

        {/* Orbiting Holographic Halo Ring */}
        <Torus
          ref={ringRef}
          args={[1.95, 0.014, 12, 72]}
          position={[0, 0, -0.22]}
        >
          <meshBasicMaterial color={ringColor} transparent opacity={0.42} />
        </Torus>
      </group>
    </>
  )
}

class ExploreErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

function ExploreCssFallback({ activeScreen }: { activeScreen: AppScreenItem }) {
  return (
    <div className="flex h-full items-center justify-center py-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeScreen.id}
          initial={{ opacity: 0, rotateY: -22, scale: 0.94 }}
          animate={{ opacity: 1, rotateY: 0, scale: 1 }}
          exit={{ opacity: 0, rotateY: 22, scale: 0.94 }}
          transition={{ duration: 0.35 }}
          style={{ transformPerspective: 900 }}
          className="relative w-[220px] overflow-hidden rounded-[2rem] border-4 border-slate-700 bg-[#050810] p-1.5 shadow-[0_24px_70px_rgba(12,192,223,0.22)] sm:w-[245px]"
        >
          <img
            src={activeScreen.image}
            alt={activeScreen.title}
            className="aspect-[9/19.5] w-full rounded-[1.5rem] object-cover"
          />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/**
 * Interactive "Explore the App" section positioned before the Live 3D Abucay Map Sandbox.
 * Displays an animated, rotatable 3D phone running all 6 real Abucay Guardian screens
 * with clickable tab navigation, Prev/Next controls, and Auto-Play tour.
 */
export function AppExploreDemo() {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)

  const dragYawRef = useRef(0)
  const spinOffsetRef = useRef(0)
  const dragStartXRef = useRef<number | null>(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)
  const [isInView, setIsInView] = useState(false)
  const { canRenderWebGL, ready } = useGpuCapability()

  const activeScreen = APP_SCREENS[activeIndex]

  const selectScreen = (index: number) => {
    const normalized = (index + APP_SCREENS.length) % APP_SCREENS.length
    if (normalized !== activeIndex) {
      // Trigger a crisp 360-degree 3D flip whenever switching screens
      spinOffsetRef.current += Math.PI * 2
      setActiveIndex(normalized)
    }
  }

  useEffect(() => {
    if (!autoPlay) return
    const timer = window.setInterval(() => {
      spinOffsetRef.current += Math.PI * 2
      setActiveIndex((prev) => (prev + 1) % APP_SCREENS.length)
    }, 3600)
    return () => window.clearInterval(timer)
  }, [autoPlay])

  // Pause WebGL render loop when scrolled off-screen to preserve mobile battery
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting)
      },
      { rootMargin: '250px' },
    )
    observer.observe(section)

    return () => observer.disconnect()
  }, [])

  // GSAP ScrollTrigger parallax & 3D stage reveal
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      if (glowRef.current) {
        gsap.fromTo(
          glowRef.current,
          { y: -60 },
          {
            y: 60,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      }

      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: 40, opacity: 0.35 },
          {
            y: -14,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 95%',
              end: 'top 42%',
              scrub: true,
            },
          },
        )
      }

      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          {
            transformPerspective: 1000,
            rotateX: 14,
            y: 56,
            scale: 0.9,
            opacity: 0.45,
          },
          {
            rotateX: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 92%',
              end: 'top 35%',
              scrub: true,
            },
          },
        )
      }
    }, sectionRef)

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120)

    return () => {
      window.clearTimeout(refreshTimer)
      ctx.revert()
    }
  }, [])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return
    const dx = e.clientX - dragStartXRef.current
    dragStartXRef.current = e.clientX
    dragYawRef.current = THREE.MathUtils.clamp(
      dragYawRef.current + dx * 0.012,
      -1.15,
      1.15,
    )
  }

  const handlePointerUp = () => {
    dragStartXRef.current = null
  }

  return (
    <section
      id="explore-app"
      ref={sectionRef}
      className="relative z-20 overflow-hidden border-t border-slate-800/80 bg-[#090D16] py-20 sm:py-28"
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-1/4 left-1/2 h-96 w-[560px] -translate-x-1/2 rounded-full bg-[#f50000]/10 blur-[120px] will-change-transform"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div
          ref={headerRef}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between will-change-transform"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0cc0df]/40 bg-[#0cc0df]/10 px-3.5 py-1 font-mono text-xs font-medium text-[#0cc0df]">
              <Smartphone className="h-3.5 w-3.5 text-[#f50000]" />
              INTERACTIVE 3D DEMO // 6 SCREENS
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Explore the{' '}
              <span className="bg-gradient-to-r from-[#f50000] to-[#0cc0df] bg-clip-text text-transparent">
                App.
              </span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">
              Navigate through every screen of the mobile client inside an
              interactive 3D device. Drag to rotate or tap any tab below to
              preview the live workflow.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => setAutoPlay((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold transition ${
                autoPlay
                  ? 'border-[#f50000]/60 bg-[#f50000]/15 text-[#f50000]'
                  : 'border-[#0cc0df]/40 bg-[#0cc0df]/10 text-[#0cc0df] hover:bg-[#0cc0df]/20'
              }`}
            >
              {autoPlay ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause Tour
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Auto Tour
                </>
              )}
            </motion.button>

            <button
              type="button"
              onClick={() => selectScreen(activeIndex - 1)}
              aria-label="Previous screen"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-[#0F1624] text-slate-200 transition hover:border-[#0cc0df]/60 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => selectScreen(activeIndex + 1)}
              aria-label="Next screen"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-[#0F1624] text-slate-200 transition hover:border-[#0cc0df]/60 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive 3D Phone Stage + Screen Navigation */}
        <div
          ref={stageRef}
          className="mt-10 grid items-center gap-8 rounded-3xl border border-slate-800/90 bg-[#0F1624]/80 p-4 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)] will-change-transform sm:p-8 lg:grid-cols-12"
        >
          {/* Left: 3D Phone Stage + Interactive Bottom Nav Bar */}
          <div className="flex flex-col items-center lg:col-span-6">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              style={{ touchAction: 'pan-y' }}
              className="relative h-[420px] w-full cursor-grab active:cursor-grabbing sm:h-[470px]"
            >
              <div className="pointer-events-none absolute top-2 left-2 z-10 inline-flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-[#090D16]/85 px-2.5 py-1 font-mono text-[10px] text-slate-300">
                <Rotate3D className="h-3 w-3 text-[#0cc0df]" />
                DRAG TO ROTATE 3D
              </div>

              {ready && !canRenderWebGL ? (
                <ExploreCssFallback activeScreen={activeScreen} />
              ) : (
                <ExploreErrorBoundary
                  fallback={<ExploreCssFallback activeScreen={activeScreen} />}
                >
                  <Suspense
                    fallback={<ExploreCssFallback activeScreen={activeScreen} />}
                  >
                    <Canvas
                      dpr={[1, 1.5]}
                      frameloop={isInView ? 'always' : 'demand'}
                      camera={{ position: [0, 0, 4.9], fov: 40 }}
                      gl={{
                        antialias: true,
                        alpha: true,
                        powerPreference: 'high-performance',
                      }}
                      style={{ touchAction: 'pan-y' }}
                    >
                      <ExplorePhoneMesh
                        activeScreen={activeScreen}
                        dragYawRef={dragYawRef}
                        spinOffsetRef={spinOffsetRef}
                      />
                    </Canvas>
                  </Suspense>
                </ExploreErrorBoundary>
              )}
            </div>

            {/* Interactive 6-Tab App Navigation Bar */}
            <div className="mt-2 grid w-full max-w-md grid-cols-6 gap-1 rounded-2xl border border-slate-800 bg-[#090D16]/95 p-1.5">
              {APP_SCREENS.map((screen, idx) => {
                const Icon = screen.icon
                const isActive = idx === activeIndex
                return (
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    key={screen.id}
                    type="button"
                    onClick={() => selectScreen(idx)}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl py-2 font-mono text-[10px] transition ${
                      isActive
                        ? screen.accent === 'red'
                          ? 'bg-[#f50000]/20 font-semibold text-[#f50000] ring-1 ring-[#f50000]/50'
                          : 'bg-[#0cc0df]/20 font-semibold text-[#0cc0df] ring-1 ring-[#0cc0df]/50'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{screen.label}</span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* Right: Active Screen Details + 6-Screen Selector Grid */}
          <div className="space-y-6 lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeScreen.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl border border-slate-800 bg-[#090D16]/90 p-5 sm:p-6"
              >
                <div
                  className={`font-mono text-[11px] font-semibold tracking-wider ${
                    activeScreen.accent === 'red'
                      ? 'text-[#f50000]'
                      : 'text-[#0cc0df]'
                  }`}
                >
                  {activeScreen.tag}
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  {activeScreen.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {activeScreen.description}
                </p>

                <ul className="mt-4 space-y-2">
                  {activeScreen.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-center gap-2 font-mono text-xs text-slate-300"
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          activeScreen.accent === 'red'
                            ? 'bg-[#f50000]'
                            : 'bg-[#0cc0df]'
                        }`}
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            {/* Quick Jump Screen Cards */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {APP_SCREENS.map((screen, idx) => {
                const Icon = screen.icon
                const isActive = idx === activeIndex
                return (
                  <button
                    key={screen.id}
                    type="button"
                    onClick={() => selectScreen(idx)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                      isActive
                        ? screen.accent === 'red'
                          ? 'border-[#f50000]/60 bg-[#f50000]/12 text-white'
                          : 'border-[#0cc0df]/60 bg-[#0cc0df]/12 text-white'
                        : 'border-slate-800 bg-[#090D16]/75 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive
                          ? screen.accent === 'red'
                            ? 'text-[#f50000]'
                            : 'text-[#0cc0df]'
                          : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="truncate font-display text-xs font-bold">
                        {screen.label}
                      </div>
                      <div className="truncate font-mono text-[10px] text-slate-500">
                        Screen 0{idx + 1}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
