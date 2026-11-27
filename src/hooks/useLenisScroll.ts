import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Synchronizes Lenis inertia smooth scrolling with GSAP ScrollTrigger on desktop
 * while preserving native touch momentum and locking mobile resize jumps.
 */
export function useLenisScroll(): void {
  useEffect(() => {
    // Prevent 3D camera jumps when mobile browser toolbars show/hide
    ScrollTrigger.config({ ignoreMobileResize: true })

    // Synchronize touch scroll threads with WebGL updates on touch hardware
    let normalizedObserver: ReturnType<typeof ScrollTrigger.normalizeScroll> | undefined
    if (ScrollTrigger.isTouch) {
      normalizedObserver = ScrollTrigger.normalizeScroll(true)
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches

    // Keep native iOS/Android inertial scrolling on touchscreens & reduced-motion
    if (prefersReducedMotion || isCoarsePointer) {
      ScrollTrigger.refresh()
      return () => {
        normalizedObserver?.kill()
      }
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    })

    const onLenisScroll = () => {
      ScrollTrigger.update()
    }

    lenis.on('scroll', onLenisScroll)

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(updateLenis)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(updateLenis)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
      normalizedObserver?.kill()
    }
  }, [])
}
