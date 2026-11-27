import {
  Suspense,
  lazy,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  MapPin,
  Menu,
  RadioTower,
  ShieldAlert,
  WifiOff,
  X,
} from 'lucide-react'
import { useGpuCapability } from '../../hooks/useGpuCapability'
import { BrandName } from '../BrandName'
import { MobileGuardianScene } from './MobileGuardianScene'

const MobileGuardianPhone = lazy(() =>
  import('./MobileGuardianPhone').then((mod) => ({
    default: mod.MobileGuardianPhone,
  })),
)

gsap.registerPlugin(ScrollTrigger)

const GLB_MODEL_URL = '/models/guardian-phone-opt.glb'
const SCREEN_TEXTURE_URL = '/textures/abucay-guardian-screen.webp'

const MOBILE_PARALLAX_CARDS = [
  {
    icon: ShieldAlert,
    tag: '01 // COVERT HARDWARE TRIGGER',
    title: 'Triple-Press Volume SOS',
    body: 'Dispatches encrypted coordinates silently from your pocket without lighting up the display.',
    accent: 'border-[#f50000]/40 text-[#f50000] bg-[#f50000]/10',
  },
  {
    icon: RadioTower,
    tag: '02 // MUNICIPAL DISPATCH MESH',
    title: 'Live 9-Barangay Telemetry',
    body: 'Streams GPS lock, signal strength, and battery health directly to Abucay MDRRMO & family circles.',
    accent: 'border-[#0cc0df]/40 text-[#0cc0df] bg-[#0cc0df]/10',
  },
  {
    icon: WifiOff,
    tag: '03 // TYPHOON SURVIVAL ENGINE',
    title: '5-Second GSM SMS Failover',
    body: 'Automatically compresses your emergency payload into a deterministic cellular SMS when mobile data drops.',
    accent: 'border-[#f50000]/35 text-[#0cc0df] bg-[#0cc0df]/10',
  },
]

async function assetExists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD' })
    const contentType = res.headers.get('content-type') ?? ''
    return res.ok && !contentType.includes('text/html')
  } catch {
    return false
  }
}

/**
 * Dedicated mobile hero + multi-layer parallax experience (`< 768px`) with:
 * - 56px locked header + collapsible drawer
 * - 260vh sticky 3D stage with GSAP-scrubbed header handoff into full-screen 3D orbit
 * - 3D perspective parallax feature deck & opposing barangay ticker bands below the fold
 */
