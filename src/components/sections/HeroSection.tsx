import { motion } from 'motion/react'
import {
  ArrowDown,
  MapPin,
  RadioTower,
  ShieldAlert,
  SmartphoneNfc,
  WifiOff,
} from 'lucide-react'
import { BrandName } from '../BrandName'

const EXPLODED_FEATURES = [
  {
    icon: ShieldAlert,
    tag: '01 // COVERT DISPATCH',
    title: 'Covert SOS Triggers',
    description:
      'Triple-press the hardware volume key or execute a pocket shake gesture to broadcast an encrypted silent alert without waking the lock screen.',
    accent: 'border-[#f50000]/40 bg-[#f50000]/10 text-[#f50000]',
  },
  {
    icon: RadioTower,
    tag: '02 // REALTIME TELEMETRY',
    title: 'Live Family & MDRRMO GPS',
    description:
      'Streams high-precision coordinates, battery health, and barangay zone telemetry over Supabase Realtime to family circles and municipal dispatchers.',
    accent: 'border-[#0cc0df]/40 bg-[#0cc0df]/10 text-[#0cc0df]',
  },
  {
    icon: WifiOff,
    tag: '03 // ZERO-DATA RESILIENCE',
    title: 'Offline SMS Failover',
    description:
      'When typhoon winds knock out 4G/5G packets, Abucay Guardian automatically falls back to compressed cellular SMS bursts in under 5 seconds.',
    accent: 'border-[#f50000]/35 bg-[#0cc0df]/10 text-[#0cc0df]',
  },
]

/**
 * First two stages of the scroll-driven 3D narrative:
 * 0%-30% Scroll: Hero with immediate semantic FCP headlines and pulsing beacon.
 * 30%-65% Scroll: Exploded UI layers narrative synced with the 35-deg 3D phone rotation.
 */
export function HeroSection() {
  return (
    <>
      {/* Stage 1: 0% - 30% Hero */}
      <section
        id="hero"
        className="relative z-20 flex min-h-[100dvh] flex-col justify-start pt-20 pb-10 md:justify-center md:pt-24 md:pb-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
          <div className="max-w-xl lg:max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#0cc0df]/35 bg-[#0cc0df]/10 px-3 py-1 font-mono text-[10px] font-medium text-[#0cc0df] sm:px-3.5 sm:py-1.5 sm:text-xs"
            >
              <span className="h-2 w-2 rounded-full bg-[#f50000] shadow-[0_0_10px_#f50000]" />
              ABUCAY, BATAAN • EMERGENCY MESH
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:mt-6 sm:text-5xl lg:text-[4rem] lg:leading-[1.05]"
            >
              Every Second Counts When{' '}
              <span className="bg-gradient-to-r from-[#f50000] via-[#ff4d4d] to-[#0cc0df] bg-clip-text text-transparent">
                Data Drops.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:mt-5 sm:max-w-xl sm:text-base md:text-lg"
            >
              <BrandName spaced className="font-semibold" /> unifies covert SOS
              dispatch, live 3D responder tracking across all nine barangays,
              and automatic cellular SMS failover when typhoons disrupt mobile
              networks.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-5 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4"
            >
              <a
                href="#live-map"
                className="inline-flex items-center gap-2 rounded-xl bg-[#f50000] px-4 py-2.5 font-display text-xs font-semibold text-white shadow-[0_0_28px_rgba(245,0,0,0.45)] transition hover:bg-[#d90000] sm:px-6 sm:py-3.5 sm:text-sm"
              >
                <MapPin className="h-4 w-4" />
                Test 3D Abucay Map
              </a>
              <a
                href="#download"
                className="inline-flex items-center gap-2 rounded-xl border border-[#0cc0df]/45 bg-[#0cc0df]/10 px-4 py-2.5 font-display text-xs font-semibold text-[#0cc0df] transition hover:bg-[#0cc0df]/20 sm:px-6 sm:py-3.5 sm:text-sm md:backdrop-blur-md"
              >
                <SmartphoneNfc className="h-4 w-4" />
                Coming Soon...
              </a>
            </motion.div>

            {/* Quick Telemetry Strip */}
            <div className="mt-6 grid max-w-lg grid-cols-3 gap-3 border-t border-slate-800/90 pt-4 sm:mt-10 sm:gap-4 sm:pt-6">
              <div>
                <div className="font-mono text-[10px] text-slate-500 sm:text-xs">FAILOVER</div>
                <div className="mt-0.5 font-display text-sm font-bold text-[#f50000] sm:mt-1 sm:text-lg">
                  &lt; 5.0s SMS
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-slate-500 sm:text-xs">COVERAGE</div>
                <div className="mt-0.5 font-display text-sm font-bold text-white sm:mt-1 sm:text-lg">
                  9 Barangays
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-slate-500 sm:text-xs">OFFLINE MAP</div>
                <div className="mt-0.5 font-display text-sm font-bold text-[#0cc0df] sm:mt-1 sm:text-lg">
                  MBTiles Ready
                </div>
              </div>
            </div>

            <div className="mt-6 hidden items-center gap-2 font-mono text-xs text-slate-500 sm:inline-flex md:mt-10">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#0cc0df]" />
              Scroll to explode hardware &amp; SOS protocol layers
            </div>
          </div>
        </div>
      </section>

      {/* Stage 2: 30% - 65% Exploded UI Layers */}
      <section
        id="architecture"
        className="relative z-20 flex min-h-[100dvh] items-center py-16 md:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
          <div className="max-w-xl">
            <div className="font-mono text-[11px] font-semibold tracking-widest text-[#0cc0df] sm:text-xs">
              EXPLODED ARCHITECTURE // THREE-LAYER STACK
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:mt-3 sm:text-4xl">
              Three Redundant Layers Inside One Pocket Client.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              As you scroll, the <BrandName spaced className="font-semibold" />{' '}
              client separates its covert hardware triggers, Supabase telemetry
              mesh, and automated GSM fallback engine along the Z-axis.
            </p>

            <div className="mt-8 space-y-4">
              {EXPLODED_FEATURES.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.tag}
                    className="rounded-2xl border border-slate-800/90 bg-[#0F1624]/95 p-5 transition-[border-color] hover:border-[#0cc0df]/40 md:backdrop-blur-md"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-mono text-[11px] font-semibold tracking-wider text-slate-400">
                          {item.tag}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
