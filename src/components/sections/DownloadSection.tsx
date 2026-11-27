import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'motion/react'
import {
  Clock,
  Cpu,
  FileCode2,
  HardDrive,
  Lock,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { BrandName } from '../BrandName'

gsap.registerPlugin(ScrollTrigger)

/**
 * Stage 3 (65% - 100% Scroll): Docking section with GSAP 3D perspective card reveal,
 * parallax atmospheric glow, and Motion spring interactions for Android APK deployment.
 */
export function DownloadSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const [notified, setNotified] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const card = cardRef.current
    if (!section || !card) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      if (glowRef.current) {
        gsap.fromTo(
          glowRef.current,
          { y: -55 },
          {
            y: 55,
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

      gsap.fromTo(
        card,
        {
          transformPerspective: 900,
          rotateX: 16,
          rotateY: 6,
          y: 68,
          scale: 0.88,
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
            trigger: section,
            start: 'top 95%',
            end: 'center 58%',
            scrub: true,
          },
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleComingSoonClick = () => {
    setNotified(true)
    window.setTimeout(() => setNotified(false), 4000)
  }

  return (
    <section
      id="download"
      ref={sectionRef}
      className="relative z-20 flex min-h-[100dvh] items-center overflow-hidden py-16 md:py-24"
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-1/3 left-1/2 h-80 w-[520px] -translate-x-1/2 rounded-full bg-[#0cc0df]/12 blur-[110px] will-change-transform"
      />
      <div className="relative mx-auto w-full max-w-7xl px-4 md:px-8">
        <div className="lg:ml-auto lg:w-[54%]">
          <div
            ref={cardRef}
            className="rounded-3xl border border-slate-800/90 bg-[#0F1624]/95 p-6 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)] will-change-transform md:backdrop-blur-xl sm:p-10"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex items-center gap-2 rounded-full border border-[#0cc0df]/40 bg-[#0cc0df]/10 px-3 py-1 font-mono text-[11px] font-medium text-[#0cc0df] sm:text-xs"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              UPCOMING RELEASE • COMING SOON...
            </motion.div>

            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Deploy <BrandName spaced /> on Any Android Device.
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Built for provincial resilience: compact 18.4 MB APK with
              pre-bundled Abucay barangay coordinates, hardware SOS key
              listeners, and automatic SMS failover.
            </p>

            {/* Build Specs */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.35 }}
                className="rounded-xl border border-slate-800 bg-[#090D16] p-3"
              >
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                  <HardDrive className="h-3.5 w-3.5 text-[#0cc0df]" />
                  PACKAGE SIZE
                </div>
                <div className="mt-1 font-display text-base font-bold text-white">
                  18.4 MB
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.35, delay: 0.08 }}
                className="rounded-xl border border-slate-800 bg-[#090D16] p-3"
              >
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                  <Smartphone className="h-3.5 w-3.5 text-[#f50000]" />
                  MIN SDK
                </div>
                <div className="mt-1 font-display text-base font-bold text-white">
                  Android 10+
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.35, delay: 0.16 }}
                className="col-span-2 rounded-xl border border-slate-800 bg-[#090D16] p-3 sm:col-span-1"
              >
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                  <Cpu className="h-3.5 w-3.5 text-[#0cc0df]" />
                  SHARED CORE
                </div>
                <div className="mt-1 font-display text-base font-bold text-white">
                  TS + GeoJSON
                </div>
              </motion.div>
            </div>

            {/* Release Action */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleComingSoonClick}
                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#f50000] px-6 py-4 font-display text-sm font-semibold text-white shadow-[0_0_32px_rgba(245,0,0,0.45)] transition hover:bg-[#d90000]"
              >
                <Clock className="h-4 w-4" />
                {notified ? 'Release Coming Soon...' : 'Coming Soon...'}
              </motion.button>

              <a
                href="#live-map"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#0cc0df]/40 bg-[#0cc0df]/10 px-5 py-4 font-display text-sm font-medium text-[#0cc0df] transition hover:bg-[#0cc0df]/20"
              >
                <FileCode2 className="h-4 w-4" />
                Inspect Web Sandbox
              </a>
            </div>

            {/* Verification Checksum */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/90 pt-4 font-mono text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#0cc0df]" />
                Abucay MDRRMO Android Build • Coming Soon...
              </span>
              <span>Offline MBTiles Optional (+14 MB)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
