import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'motion/react'
import {
  Activity,
  Building2,
  Flame,
  Hospital,
  MapPin,
  Navigation,
  Radio,
  RotateCcw,
  Shield,
  Siren,
} from 'lucide-react'
import {
  ABUCAY_CENTER,
  SAFETY_FACILITIES,
  SAMPLE_FAMILY_CONTACTS,
  SAMPLE_SOS_INCIDENT,
  type FacilityKind,
  type SafetyFacility,
} from '../../types/guardian'

gsap.registerPlugin(ScrollTrigger)
maplibregl.config.WORKER_URL = maplibreWorkerUrl

const FACILITY_COLORS: Record<FacilityKind, { hex: string; badge: string; label: string }> = {
  health: {
    hex: '#0cc0df',
    badge: 'bg-[#0cc0df]/15 text-[#0cc0df] border-[#0cc0df]/40',
    label: 'RHU Health',
  },
  police: {
    hex: '#0cc0df',
    badge: 'bg-[#0cc0df]/15 text-[#0cc0df] border-[#0cc0df]/40',
    label: 'PNP Police',
  },
  fire: {
    hex: '#f50000',
    badge: 'bg-[#f50000]/15 text-[#f50000] border-[#f50000]/40',
    label: 'BFP Fire',
  },
  evacuation: {
    hex: '#f50000',
    badge: 'bg-[#f50000]/15 text-[#f50000] border-[#f50000]/40',
    label: 'Evac Hub',
  },
}

function getFacilityIcon(kind: FacilityKind) {
  switch (kind) {
    case 'health':
      return Hospital
    case 'police':
      return Shield
    case 'fire':
      return Flame
    case 'evacuation':
      return Building2
  }
}

function interpolatePoint(
  from: [number, number],
  to: [number, number],
  t: number,
): [number, number] {
  const clamped = Math.min(1, Math.max(0, t))
  return [
    from[0] + (to[0] - from[0]) * clamped,
    from[1] + (to[1] - from[1]) * clamped,
  ]
}

/**
 * Interactive 3D MapLibre GL JS sandbox centered on Abucay, Bataan ([120.5348, 14.7214])
 * using OpenFreeMap vector tiles, 3D extruded buildings, safety facility pins,
 * and a live "Simulate SOS Broadcast" demo notifying family members of danger.
 */
