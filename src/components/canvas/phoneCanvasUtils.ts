export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + width, y, x + width, y + height, radius)
  ctx.arcTo(x + width, y + height, x, y + height, radius)
  ctx.arcTo(x, y + height, x, y, radius)
  ctx.arcTo(x, y, x + width, y, radius)
  ctx.closePath()
}

function drawPhoneIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  filled = true,
) {
  ctx.save()
  ctx.translate(cx, cy)
  const s = size / 24
  ctx.scale(s, s)
  ctx.beginPath()
  ctx.moveTo(-6, -8)
  ctx.quadraticCurveTo(-8, -8, -8, -5)
  ctx.quadraticCurveTo(-7, 4, 5, 8)
  ctx.quadraticCurveTo(8, 8, 8, 6)
  ctx.lineTo(8, 3)
  ctx.quadraticCurveTo(8, 1.5, 5.5, 1.5)
  ctx.lineTo(3.5, 1.5)
  ctx.quadraticCurveTo(2, 1.5, 1, 3)
  ctx.quadraticCurveTo(-1.5, 1.5, -3, -1)
  ctx.quadraticCurveTo(-1.5, -2, -1.5, -3.5)
  ctx.lineTo(-1.5, -5.5)
  ctx.quadraticCurveTo(-1.5, -8, -3, -8)
  ctx.closePath()
  if (filled) {
    ctx.fillStyle = color
    ctx.fill()
  } else {
    ctx.strokeStyle = color
    ctx.lineWidth = 1.8
    ctx.stroke()
  }
  ctx.restore()
}

function drawDocumentIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  filled = true,
) {
  ctx.save()
  ctx.translate(cx, cy)
  roundRect(ctx, -8, -10, 16, 20, 2.5)
  if (filled) {
    ctx.fillStyle = color
    ctx.fill()
    ctx.strokeStyle = '#FFFFFF'
  } else {
    ctx.strokeStyle = color
    ctx.lineWidth = 1.8
    ctx.stroke()
  }
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.moveTo(-4, -3)
  ctx.lineTo(4, -3)
  ctx.moveTo(-4, 1)
  ctx.lineTo(4, 1)
  ctx.moveTo(-4, 5)
  ctx.lineTo(2, 5)
  ctx.stroke()
  ctx.restore()
}

function drawPinIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  filled = true,
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.beginPath()
  ctx.arc(0, -3, 7, Math.PI, 0, false)
  ctx.quadraticCurveTo(7, 3, 0, 10)
  ctx.quadraticCurveTo(-7, 3, -7, -3)
  ctx.closePath()
  if (filled) {
    ctx.fillStyle = color
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(0, -3, 2.6, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.strokeStyle = color
    ctx.lineWidth = 1.8
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, -3, 2.5, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawUsersIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  filled = true,
) {
  ctx.save()
  ctx.translate(cx, cy)
  if (filled) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(-4, -4, 3.6, 0, Math.PI * 2)
    ctx.arc(4.5, -3.5, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(-4, 7, 6.5, Math.PI, 0, false)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(4.5, 7, 5, Math.PI, 0, false)
    ctx.fill()
  } else {
    ctx.strokeStyle = color
    ctx.lineWidth = 1.7
    ctx.beginPath()
    ctx.arc(-3.5, -4, 3.2, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(-3.5, 7, 6, Math.PI, 0, false)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(4.5, -3.5, 2.6, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(4.5, 7, 4.5, Math.PI, -0.3, false)
    ctx.stroke()
  }
  ctx.restore()
}

function drawClipboardIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = color
  roundRect(ctx, -8, -8, 16, 18, 2.5)
  ctx.fill()
  ctx.fillStyle = '#FEF08A'
  roundRect(ctx, -4, -10.5, 8, 4.5, 1.5)
  ctx.fill()
  ctx.restore()
}

function drawUserIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  filled = true,
) {
  ctx.save()
  ctx.translate(cx, cy)
  if (filled) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(0, -4.5, 4.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(0, 8, 7.5, Math.PI, 0, false)
    ctx.fill()
  } else {
    ctx.strokeStyle = color
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.arc(0, -4.5, 4, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 8, 7, Math.PI, 0, false)
    ctx.stroke()
  }
  ctx.restore()
}

function drawHomeIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, -9)
  ctx.lineTo(10, 0)
  ctx.lineTo(7, 0)
  ctx.lineTo(7, 9)
  ctx.lineTo(-7, 9)
  ctx.lineTo(-7, 0)
  ctx.lineTo(-10, 0)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  roundRect(ctx, -2.5, 2, 5, 7, 1)
  ctx.fill()
  ctx.restore()
}

