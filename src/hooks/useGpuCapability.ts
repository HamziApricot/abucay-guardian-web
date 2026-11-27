import { useEffect, useState } from 'react'
import { getGPUTier } from 'detect-gpu'

interface NetworkInformation {
  saveData?: boolean
}

type NavigatorWithConnection = Navigator & {
  connection?: NetworkInformation
}

export type FallbackReason =
  | 'ok'
  | 'reduced-motion'
  | 'save-data'
  | 'low-gpu'
  | 'no-webgl'

export interface GpuCapabilityState {
  canRenderWebGL: boolean
  isLowTier: boolean
  prefersReducedMotion: boolean
  saveData: boolean
  reason: FallbackReason
  tier: number
  ready: boolean
}

/**
 * Evaluates WebGL support, `navigator.connection.saveData`, GPU tier via `detect-gpu`,
 * and `prefers-reduced-motion` so entry-level or Data Saver mobile devices swap
 * seamlessly to a pre-rendered/lightweight fallback.
 */
export function useGpuCapability(): GpuCapabilityState {
  const [state, setState] = useState<GpuCapabilityState>(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saveData =
      typeof navigator !== 'undefined' &&
      Boolean((navigator as NavigatorWithConnection).connection?.saveData)

    return {
      canRenderWebGL: !reduced && !saveData,
      isLowTier: false,
      prefersReducedMotion: reduced,
      saveData,
      reason: reduced ? 'reduced-motion' : saveData ? 'save-data' : 'ok',
      tier: 2,
      ready: false,
    }
  })

  useEffect(() => {
    let active = true
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const checkWebGLSupport = (): boolean => {
      try {
        const canvas = document.createElement('canvas')
        return Boolean(
          window.WebGLRenderingContext &&
            (canvas.getContext('webgl2') || canvas.getContext('webgl')),
        )
      } catch {
        return false
      }
    }

    const evaluate = async () => {
      const reduced = mediaQuery.matches
      const saveData = Boolean(
        (navigator as NavigatorWithConnection).connection?.saveData,
      )
      const hasWebGL = checkWebGLSupport()

      if (!hasWebGL || reduced || saveData) {
        if (!active) return
        const reason: FallbackReason = reduced
          ? 'reduced-motion'
          : saveData
            ? 'save-data'
            : 'no-webgl'

        setState({
          canRenderWebGL: false,
          isLowTier: true,
          prefersReducedMotion: reduced,
          saveData,
          reason,
          tier: 0,
          ready: true,
        })
        return
      }

      try {
        const gpuTier = await getGPUTier({
          failIfMajorPerformanceCaveat: true,
        })
        if (!active) return
        const lowTier = gpuTier.tier < 1
        setState({
          canRenderWebGL: !lowTier,
          isLowTier: lowTier,
          prefersReducedMotion: false,
          saveData: false,
          reason: lowTier ? 'low-gpu' : 'ok',
          tier: gpuTier.tier,
          ready: true,
        })
      } catch {
        if (!active) return
        setState({
          canRenderWebGL: hasWebGL,
          isLowTier: false,
          prefersReducedMotion: false,
          saveData: false,
          reason: hasWebGL ? 'ok' : 'no-webgl',
          tier: 1,
          ready: true,
        })
      }
    }

    void evaluate()

    const handleMotionChange = () => {
      void evaluate()
    }
    mediaQuery.addEventListener('change', handleMotionChange)

    return () => {
      active = false
      mediaQuery.removeEventListener('change', handleMotionChange)
    }
  }, [])

  return state
}