export function AbucayLiveSandbox() {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const chipsRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const mapFrameRef = useRef<HTMLDivElement>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const isUserInteractingRef = useRef(false)
  const sosActiveRef = useRef(false)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const facilityMarkersRef = useRef<Map<string, { marker: maplibregl.Marker; el: HTMLDivElement }>>(
    new Map(),
  )
  const sosMarkerRef = useRef<maplibregl.Marker | null>(null)
  const familyMarkersRef = useRef<Map<string, { marker: maplibregl.Marker; el: HTMLDivElement }>>(
    new Map(),
  )
  const animFrameRef = useRef<number | null>(null)

  const [mapReady, setMapReady] = useState(false)
  const [mapError, setMapError] = useState<string | null>(null)
  const [sosActive, setSosActive] = useState(false)
  const [notifiedIds, setNotifiedIds] = useState<string[]>([])
  const [selectedFacility, setSelectedFacility] = useState<SafetyFacility | null>(null)

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const isTouchDevice =
      window.matchMedia('(pointer: coarse)').matches ||
      navigator.maxTouchPoints > 0
    const isMobileViewport = window.innerWidth < 768

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://tiles.openfreemap.org/styles/fiord',
      center: ABUCAY_CENTER,
      zoom: 15.2,
      pitch: 55,
      bearing: -18,
      cooperativeGestures: isTouchDevice,
      attributionControl: false,
    })

    const resizeObserver = new ResizeObserver(() => {
      map.resize()
    })
    resizeObserver.observe(mapContainerRef.current)

    let loaded = false
    map.on('error', (evt) => {
      const msg = evt?.error?.message
      if (msg && !loaded) {
        setMapError(msg)
      }
    })

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      'bottom-right',
    )
    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-left',
    )

    const markersMap = facilityMarkersRef.current
    const familyMap = familyMarkersRef.current

    map.on('dragstart', () => {
      isUserInteractingRef.current = true
    })
    map.on('touchstart', () => {
      isUserInteractingRef.current = true
    })

    map.on('load', () => {
      // Find first symbol layer so 3D buildings sit neatly underneath street labels
      const layers = map.getStyle().layers ?? []
      const labelLayerId = layers.find(
        (layer: maplibregl.LayerSpecification) =>
          layer.type === 'symbol' &&
          'layout' in layer &&
          Boolean((layer.layout as Record<string, unknown> | undefined)?.['text-field']),
      )?.id

      if (!map.getLayer('building-3d') && map.getSource('openmaptiles')) {
        map.addLayer(
          {
            id: 'building-3d',
            source: 'openmaptiles',
            'source-layer': 'building',
            type: 'fill-extrusion',
            // Limit 3D building fill-rate to zoom 14.5+ on mobile screens
            minzoom: isMobileViewport ? 14.5 : 13.5,
            paint: {
              'fill-extrusion-color': [
                'interpolate',
                ['linear'],
                ['coalesce', ['get', 'render_height'], 8],
                0,
                '#1e2d4a',
                16,
                '#2b4066',
                35,
                '#3c5785',
              ],
              'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 9],
              'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
              'fill-extrusion-opacity': 0.86,
            },
          },
          labelLayerId,
        )
      }

      // SOS expanding radar pulse GeoJSON source + animated circle layers
      map.addSource('sos-pulse-source', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [],
        },
      })

      map.addLayer({
        id: 'sos-pulse-outer',
        type: 'circle',
        source: 'sos-pulse-source',
        paint: {
          'circle-radius': 24,
          'circle-color': '#f50000',
          'circle-opacity': 0.35,
          'circle-stroke-width': 2,
          'circle-stroke-color': '#f50000',
          'circle-stroke-opacity': 0.85,
        },
      })

      map.addLayer({
        id: 'sos-pulse-inner',
        type: 'circle',
        source: 'sos-pulse-source',
        paint: {
          'circle-radius': 10,
          'circle-color': '#0cc0df',
          'circle-opacity': 0.65,
        },
      })

      // Simulated Responder ETA Route source + glowing polyline layers
      map.addSource('responder-route-source', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [],
        },
      })

      map.addLayer({
        id: 'responder-route-glow',
        type: 'line',
        source: 'responder-route-source',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#0cc0df',
          'line-width': 10,
          'line-opacity': 0.28,
          'line-blur': 4,
        },
      })

      map.addLayer({
        id: 'responder-route-line',
        type: 'line',
        source: 'responder-route-source',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#0cc0df',
          'line-width': 3.5,
          'line-dasharray': [2, 1.5],
          'line-opacity': 0.95,
        },
      })

      // Create tactical 3D-elevated markers for Abucay safety facilities
      SAFETY_FACILITIES.forEach((facility) => {
        const theme = FACILITY_COLORS[facility.kind]
        const el = document.createElement('div')
        el.className = 'group cursor-pointer select-none'
        el.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-8px);">
            <div data-pin-badge style="
              display:flex;align-items:center;gap:6px;
              padding:5px 9px;border-radius:9999px;
              background:rgba(9,13,22,0.92);
              border:1.5px solid ${theme.hex};
              color:#f8fafc;
              font-family:'JetBrains Mono',monospace;
              font-size:10px;font-weight:600;
              box-shadow:0 8px 24px rgba(0,0,0,0.65), 0 0 14px ${theme.hex}44;
              white-space:nowrap;
              transition:transform 0.25s ease, box-shadow 0.25s ease;
            ">
              <span style="width:7px;height:7px;border-radius:9999px;background:${theme.hex};box-shadow:0 0 8px ${theme.hex};"></span>
              ${facility.shortName}
            </div>
            <div style="width:2px;height:14px;background:linear-gradient(to bottom, ${theme.hex}, transparent);"></div>
            <div style="width:8px;height:8px;border-radius:9999px;background:${theme.hex};box-shadow:0 0 12px ${theme.hex};"></div>
          </div>
        `

        const popup = new maplibregl.Popup({ offset: 28, closeButton: false }).setHTML(`
          <div style="min-width:210px;font-family:'Inter',sans-serif;">
            <div style="font-family:'JetBrains Mono',monospace;font-size:10px;color:${theme.hex};text-transform:uppercase;letter-spacing:0.08em;">
              ${theme.label} • ${facility.barangay}
            </div>
            <div style="font-weight:700;font-size:13px;margin-top:3px;color:#f8fafc;">
              ${facility.name}
            </div>
            <div style="margin-top:6px;font-family:'JetBrains Mono',monospace;font-size:11px;color:#94a3b8;">
              HOTLINE: <span style="color:#f1f5f9;">${facility.hotline}</span>
            </div>
            ${
              facility.capacity
                ? `<div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#fbbf24;margin-top:2px;">CAPACITY: ${facility.capacity}</div>`
                : ''
            }
          </div>
        `)

        const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat(facility.coordinates)
          .setPopup(popup)
          .addTo(map)

        el.addEventListener('click', () => {
          setSelectedFacility(facility)
          map.flyTo({
            center: facility.coordinates,
            zoom: 16.3,
            pitch: 60,
            duration: 900,
          })
        })

        markersMap.set(facility.id, { marker, el })
      })

      loaded = true
      setMapError(null)
      setMapReady(true)
    })

    mapRef.current = map

    return () => {
      resizeObserver.disconnect()
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      markersMap.forEach(({ marker }) => marker.remove())
      markersMap.clear()
      familyMap.forEach(({ marker }) => marker.remove())
      familyMap.clear()
      sosMarkerRef.current?.remove()
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Keep sosActiveRef synced for scroll-linked 3D map camera orbit
  useEffect(() => {
    sosActiveRef.current = sosActive
  }, [sosActive])

  // GSAP ScrollTrigger multi-layer parallax + 3D map frame reveal + live 3D bearing scrub
  useEffect(() => {
    const section = sectionRef.current
    const frame = mapFrameRef.current
    if (!section || !frame) return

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
          { y: 44, opacity: 0.3 },
          {
            y: -16,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 95%',
              end: 'top 40%',
              scrub: true,
            },
          },
        )
      }

      if (chipsRef.current) {
        gsap.fromTo(
          chipsRef.current,
          { x: -24, y: 24, opacity: 0.4 },
          {
            x: 0,
            y: -8,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 92%',
              end: 'top 42%',
              scrub: true,
            },
          },
        )
      }

      gsap.fromTo(
        frame,
        {
          transformPerspective: 900,
          rotateX: 16,
          rotateY: -5,
          y: 64,
          scale: 0.88,
          opacity: 0.45,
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
            end: 'top 35%',
            scrub: true,
          },
        },
      )

      // Scrub the live MapLibre 3D camera bearing & pitch as the user scrolls
      ScrollTrigger.create({
        trigger: frame,
        start: 'top 90%',
        end: 'bottom 15%',
        scrub: true,
        onUpdate: (self) => {
          const map = mapRef.current
          if (!map || isUserInteractingRef.current || sosActiveRef.current) return
          map.setBearing(-14 - self.progress * 32)
          map.setPitch(46 + self.progress * 16)
        },
      })
    }, sectionRef)

    // Refresh downstream ScrollTriggers once lazy map chunk settles in the DOM
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120)

    return () => {
      window.clearTimeout(refreshTimer)
      ctx.revert()
    }
  }, [])

  // Drive SOS broadcast animation (radar pulse + family danger notifications)
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapReady) return

    const pulseSource = map.getSource('sos-pulse-source') as
      | maplibregl.GeoJSONSource
      | undefined
    const broadcastSource = map.getSource('responder-route-source') as
      | maplibregl.GeoJSONSource
      | undefined
    const familyMap = familyMarkersRef.current

    if (!sosActive) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      pulseSource?.setData({ type: 'FeatureCollection', features: [] })
      broadcastSource?.setData({ type: 'FeatureCollection', features: [] })
      sosMarkerRef.current?.remove()
      sosMarkerRef.current = null
      familyMap.forEach(({ marker }) => marker.remove())
      familyMap.clear()
      facilityMarkersRef.current.forEach(({ el }) => {
        const badge = el.querySelector('[data-pin-badge]') as HTMLElement | null
        if (badge) badge.style.transform = 'scale(1)'
      })
      return
    }

    // Highlight nearby safety facility markers during active SOS
    facilityMarkersRef.current.forEach(({ el }) => {
      const badge = el.querySelector('[data-pin-badge]') as HTMLElement | null
      if (badge) badge.style.transform = 'scale(1.06)'
    })

    // Place pulsing SOS origin marker at the person's distress location
    const sosEl = document.createElement('div')
    sosEl.innerHTML = `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;width:46px;height:46px;border-radius:9999px;background:rgba(245,0,0,0.3);border:1.5px solid #f50000;"></div>
        <div style="padding:4px 9px;border-radius:9999px;background:#f50000;color:#fff;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;box-shadow:0 0 24px #f50000;white-space:nowrap;">
          SOS • PERSON IN DANGER
        </div>
      </div>
    `
    sosMarkerRef.current = new maplibregl.Marker({ element: sosEl })
      .setLngLat(SAMPLE_SOS_INCIDENT.coordinates)
      .addTo(map)

    // Create family member markers across Abucay barangays
    SAMPLE_FAMILY_CONTACTS.forEach((contact) => {
      const famEl = document.createElement('div')
      famEl.innerHTML = `
        <div data-fam-pill style="
          display:flex;align-items:center;gap:5px;
          padding:4px 9px;border-radius:9999px;
          background:rgba(9,13,22,0.92);
          border:1.5px solid #0cc0df;
          color:#e2e8f0;
          font-family:'JetBrains Mono',monospace;
          font-size:10px;font-weight:700;
          box-shadow:0 0 18px rgba(12,192,223,0.45);
          white-space:nowrap;
          transition:all 0.25s ease;
        ">
          <span data-fam-dot style="width:7px;height:7px;border-radius:9999px;background:#0cc0df;"></span>
          <span data-fam-text>${contact.name} (${contact.relation}) • PINGING</span>
        </div>
      `
      const marker = new maplibregl.Marker({ element: famEl })
        .setLngLat(contact.coordinates)
        .addTo(map)
      familyMap.set(contact.id, { marker, el: famEl })
    })

    // Populate SOS radar center
    pulseSource?.setData({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: SAMPLE_SOS_INCIDENT.coordinates,
          },
          properties: {},
        },
      ],
    })

    // Fly camera to frame distress location & family circle across Abucay
    map.flyTo({
      center: [120.5345, 14.7204],
      zoom: 15.35,
      pitch: 56,
      bearing: -22,
      duration: 1200,
    })

    const startTime = performance.now()
    const deliveredSet = new Set<string>()

    const animate = (now: number) => {
      const elapsed = now - startTime
      const t = (elapsed / 1800) % 1
      const outerRadius = 14 + t * 58
      const outerOpacity = (1 - t) * 0.55

      if (map.getLayer('sos-pulse-outer')) {
        map.setPaintProperty('sos-pulse-outer', 'circle-radius', outerRadius)
        map.setPaintProperty('sos-pulse-outer', 'circle-opacity', outerOpacity)
        map.setPaintProperty(
          'sos-pulse-outer',
          'circle-stroke-opacity',
          (1 - t) * 0.9,
        )
      }

      const innerPulse = 9 + Math.sin(elapsed * 0.008) * 3
      if (map.getLayer('sos-pulse-inner')) {
        map.setPaintProperty('sos-pulse-inner', 'circle-radius', innerPulse)
      }

      // Animate broadcast signal lines radiating from distress location to each family member
      const lineFeatures = SAMPLE_FAMILY_CONTACTS.map((contact) => {
        const progress = Math.min(1, elapsed / contact.notifyDelayMs)
        const tip = interpolatePoint(
          SAMPLE_SOS_INCIDENT.coordinates,
          contact.coordinates,
          progress,
        )

        if (progress >= 1 && !deliveredSet.has(contact.id)) {
          deliveredSet.add(contact.id)
          setNotifiedIds(Array.from(deliveredSet))

          const entry = familyMap.get(contact.id)
          if (entry) {
            const pill = entry.el.querySelector('[data-fam-pill]') as HTMLElement | null
            const dot = entry.el.querySelector('[data-fam-dot]') as HTMLElement | null
            const text = entry.el.querySelector('[data-fam-text]') as HTMLElement | null
            if (pill) {
              pill.style.borderColor = '#f50000'
              pill.style.boxShadow = '0 0 22px rgba(245,0,0,0.6)'
            }
            if (dot) dot.style.background = '#f50000'
            if (text) {
              text.textContent = `${contact.name} (${contact.relation}) • NOTIFIED`
            }
          }
        }

        return {
          type: 'Feature' as const,
          geometry: {
            type: 'LineString' as const,
            coordinates: [SAMPLE_SOS_INCIDENT.coordinates, tip],
          },
          properties: {},
        }
      })

      broadcastSource?.setData({
        type: 'FeatureCollection',
        features: lineFeatures,
      })

      animFrameRef.current = requestAnimationFrame(animate)
    }

    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      familyMap.forEach(({ marker }) => marker.remove())
      familyMap.clear()
    }
  }, [sosActive, mapReady])

  const handleFacilityFocus = (facility: SafetyFacility) => {
    setSelectedFacility(facility)
    const map = mapRef.current
    if (!map) return

    map.flyTo({
      center: facility.coordinates,
      zoom: 16.4,
      pitch: 60,
      duration: 950,
    })

    const entry = facilityMarkersRef.current.get(facility.id)
    if (entry) {
      entry.marker.togglePopup()
    }
  }

  const handleResetView = () => {
    setSosActive(false)
    setNotifiedIds([])
    setSelectedFacility(null)
    mapRef.current?.flyTo({
      center: ABUCAY_CENTER,
      zoom: 15.2,
      pitch: 55,
      bearing: -18,
      duration: 1000,
    })
  }

  const handleToggleSos = () => {
    setSosActive((prev) => {
      if (prev) setNotifiedIds([])
      return !prev
    })
  }

  const notifiedCount = notifiedIds.length
  const totalContacts = SAMPLE_FAMILY_CONTACTS.length
  const notifyProgress = Math.round((notifiedCount / totalContacts) * 100)

  return (
    <section
      id="live-map"
      ref={sectionRef}
      className="relative z-20 overflow-hidden border-t border-slate-800/80 bg-[#090D16] py-20 sm:py-32"
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-24 left-1/2 h-80 w-[560px] -translate-x-1/2 rounded-full bg-[#0cc0df]/12 blur-[110px] will-change-transform"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div ref={headerRef} className="will-change-transform">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f50000]/40 bg-[#f50000]/10 px-3.5 py-1 font-mono text-xs font-medium text-[#f50000]">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              LIVE 3D MUNICIPAL SANDBOX // ABUCAY, BATAAN
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Test the <span className="text-[#f50000]">Abucay</span> Dispatch
              Engine <span className="text-[#0cc0df]">Before Installing.</span>
            </h2>
            <p className="mt-3 max-w-2xl text-base text-slate-400">
              Powered by MapLibre GL JS and OpenFreeMap 3D extruded buildings
              centered on Abucay Poblacion{' '}
              <code className="rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-xs text-[#0cc0df]">
                [120.5348, 14.7214]
              </code>
              . Inspect responder staging hubs or trigger a live SOS broadcast.
            </p>
          </div>

          <div
            ref={chipsRef}
            className="flex flex-wrap items-center gap-2 will-change-transform"
          >
            {SAFETY_FACILITIES.map((facility) => {
              const theme = FACILITY_COLORS[facility.kind]
              const Icon = getFacilityIcon(facility.kind)
              const isSelected = selectedFacility?.id === facility.id
              return (
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  key={facility.id}
                  type="button"
                  onClick={() => handleFacilityFocus(facility)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition ${
                    isSelected
                      ? 'border-white/50 bg-slate-800 text-white shadow-sm'
                      : `${theme.badge} hover:brightness-125`
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {facility.shortName}
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* 3D Map Frame */}
        <div
          ref={mapFrameRef}
          className="relative mt-8 overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)] will-change-transform"
        >
          <div
            ref={mapContainerRef}
            className="h-[540px] w-full sm:h-[600px]"
          />

          {!mapReady && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0B1120]/70 font-mono text-xs text-[#0cc0df]">
              {mapError
                ? `Map notice: ${mapError}`
                : 'Loading OpenFreeMap 3D Abucay tiles...'}
            </div>
          )}

          {/* Top-left Coordinate & Status HUD */}
          <div className="pointer-events-none absolute top-4 left-4 flex flex-col gap-2">
            <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-xl border border-slate-700/70 bg-[#090D16]/88 px-3.5 py-2 font-mono text-xs text-slate-200 backdrop-blur-md">
              <MapPin className="h-3.5 w-3.5 text-[#f50000]" />
              <span>14.7214° N, 120.5348° E</span>
              <span className="h-3 w-px bg-slate-700" />
              <span className="text-[#0cc0df]">PITCH 55° • 3D</span>
            </div>

            {sosActive && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="pointer-events-auto w-72 rounded-xl border border-[#f50000]/55 bg-[#090D16]/94 p-3.5 backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#f50000]">
                    <Siren className="h-3.5 w-3.5 animate-pulse" />
                    {SAMPLE_SOS_INCIDENT.id}
                  </span>
                  <span className="rounded bg-[#f50000]/20 px-1.5 py-0.5 font-mono text-[10px] text-[#ff6666]">
                    {notifiedCount}/{totalContacts} FAMILY ALERTED
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-white">
                  {SAMPLE_SOS_INCIDENT.barangay} — Danger Alert
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {SAMPLE_SOS_INCIDENT.alertMessage}
                </p>

                <div className="mt-2.5 space-y-1.5">
                  {SAMPLE_FAMILY_CONTACTS.map((contact) => {
                    const isAlerted = notifiedIds.includes(contact.id)
                    return (
                      <div
                        key={contact.id}
                        className="flex items-center justify-between rounded-lg border border-slate-800/90 bg-slate-900/80 px-2.5 py-1.5 font-mono text-[10px]"
                      >
                        <span className="text-slate-200">
                          {contact.name}{' '}
                          <span className="text-slate-500">({contact.relation})</span>
                        </span>
                        <span
                          className={
                            isAlerted ? 'font-semibold text-[#f50000]' : 'text-[#0cc0df]'
                          }
                        >
                          {isAlerted ? 'NOTIFIED' : 'ALERTING...'}
                        </span>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0cc0df] to-[#f50000] transition-all duration-300"
                    style={{ width: `${notifyProgress}%` }}
                  />
                </div>
              </motion.div>
            )}
          </div>

          {/* Floating "Simulate SOS Broadcast" Control */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {sosActive && (
              <button
                type="button"
                onClick={handleResetView}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090D16]/90 px-3.5 py-2.5 font-mono text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-slate-500 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleSos}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-semibold shadow-lg transition ${
                sosActive
                  ? 'border border-[#0cc0df]/55 bg-[#0cc0df]/20 text-[#0cc0df] backdrop-blur-md hover:bg-[#0cc0df]/30'
                  : 'bg-[#f50000] text-white shadow-[0_0_28px_rgba(245,0,0,0.55)] hover:bg-[#d90000]'
              }`}
            >
              {sosActive ? (
                <>
                  <Activity className="h-4 w-4 animate-pulse" />
                  Broadcast Active
                </>
              ) : (
                <>
                  <Navigation className="h-4 w-4" />
                  Simulate SOS Broadcast
                </>
              )}
            </button>
          </div>

          {/* Bottom Dispatch Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/90 bg-[#090D16]/95 px-5 py-3 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0cc0df]" />
                RHU Abucay
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0cc0df]" />
                Municipal Police
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#f50000]" />
                BFP Fire Station
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#f50000]" />
                Evacuation Hubs
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              Drag to orbit • Right-drag to tilt pitch • Scroll to zoom
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