interface QuickActionCard {
  labelLines: string[]
  topColor: string
  bgTint: string
  iconColor: string
  kind: 'phone' | 'doc' | 'pin' | 'users' | 'clipboard' | 'user'
}

const QUICK_ACTIONS: QuickActionCard[] = [
  {
    labelLines: ['Hotlines'],
    topColor: '#F97316',
    bgTint: '#FFF1E6',
    iconColor: '#F97316',
    kind: 'phone',
  },
  {
    labelLines: ['Procedures'],
    topColor: '#0cc0df',
    bgTint: '#E6F8FC',
    iconColor: '#0284C7',
    kind: 'doc',
  },
  {
    labelLines: ['Tracker'],
    topColor: '#16A34A',
    bgTint: '#E7F8ED',
    iconColor: '#16A34A',
    kind: 'pin',
  },
  {
    labelLines: ['Family'],
    topColor: '#0cc0df',
    bgTint: '#E6F4FA',
    iconColor: '#0284C7',
    kind: 'users',
  },
  {
    labelLines: ['Emergency', 'Plan'],
    topColor: '#EAB308',
    bgTint: '#FEF9E3',
    iconColor: '#EAB308',
    kind: 'clipboard',
  },
  {
    labelLines: ['Profile'],
    topColor: '#0B1E47',
    bgTint: '#E8EDF5',
    iconColor: '#0B1E47',
    kind: 'user',
  },
]

/**
 * Recreates the Abucay Guardian mobile home screen inside the 3D phone's
 * CanvasTexture (480x880): Navy SOS hero header, Quick Actions 3x2 grid,
 * Quick Call cards (911 EMERGENCY & MDRRMO-ABUCAY), and bottom nav bar.
 */
