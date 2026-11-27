import { Suspense, lazy } from 'react'
import { PhoneCall } from 'lucide-react'
import { BrandName } from './components/BrandName'
import { DownloadSection } from './components/sections/DownloadSection'
import { FailoverParallax } from './components/sections/FailoverParallax'
import { useIsMobile } from './hooks/useIsMobile'
import { useLenisScroll } from './hooks/useLenisScroll'

// Code-split desktop vs. mobile 3D experiences so only one mounts per device
const DesktopExperience = lazy(() =>
  import('./components/desktop/DesktopExperience').then((mod) => ({
    default: mod.DesktopExperience,
  })),
)

const MobileHeroExperience = lazy(() =>
  import('./components/mobile/MobileHeroExperience').then((mod) => ({
    default: mod.MobileHeroExperience,
  })),
)

// Lazy-load 3D App Demo and MapLibre 3D sandbox so semantic hero headlines render immediately
const AppExploreDemo = lazy(() =>
  import('./components/sections/AppExploreDemo').then((mod) => ({
    default: mod.AppExploreDemo,
  })),
)

const AbucayLiveSandbox = lazy(() =>
  import('./components/map/AbucayLiveSandbox').then((mod) => ({
    default: mod.AbucayLiveSandbox,
  })),
)

function MapLoadingFallback() {
  return (
    <section
      id="live-map"
      className="relative z-20 border-t border-slate-800/80 bg-[#090D16] py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex h-[540px] items-center justify-center rounded-2xl border border-slate-800 bg-[#0F1624] font-mono text-xs text-slate-400">
          Initializing MapLibre 3D Abucay Vector Engine...
        </div>
      </div>
    </section>
  )
}

export function App() {
  useLenisScroll()
  const isMobile = useIsMobile(768)

  return (
    <div className="relative min-h-screen bg-[#090D16] bg-tactical-grid text-slate-100">
      <main>
        <Suspense fallback={<div className="min-h-[100dvh] bg-[#090D16]" />}>
          {isMobile ? <MobileHeroExperience /> : <DesktopExperience />}
        </Suspense>

        {/* Interactive 3D App Screen Walkthrough (before Abucay Live Map) */}
        <Suspense
          fallback={
            <section
              id="explore-app"
              className="relative z-20 border-t border-slate-800/80 bg-[#090D16] py-20"
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-[480px] items-center justify-center rounded-3xl border border-slate-800 bg-[#0F1624] font-mono text-xs text-[#0cc0df]">
                  Loading 3D App Demo...
                </div>
              </div>
            </section>
          }
        >
          <AppExploreDemo />
        </Suspense>

        {/* Interactive MapLibre 3D Sandbox */}
        <Suspense fallback={<MapLoadingFallback />}>
          <AbucayLiveSandbox />
        </Suspense>

        {/* 3-Tier Typhoon & Blackout Parallax Diagram */}
        <FailoverParallax />

        {/* Mobile Download Section anchored below the fold */}
        {isMobile && <DownloadSection />}
      </main>

      {/* Municipal Hotline Footer */}
      <footer className="relative z-20 border-t border-slate-800/80 bg-[#060911] py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Abucay Guardian Logo"
              className="h-9 w-9 shrink-0 object-contain"
            />
            <div className="font-display text-sm font-bold text-white">
              <BrandName spaced /> • SOS Emergency App for Abucay, Bataan, Philippines
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-[#0cc0df]">
              <PhoneCall className="h-3.5 w-3.5" />
              RHU: (047) 481-1102
            </span>
            <span>PNP: 0998-598-5362</span>
            <span className="text-[#f50000]">BFP: 0917-822-1492</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
