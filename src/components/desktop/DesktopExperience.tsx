import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Navbar } from '../Navbar'
import { SceneContainer } from '../canvas/SceneContainer'
import { DownloadSection } from '../sections/DownloadSection'
import { HeroSection } from '../sections/HeroSection'

gsap.registerPlugin(ScrollTrigger)

/**
 * Desktop 3D scroll-choreographed hero, exploded layers, and docking experience
 * mounted exclusively on viewports >= 768px.
 */
export function DesktopExperience() {
  const narrativeRef = useRef<HTMLDivElement>(null)
  const canvasWrapperRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef<number>(0)

  useEffect(() => {
    const narrative = narrativeRef.current
    const canvasWrapper = canvasWrapperRef.current
    if (!narrative) return

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: narrative,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress
        },
      })

      if (canvasWrapper) {
        ScrollTrigger.create({
          trigger: narrative,
          start: 'bottom 85%',
          end: 'bottom 35%',
          scrub: true,
          onUpdate: (self) => {
            gsap.set(canvasWrapper, {
              autoAlpha: 1 - self.progress,
            })
          },
        })
      }
    }, narrativeRef)

    return () => ctx.revert()
  }, [])

  return (
    <>
      <Navbar />
      <SceneContainer
        scrollProgressRef={scrollProgressRef}
        wrapperRef={canvasWrapperRef}
      />
      <div ref={narrativeRef} className="relative">
        <HeroSection />
        <DownloadSection />
      </div>
    </>
  )
}
