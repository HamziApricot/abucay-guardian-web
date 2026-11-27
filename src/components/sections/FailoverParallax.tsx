import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'motion/react'
import {
  CloudLightning,
  HardDriveDownload,
  MessageSquareWarning,
  Radio,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { FAILOVER_TIERS, type FailoverTier } from '../../types/guardian'

gsap.registerPlugin(ScrollTrigger)

const ACCENT_MAP: Record<
  FailoverTier['accent'],
  { border: string; badge: string; dot: string; glow: string; line: string }
> = {
  emerald: {
    border: 'border-[#0cc0df]/40',
    badge: 'bg-[#0cc0df]/15 text-[#0cc0df]',
    dot: 'bg-[#0cc0df]',
    glow: 'shadow-[0_18px_50px_-15px_rgba(12,192,223,0.3)]',
    line: '#0cc0df',
  },
  amber: {
    border: 'border-[#0cc0df]/35',
    badge: 'bg-[#0cc0df]/15 text-[#0cc0df]',
    dot: 'bg-[#0cc0df]',
    glow: 'shadow-[0_18px_50px_-15px_rgba(12,192,223,0.28)]',
    line: '#0cc0df',
  },
  crimson: {
    border: 'border-[#f50000]/45',
    badge: 'bg-[#f50000]/15 text-[#f50000]',
    dot: 'bg-[#f50000]',
    glow: 'shadow-[0_18px_50px_-15px_rgba(245,0,0,0.35)]',
    line: '#f50000',
  },
}

function getTierIcon(id: FailoverTier['id']) {
  switch (id) {
    case 'tier-1':
      return Radio
    case 'tier-2':
      return MessageSquareWarning
    case 'tier-3':
      return HardDriveDownload
  }
}

/**
 * Multi-layer GSAP ScrollTrigger parallax diagram explaining the 3-tier
 * typhoon & blackout failover pipeline with animated SVG signal traces.
 */
export function FailoverParallax() {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const [simulatedOutage, setSimulatedOutage] = useState<'normal' | 'typhoon' | 'blackout'>('normal')

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const isCompact = window.innerWidth < 1024

      if (glowRef.current) {
        gsap.fromTo(
          glowRef.current,
          { y: -70 },
          {
            y: 70,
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
            y: -16,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 94%',
              end: 'top 42%',
              scrub: true,
            },
          },
        )
      }

      const speedCards = section.querySelectorAll<HTMLElement>('[data-speed]')

      speedCards.forEach((card, idx) => {
        if (isCompact) {
          // Bold portrait mobile 3D perspective tilt + depth scrub per card
          gsap.fromTo(
            card,
            {
              transformPerspective: 900,
              rotateX: 18,
              rotateY: idx % 2 === 0 ? -9 : 9,
              y: 70,
              scale: 0.88,
              opacity: 0.35,
            },
            {
              rotateX: -7,
              rotateY: 0,
              y: -24,
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 95%',
                end: 'bottom 15%',
                scrub: true,
              },
            },
          )
        } else {
          const speed = Number(card.dataset.speed ?? '1')
          const offset = (speed - 1) * 140

          gsap.fromTo(
            card,
            { y: -offset },
            {
              y: offset,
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
      })

      // Inner watermark parallax inside each tier card
      const watermarks = section.querySelectorAll<HTMLElement>('[data-tier-watermark]')
      watermarks.forEach((mark) => {
        gsap.fromTo(
          mark,
          { y: 26 },
          {
            y: -26,
            ease: 'none',
            scrollTrigger: {
              trigger: mark.parentElement ?? section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      })

      // Scrub animated SVG signal trace offset (both desktop & vertical mobile)
      const paths = section.querySelectorAll<SVGPathElement>('[data-signal-path]')
      paths.forEach((path) => {
        gsap.fromTo(
          path,
          { strokeDashoffset: 220 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'bottom 30%',
              scrub: true,
            },
          },
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const activeTierIndex =
    simulatedOutage === 'normal' ? 0 : simulatedOutage === 'typhoon' ? 1 : 2

  return (
    <section
      id="failover"
      ref={sectionRef}
      className="relative z-20 overflow-hidden border-t border-slate-800/80 bg-[#090D16] py-28 sm:py-36"
    >
      {/* Subtle atmospheric glow */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-1/3 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#f50000]/10 blur-[120px] will-change-transform"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div ref={headerRef} className="will-change-transform">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0cc0df]/35 bg-[#0cc0df]/10 px-3.5 py-1 font-mono text-xs font-medium text-[#0cc0df]">
              <CloudLightning className="h-3.5 w-3.5" />
              TYPHOON &amp; BLACKOUT FAILOVER PIPELINE
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Engineered to Survive{' '}
              <span className="text-[#f50000]">Zero-Signal Storms.</span>
            </h2>
            <p className="mt-3 max-w-2xl text-base text-slate-400">
              When mobile data collapses during severe weather in Bataan, the
              dispatch client cascades across three deterministic transport
              tiers without user intervention.
            </p>
          </div>

          {/* Interactive Failover Condition Switcher */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-[#0F1624] p-1.5">
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setSimulatedOutage('normal')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs transition ${
                simulatedOutage === 'normal'
                  ? 'bg-[#0cc0df]/20 text-[#0cc0df]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wifi className="h-3.5 w-3.5" />
              4G/LTE Normal
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setSimulatedOutage('typhoon')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs transition ${
                simulatedOutage === 'typhoon'
                  ? 'bg-[#0cc0df]/20 text-[#0cc0df]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CloudLightning className="h-3.5 w-3.5" />
              Data Congestion
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setSimulatedOutage('blackout')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs transition ${
                simulatedOutage === 'blackout'
                  ? 'bg-[#f50000]/20 text-[#f50000]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <WifiOff className="h-3.5 w-3.5" />
              Grid Blackout
            </motion.button>
          </div>
        </div>

        {/* Multi-Layer Parallax Cards + Animated SVG Signal Lines */}
        <div className="relative mt-16">
          {/* Mobile Vertical Animated SVG Signal Spine */}
          <svg
            className="pointer-events-none absolute top-8 left-1/2 h-[calc(100%-4rem)] w-8 -translate-x-1/2 lg:hidden"
            viewBox="0 0 32 600"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              data-signal-path
              d="M 16 0 L 16 600"
              stroke={activeTierIndex === 2 ? '#f50000' : '#0cc0df'}
              strokeWidth="2.5"
              strokeDasharray="10 8"
              opacity="0.75"
            />
            <circle r="4.5" fill={activeTierIndex === 2 ? '#f50000' : '#0cc0df'}>
              <animateMotion
                dur="2.8s"
                repeatCount="indefinite"
                path="M 16 0 L 16 600"
              />
            </circle>
          </svg>

          {/* Desktop Animated SVG Signal Bus */}
          <svg
            className="pointer-events-none absolute inset-x-0 top-12 hidden h-32 w-full lg:block"
            viewBox="0 0 1200 120"
            fill="none"
            aria-hidden="true"
          >
            {/* Tier 1 -> Tier 2 signal line */}
            <path
              data-signal-path
              d="M 220 52 C 330 52, 410 52, 540 52"
              stroke="#0cc0df"
              strokeWidth="2.5"
              strokeDasharray="10 8"
              strokeLinecap="round"
              opacity={activeTierIndex >= 0 ? 0.85 : 0.25}
            />
            {/* Tier 2 -> Tier 3 signal line */}
            <path
              data-signal-path
              d="M 660 52 C 780 52, 860 52, 990 52"
              stroke={activeTierIndex === 2 ? '#f50000' : '#0cc0df'}
              strokeWidth="2.5"
              strokeDasharray="10 8"
              strokeLinecap="round"
              opacity={activeTierIndex >= 1 ? 0.9 : 0.35}
            />

            {/* Animated pulse nodes */}
            <circle r="5" fill="#0cc0df">
              <animateMotion
                dur="2.4s"
                repeatCount="indefinite"
                path="M 220 52 C 330 52, 410 52, 540 52"
              />
            </circle>
            <circle r="5" fill="#f50000">
              <animateMotion
                dur="2.8s"
                repeatCount="indefinite"
                path="M 660 52 C 780 52, 860 52, 990 52"
              />
            </circle>
          </svg>

          <div className="relative grid gap-6 lg:grid-cols-3 lg:items-start">
            {FAILOVER_TIERS.map((tier, index) => {
              const style = ACCENT_MAP[tier.accent]
              const Icon = getTierIcon(tier.id)
              const isActive = index === activeTierIndex
              const isBypassed = index < activeTierIndex

              return (
                <div
                  key={tier.id}
                  data-speed={tier.dataSpeed}
                  className={`relative overflow-hidden rounded-2xl border bg-[#0F1624]/95 p-6 will-change-transform transition-[border-color,opacity,box-shadow] duration-300 ${
                    style.border
                  } ${
                    isActive
                      ? `${style.glow} ring-1 ring-white/20`
                      : isBypassed
                        ? 'opacity-55'
                        : 'opacity-85'
                  }`}
                >
                  <span
                    data-tier-watermark
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-3 right-3 font-display text-7xl font-black text-white/[0.03] select-none will-change-transform"
                  >
                    0{index + 1}
                  </span>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ${style.badge}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${style.dot} ${
                          isActive ? 'animate-ping' : ''
                        }`}
                      />
                      {tier.tierLabel}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {tier.latency}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${style.border} bg-slate-900/90`}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {tier.title}
                      </h3>
                      <p className="font-mono text-xs text-slate-400">
                        {tier.transport}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-300">
                    {tier.description}
                  </p>

                  <div className="mt-5 rounded-xl border border-slate-800 bg-[#090D16] p-3">
                    <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
                      <span>TRIGGER CONDITION</span>
                      <span className="text-slate-300">{tier.condition}</span>
                    </div>
                    <pre className="mt-2 overflow-x-auto font-mono text-[11px] text-[#0cc0df]">
                      {tier.payloadSample}
                    </pre>
                  </div>

                  <div className="mt-4 flex items-center justify-between font-mono text-[11px]">
                    <span className="text-slate-500">
                      PARALLAX LAYER: data-speed=&quot;{tier.dataSpeed}&quot;
                    </span>
                    <span
                      className={
                        isActive
                          ? 'font-semibold text-white'
                          : isBypassed
                            ? 'text-[#f50000]'
                            : 'text-slate-500'
                      }
                    >
                      {isActive
                        ? 'ACTIVE ROUTE'
                        : isBypassed
                          ? 'TIMED OUT -> NEXT'
                          : 'STANDBY'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