export function drawPhoneScreen(
  ctx: CanvasRenderingContext2D,
  time: number,
  _scrollProgress: number,
  sosTriggered = false,
) {
  const w = ctx.canvas.width
  const h = ctx.canvas.height

  // 1. Light Ice-Gray App Surface
  ctx.fillStyle = '#F3F6FA'
  ctx.fillRect(0, 0, w, h)

  // 2. Top Navy Rounded Header (#0B1E47)
  const headerH = 318
  ctx.save()
  ctx.fillStyle = sosTriggered ? '#220917' : '#0B1E47'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(w, 0)
  ctx.lineTo(w, headerH - 32)
  ctx.quadraticCurveTo(w, headerH, w - 32, headerH)
  ctx.lineTo(32, headerH)
  ctx.quadraticCurveTo(0, headerH, 0, headerH - 32)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // Top Greeting + Subtitle
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '700 25px "Inter", sans-serif'
  ctx.fillText('Hello, User 👋', 26, 50)

  ctx.fillStyle = '#94A3B8'
  ctx.font = '500 14px "Inter", sans-serif'
  ctx.fillText('Stay safe in Abucay, Bataan', 26, 74)

  // Top-right Profile Avatar Circle
  ctx.strokeStyle = '#FFFFFF'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.arc(w - 46, 52, 18, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(w - 46, 47, 6, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(w - 46, 65, 11, Math.PI * 1.15, Math.PI * 1.85, false)
  ctx.stroke()

  // 3. Central SOS Emergency Button with Animated Halo
  const cx = w / 2
  const cy = 180
  const pulseSpeed = sosTriggered ? 1.5 : 0.75
  const pulse = (time * pulseSpeed) % 1

  // Expanding outer pulse ring
  ctx.strokeStyle = `rgba(245, 0, 0, ${(1 - pulse) * (sosTriggered ? 0.75 : 0.42)})`
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(cx, cy, 74 + pulse * 30, 0, Math.PI * 2)
  ctx.stroke()

  // Soft outer crimson halo
  ctx.fillStyle = sosTriggered
    ? 'rgba(245, 0, 0, 0.34)'
    : 'rgba(245, 0, 0, 0.2)'
  ctx.beginPath()
  ctx.arc(cx, cy, 80, 0, Math.PI * 2)
  ctx.fill()

  // Main Red SOS Circle (#f50000 / #E53935)
  const sosGrad = ctx.createRadialGradient(cx, cy - 14, 10, cx, cy, 68)
  sosGrad.addColorStop(0, '#ff3333')
  sosGrad.addColorStop(1, '#f50000')
  ctx.fillStyle = sosGrad
  ctx.beginPath()
  ctx.arc(cx, cy, 68, 0, Math.PI * 2)
  ctx.fill()

  // White Warning Triangle Icon inside SOS Button
  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.moveTo(cx, cy - 40)
  ctx.lineTo(cx + 18, cy - 10)
  ctx.lineTo(cx - 18, cy - 10)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#f50000'
  ctx.font = '800 18px "Inter", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('!', cx, cy - 14)

  // SOS & Emergency Text
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '800 28px "Inter", sans-serif'
  ctx.fillText(sosTriggered ? 'ACTIVE' : 'SOS', cx, cy + 22)
  ctx.font = '500 12px "Inter", sans-serif'
  ctx.fillStyle = '#FFE4E6'
  ctx.fillText(sosTriggered ? 'Broadcasting' : 'Emergency', cx, cy + 40)

  // Prompt under SOS button
  ctx.fillStyle = sosTriggered ? '#FCA5A5' : '#94A3B8'
  ctx.font = '500 13px "Inter", sans-serif'
  ctx.fillText(
    sosTriggered ? 'SOS Alert Active — Rescue Notified' : 'Tap to activate SOS alert',
    cx,
    292,
  )
  ctx.textAlign = 'left'

  // 4. Quick Actions Section
  ctx.fillStyle = '#0F172A'
  ctx.font = '700 20px "Inter", sans-serif'
  ctx.fillText('Quick Actions', 26, 362)

  const gridLeft = 24
  const gap = 12
  const cardW = (w - gridLeft * 2 - gap * 2) / 3
  const cardH = 122

  QUICK_ACTIONS.forEach((item, index) => {
    const col = index % 3
    const row = Math.floor(index / 3)
    const x = gridLeft + col * (cardW + gap)
    const y = 382 + row * (cardH + gap)

    // Card shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.05)'
    roundRect(ctx, x, y + 3, cardW, cardH, 16)
    ctx.fill()

    // White Card Body
    ctx.fillStyle = '#FFFFFF'
    roundRect(ctx, x, y, cardW, cardH, 16)
    ctx.fill()

    ctx.strokeStyle = '#E2E8F0'
    ctx.lineWidth = 1
    roundRect(ctx, x, y, cardW, cardH, 16)
    ctx.stroke()

    // Colored top bar accent
    ctx.save()
    ctx.beginPath()
    roundRect(ctx, x, y, cardW, cardH, 16)
    ctx.clip()
    ctx.fillStyle = item.topColor
    ctx.fillRect(x, y, cardW, 4)
    ctx.restore()

    // Soft tinted icon circle
    const iconCx = x + cardW / 2
    const iconCy = y + 46
    ctx.fillStyle = item.bgTint
    ctx.beginPath()
    ctx.arc(iconCx, iconCy, 22, 0, Math.PI * 2)
    ctx.fill()

    if (item.kind === 'phone') drawPhoneIcon(ctx, iconCx, iconCy, 20, item.iconColor, true)
    if (item.kind === 'doc') drawDocumentIcon(ctx, iconCx, iconCy, item.iconColor, true)
    if (item.kind === 'pin') drawPinIcon(ctx, iconCx, iconCy, item.iconColor, true)
    if (item.kind === 'users') drawUsersIcon(ctx, iconCx, iconCy, item.iconColor, true)
    if (item.kind === 'clipboard') drawClipboardIcon(ctx, iconCx, iconCy, item.iconColor)
    if (item.kind === 'user') drawUserIcon(ctx, iconCx, iconCy, item.iconColor, true)

    // Label
    ctx.fillStyle = '#1E293B'
    ctx.font = '600 13px "Inter", sans-serif'
    ctx.textAlign = 'center'
    if (item.labelLines.length === 1) {
      ctx.fillText(item.labelLines[0], iconCx, y + 96)
    } else {
      ctx.fillText(item.labelLines[0], iconCx, y + 90)
      ctx.fillText(item.labelLines[1], iconCx, y + 106)
    }
    ctx.textAlign = 'left'
  })

  // 5. Quick Call Section
  const quickCallY = 668
  ctx.fillStyle = '#0F172A'
  ctx.font = '700 20px "Inter", sans-serif'
  ctx.fillText('Quick Call', 26, quickCallY)

  ctx.fillStyle = '#0cc0df'
  ctx.font = '600 14px "Inter", sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('See all', w - 26, quickCallY)
  ctx.textAlign = 'left'

  // Quick Call Row 1: 911 EMERGENCY
  const row1Y = 686
  ctx.fillStyle = '#FFFFFF'
  roundRect(ctx, 24, row1Y, w - 48, 72, 16)
  ctx.fill()
  ctx.strokeStyle = '#E2E8F0'
  ctx.lineWidth = 1
  roundRect(ctx, 24, row1Y, w - 48, 72, 16)
  ctx.stroke()

  ctx.fillStyle = '#FEE2E2'
  ctx.beginPath()
  ctx.arc(62, row1Y + 36, 19, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#f50000'
  ctx.beginPath()
  ctx.arc(62, row1Y + 36, 10, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '800 13px "Inter", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('!', 62, row1Y + 41)
  ctx.textAlign = 'left'

  ctx.fillStyle = '#0F172A'
  ctx.font = '700 15px "Inter", sans-serif'
  ctx.fillText('911 EMERGENCY', 94, row1Y + 32)
  ctx.fillStyle = '#64748B'
  ctx.font = '500 13px "Inter", sans-serif'
  ctx.fillText('911', 94, row1Y + 52)

  drawPhoneIcon(ctx, w - 54, row1Y + 36, 18, '#16A34A', true)

  // Quick Call Row 2: MDRRMO-ABUCAY (partially peeking above nav bar)
  const row2Y = 768
  ctx.fillStyle = '#FFFFFF'
  roundRect(ctx, 24, row2Y, w - 48, 60, 16)
  ctx.fill()
  ctx.strokeStyle = '#E2E8F0'
  roundRect(ctx, 24, row2Y, w - 48, 60, 16)
  ctx.stroke()

  ctx.fillStyle = '#FFEDD5'
  ctx.beginPath()
  ctx.arc(62, row2Y + 30, 19, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#0F172A'
  ctx.font = '700 15px "Inter", sans-serif'
  ctx.fillText('MDRRMO-ABUCAY', 94, row2Y + 35)

  // 6. Bottom Navigation Bar
  const navH = 70
  const navY = h - navH
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, navY, w, navH)
  ctx.strokeStyle = '#E2E8F0'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, navY)
  ctx.lineTo(w, navY)
  ctx.stroke()

  const navItems = [
    { label: 'Home', kind: 'home' as const, active: true },
    { label: 'Hotlines', kind: 'phone' as const, active: false },
    { label: 'Guide', kind: 'doc' as const, active: false },
    { label: 'Tracker', kind: 'pin' as const, active: false },
    { label: 'Family', kind: 'users' as const, active: false },
    { label: 'Profile', kind: 'user' as const, active: false },
  ]

  const tabW = w / navItems.length
  navItems.forEach((tab, idx) => {
    const tabCx = tabW * idx + tabW / 2
    const iconY = navY + 24
    const color = tab.active ? '#0B1E47' : '#94A3B8'

    if (tab.kind === 'home') drawHomeIcon(ctx, tabCx, iconY, color)
    if (tab.kind === 'phone') drawPhoneIcon(ctx, tabCx, iconY, 17, color, false)
    if (tab.kind === 'doc') drawDocumentIcon(ctx, tabCx, iconY, color, false)
    if (tab.kind === 'pin') drawPinIcon(ctx, tabCx, iconY, color, false)
    if (tab.kind === 'users') drawUsersIcon(ctx, tabCx, iconY, color, false)
    if (tab.kind === 'user') drawUserIcon(ctx, tabCx, iconY, color, false)

    ctx.fillStyle = color
    ctx.font = tab.active ? '700 11px "Inter", sans-serif' : '500 11px "Inter", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(tab.label, tabCx, navY + 52)
    ctx.textAlign = 'left'
  })
}