export function MobileHeroExperience() {
  const containerRef = useRef<HTMLDivElement>(null)
  const heroCopyRef = useRef<HTMLDivElement>(null)
  const phasePillRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const deckRef = useRef<HTMLDivElement>(null)
  const scrollProgress = useRef(0)

  const [menuOpen, setMenuOpen] = useState(false)
  const [phaseLabel, setPhaseLabel] = useState('PHASE 01 // GUARD STANDBY')
  const [hasGlbAssets, setHasGlbAssets] = useState(false)
  const { canRenderWebGL, ready } = useGpuCapability()

  useEffect(() => {
    let active = true
    Promise.all([
      assetExists(GLB_MODEL_URL),
      assetExists(SCREEN_TEXTURE_URL),
    ]).then(([hasModel, hasScreen]) => {
      if (active && hasModel && hasScreen) {
        setHasGlbAssets(true)
      }
    })
    return () => {
      active = false
    }
  }, [])

  useLayoutEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true })

    const ctx = gsap.context(() => {
      let lastPhase = 0

      // 1. Scrub 3D hero progress + top copy parallax handoff
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        onUpdate: (self) => {
          const p = self.progress
          scrollProgress.current = p

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`
          }

          // Parallax hero copy upward & fade out cleanly so mid-scroll 3D orbit owns the center
          if (heroCopyRef.current) {
            const fade = Math.min(1, Math.max(0, (p - 0.08) / 0.22))
            heroCopyRef.current.style.transform = `translate3d(0, ${-fade * 42}px, 0) scale(${1 - fade * 0.04})`
            heroCopyRef.current.style.opacity = String(1 - fade * 0.92)
            heroCopyRef.current.style.pointerEvents = fade > 0.7 ? 'none' : 'auto'
          }

          if (phasePillRef.current) {
            const pillShow = Math.min(1, Math.max(0, (p - 0.18) / 0.16))
            phasePillRef.current.style.opacity = String(pillShow)
            phasePillRef.current.style.transform = `translate3d(0, ${(1 - pillShow) * 12}px, 0)`
          }

          const nextPhase = p > 0.72 ? 2 : p > 0.25 ? 1 : 0
          if (nextPhase !== lastPhase) {
            lastPhase = nextPhase
            setPhaseLabel(
              nextPhase === 0
                ? 'PHASE 01 // GUARD STANDBY'
                : nextPhase === 1
                  ? 'PHASE 02 // 3D EXPLODED MESH'
                  : 'PHASE 03 // SANDBOX HANDOFF',
            )
          }
        },
      })

      // 2. Scrub 3D perspective parallax cards + opposing horizontal barangay tickers
      if (deckRef.current) {
        const cards = deckRef.current.querySelectorAll<HTMLElement>('[data-mobile-card]')
        cards.forEach((card, idx) => {
          const tiltFrom = idx % 2 === 0 ? 12 : -12
          gsap.fromTo(
            card,
            {
              transformPerspective: 1000,
              rotateX: 12,
              rotateY: tiltFrom * 0.45,
              y: 52,
              scale: 0.92,
              opacity: 0.4,
            },
            {
              rotateX: 0,
              rotateY: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                end: 'center 58%',
                scrub: true,
              },
            },
          )
        })

        const drifts = deckRef.current.querySelectorAll<HTMLElement>('[data-x-drift]')
        drifts.forEach((el) => {
          const deltaX = Number(el.dataset.xDrift ?? '36')
          gsap.fromTo(
            el,
            { x: -deltaX },
            {
              x: deltaX,
              ease: 'none',
              scrollTrigger: {
                trigger: deckRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          )
        })
      }
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <div id="hero" className="bg-[#090D16] text-white selection:bg-red-500/30">
      {/* Compact 56px Mobile-Only Navbar */}
      <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-white/10 bg-[#090D16]/85 px-4 backdrop-blur-md">
        <a href="#hero" className="flex items-center gap-2">
          <img
            src="/logo.png"
            alt="Abucay Guardian Logo"
            className="h-8 w-8 object-contain drop-shadow-[0_2px_10px_rgba(239,68,68,0.35)]"
          />
          <BrandName className="font-display text-sm font-bold tracking-tight" />
        </a>

        <div className="flex items-center gap-2">
          <a
            href="#download"
            className="rounded-lg bg-[#f50000] px-3 py-1.5 text-xs font-semibold text-white active:bg-[#cc0000]"
          >
            Coming Soon
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={menuOpen}
            className="p-1.5 text-slate-300"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="fixed inset-x-0 top-14 z-40 flex flex-col gap-3 border-b border-white/10 bg-[#090D16]/95 px-4 py-3 text-sm text-slate-200">
          <a href="#mobile-architecture" onClick={() => setMenuOpen(false)}>
            3D Failover Stack
          </a>
          <a href="#explore-app" onClick={() => setMenuOpen(false)}>
            Explore the App
          </a>
          <a href="#live-map" onClick={() => setMenuOpen(false)}>
            3D Abucay Map
          </a>
          <a href="#failover" onClick={() => setMenuOpen(false)}>
            Offline SMS Failover
          </a>
          <a href="#download" onClick={() => setMenuOpen(false)}>
            Mobile App (Coming Soon...)
          </a>
        </nav>
      )}

      {/* 260vh Sticky Scroll 3D Stage */}
      <section ref={containerRef} className="relative h-[260vh]">
        <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden">
          {/* Compact Floating Phase HUD (fades in during mid/late 3D scroll) */}
          <div
            ref={phasePillRef}
            style={{ opacity: 0 }}
            className="pointer-events-none fixed inset-x-4 top-16 z-30 flex items-center justify-between rounded-xl border border-[#0cc0df]/30 bg-[#090D16]/85 px-3 py-2 backdrop-blur-md"
          >
            <span className="font-mono text-[10px] font-semibold tracking-wider text-[#0cc0df]">
              {phaseLabel}
            </span>
            <span className="font-mono text-[10px] text-[#f50000]">
              3D GYRO LIVE
            </span>
          </div>

          {/* Top Safe Zone: Crisp, Unobstructed Copy that parallax-fades for Phase 2 */}
          <div
            ref={heroCopyRef}
            className="relative z-20 bg-gradient-to-b from-[#090D16] via-[#090D16]/90 to-transparent px-4 pt-16 pb-6 will-change-transform"
          >
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#0cc0df]/35 bg-[#0cc0df]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#0cc0df]">
              <MapPin className="h-3 w-3 text-[#f50000]" />
              Abucay, Bataan Emergency Network
            </div>

            <h1 className="font-display text-2xl font-extrabold leading-snug tracking-tight text-white">
              One-Tap <span className="text-[#f50000]">SOS</span> &amp;{' '}
              <span className="text-[#0cc0df]">Offline Rescue</span> for Every
              Barangay
            </h1>

            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-300">
              Instant responder dispatch, family GPS tracking, and automatic
              cellular SMS failover when data drops.
            </p>

            <div className="mt-3.5 flex items-center gap-2.5">
              <a
                href="#download"
                className="flex-1 rounded-xl bg-[#f50000] py-2.5 text-center text-xs font-semibold text-white shadow-lg shadow-[#f50000]/25"
              >
                Coming Soon...
              </a>
              <a
                href="#live-map"
                className="flex-1 rounded-xl border border-[#0cc0df]/40 bg-[#0cc0df]/10 py-2.5 text-center text-xs font-semibold text-[#0cc0df]"
              >
                Explore 3D Map
              </a>
            </div>
          </div>

          {/* Interactive Mobile 3D Canvas */}
          <div
            className="absolute inset-0 z-10"
            style={{ touchAction: 'pan-y' }}
          >
            {ready && !canRenderWebGL ? (
              <div className="flex h-full items-end justify-center pb-16">
                <div className="flex h-60 w-36 flex-col items-center justify-center rounded-[1.8rem] border border-red-500/35 bg-[#0F1624] p-4 shadow-[0_0_50px_rgba(239,68,68,0.3)]">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 font-display text-sm font-bold text-white shadow-[0_0_24px_#ef4444]">
                    SOS
                  </div>
                  <span className="mt-3 font-mono text-[10px] text-slate-300">
                    LITE MODE READY
                  </span>
                </div>
              </div>
            ) : (
              <Suspense fallback={null}>
                <Canvas
                  dpr={[1, 1.5]}
                  camera={{ position: [0, 0, 4.8], fov: 42 }}
                  gl={{
                    antialias: true,
                    alpha: true,
                    powerPreference: 'high-performance',
                  }}
                  style={{ touchAction: 'pan-y' }}
                >
                  {hasGlbAssets ? (
                    <MobileGuardianPhone
                      scrollProgress={scrollProgress}
                      modelUrl={GLB_MODEL_URL}
                      screenTextureUrl={SCREEN_TEXTURE_URL}
                    />
                  ) : (
                    <MobileGuardianScene scrollProgress={scrollProgress} />
                  )}
                </Canvas>
              </Suspense>
            )}
          </div>

          {/* Bottom Scroll Progress Track */}
          <div className="pointer-events-none relative z-20 px-6 pb-4 text-center">
            <div className="mx-auto mb-2 h-0.5 w-28 overflow-hidden rounded-full bg-slate-800">
              <div
                ref={progressBarRef}
                style={{ transform: 'scaleX(0)' }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#0cc0df] via-[#f50000] to-[#0cc0df]"
              />
            </div>
            <span className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
              Scroll to orbit &amp; explode 3D layers
            </span>
          </div>
        </div>
      </section>

      {/* Mobile 3D Perspective Parallax Feature Deck */}
      <section
        id="mobile-architecture"
        ref={deckRef}
        className="relative z-20 overflow-hidden border-t border-slate-800/80 bg-[#090D16] py-16"
      >
        {/* Opposing Horizontal Parallax Barangay Ticker */}
        <div className="mb-10 overflow-hidden border-y border-slate-800/70 bg-[#0F1624]/60 py-2.5">
          <div
            data-x-drift="-42"
            className="whitespace-nowrap font-mono text-[11px] tracking-[0.2em] text-slate-400 will-change-transform"
          >
            ABUCAY MESH • LAON • CAPITANGAN • CALAYLAYAN • WAWA • GABON •
            BANGKAL • MABATANG • OMBOY • SALIAN
          </div>
        </div>

        <div className="px-4">
          <div className="font-mono text-[11px] font-semibold tracking-widest text-[#0cc0df]">
            THREE-LAYER POCKET RESILIENCE
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white">
            Built for One-Handed Emergency Speed.
          </h2>

          <div className="mt-6 space-y-4">
            {MOBILE_PARALLAX_CARDS.map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.tag}
                  data-mobile-card
                  className="rounded-2xl border border-slate-800/90 bg-[#0F1624]/95 p-5 shadow-[0_18px_50px_-15px_rgba(0,0,0,0.8)] will-change-transform"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${card.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-mono text-[10px] font-semibold tracking-wider text-slate-400">
                        {card.tag}
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-white">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {card.body}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="mt-10 overflow-hidden border-y border-slate-800/70 bg-[#0F1624]/60 py-2.5">
          <div
            data-x-drift="42"
            className="whitespace-nowrap font-mono text-[11px] tracking-[0.2em] text-[#f50000]/90 will-change-transform"
          >
            SUPA-REALTIME &lt;180MS • SMS GATEWAY FALLBACK • OFFLINE MBTILES •
            RHU • PNP • BFP • MDRRMO
          </div>
        </div>
      </section>
    </div>
  )
}
