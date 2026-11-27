/**
 * Shared TypeScript types and GeoJSON schemas mirrored with the
 * Abucay Guardian mobile codebase for direct schema reuse.
 */

export type FacilityKind = 'health' | 'police' | 'fire' | 'evacuation'

export interface SafetyFacility {
  id: string
  name: string
  shortName: string
  kind: FacilityKind
  barangay: string
  coordinates: [number, number] // [lng, lat]
  hotline: string
  capacity?: string
  status: 'operational' | 'standby'
}

export interface FamilyContact {
  id: string
  name: string
  relation: string
  barangay: string
  coordinates: [number, number]
  channel: string
  notifyDelayMs: number
}

export interface SosIncident {
  id: string
  personName: string
  barangay: string
  coordinates: [number, number]
  triggeredAt: string
  mode: 'covert' | 'standard' | 'sms-failover'
  alertMessage: string
}

export interface FailoverTier {
  id: 'tier-1' | 'tier-2' | 'tier-3'
  tierLabel: string
  title: string
  transport: string
  latency: string
  description: string
  condition: string
  accent: 'emerald' | 'amber' | 'crimson'
  dataSpeed: number
  payloadSample: string
}

export const ABUCAY_CENTER: [number, number] = [120.5348, 14.7214]

export const SAFETY_FACILITIES: SafetyFacility[] = [
  {
    id: 'rhu-abucay',
    name: 'Abucay Rural Health Unit',
    shortName: 'Rural Health Unit',
    kind: 'health',
    barangay: 'Laon (Poblacion)',
    coordinates: [120.5342, 14.7222],
    hotline: '(047) 481-1102',
    status: 'operational',
  },
  {
    id: 'pnp-abucay',
    name: 'Abucay Municipal Police Station',
    shortName: 'Municipal Police',
    kind: 'police',
    barangay: 'Laon (Poblacion)',
    coordinates: [120.5356, 14.7209],
    hotline: '0998-598-5362',
    status: 'operational',
  },
  {
    id: 'bfp-abucay',
    name: 'BFP Abucay Fire Station',
    shortName: 'BFP Fire Station',
    kind: 'fire',
    barangay: 'Calaylayan',
    coordinates: [120.5334, 14.7203],
    hotline: '0917-822-1492',
    status: 'operational',
  },
  {
    id: 'evac-gabaldon',
    name: 'Abucay Central Evacuation Center',
    shortName: 'Central Evac Center',
    kind: 'evacuation',
    barangay: 'Wawa / Laon',
    coordinates: [120.5367, 14.7228],
    hotline: 'MDRRMO Ch. 4',
    capacity: '450 residents',
    status: 'standby',
  },
  {
    id: 'evac-capitangan',
    name: 'Capitangan Barangay Evacuation Hub',
    shortName: 'Capitangan Evac Hub',
    kind: 'evacuation',
    barangay: 'Capitangan',
    coordinates: [120.5311, 14.7165],
    hotline: '0919-402-8811',
    capacity: '220 residents',
    status: 'standby',
  },
]

export const SAMPLE_FAMILY_CONTACTS: FamilyContact[] = [
  {
    id: 'fam-mother',
    name: 'Maria Santos',
    relation: 'Mother',
    barangay: 'Brgy. Laon (Poblacion)',
    coordinates: [120.5359, 14.7216],
    channel: 'Realtime Push',
    notifyDelayMs: 650,
  },
  {
    id: 'fam-brother',
    name: 'Carlo Santos',
    relation: 'Brother',
    barangay: 'Brgy. Wawa',
    coordinates: [120.5376, 14.7231],
    channel: 'Push + SMS',
    notifyDelayMs: 1350,
  },
  {
    id: 'fam-spouse',
    name: 'Elena Reyes',
    relation: 'Spouse',
    barangay: 'Brgy. Calaylayan',
    coordinates: [120.5331, 14.7204],
    channel: 'Realtime Push',
    notifyDelayMs: 2100,
  },
]

export const SAMPLE_SOS_INCIDENT: SosIncident = {
  id: 'SOS-ABU-2041',
  personName: 'Lance Santos',
  barangay: 'Brgy. Capitangan (Zone 3)',
  coordinates: [120.5318, 14.7176],
  triggeredAt: 'LIVE SIMULATION',
  mode: 'covert',
  alertMessage: 'Person in danger • Live GPS shared with Family Circle',
}

export const FAILOVER_TIERS: FailoverTier[] = [
  {
    id: 'tier-1',
    tierLabel: 'TIER 01 // PRIMARY LINK',
    title: 'Supabase Realtime + VoIP Dispatch',
    transport: '4G / 5G / Fiber Wi-Fi',
    latency: '< 180 ms',
    condition: 'Normal & Moderate Rain',
    description:
      'Streams sub-second GPS telemetry, live battery/signal diagnostics, and encrypted push-to-talk audio directly to MDRRMO Abucay and family circles.',
    accent: 'emerald',
    dataSpeed: 0.85,
    payloadSample: '{"event":"SOS_ACTIVE","lat":14.7176,"lng":120.5318,"accuracy":4.2}',
  },
  {
    id: 'tier-2',
    tierLabel: 'TIER 02 // TYPHOON FAILOVER',
    title: 'Automated Cellular SMS Gateway',
    transport: 'GSM / SMS Shortcode Fallback',
    latency: '1.8 – 4.0 s',
    condition: 'Mobile Data Drops / Congested Towers',
    description:
      'When TCP/WebSocket packets time out for 5 seconds, the mobile client automatically compresses your GPS fix and barangay code into a deterministic SMS burst.',
    accent: 'amber',
    dataSpeed: 1.0,
    payloadSample: 'AG-SOS#14.7176,120.5318#CAPITANGAN#BAT:41%#COVERT',
  },
  {
    id: 'tier-3',
    tierLabel: 'TIER 03 // BLACKOUT SURVIVAL',
    title: 'Offline Vector Tiles & Local Hotlines',
    transport: 'On-Device SQLite + MBTiles',
    latency: '0 ms (Local)',
    condition: 'Zero Cell Signal / Grid Blackout',
    description:
      'Pre-cached Bataan terrain & Abucay evacuation center maps stay navigable offline alongside direct one-tap municipal BFP, PNP, and RHU emergency numbers.',
    accent: 'crimson',
    dataSpeed: 1.2,
    payloadSample: 'OFFLINE_CACHE: abucay_bataan_z12-z17.mbtiles [READY]',
  },
]
