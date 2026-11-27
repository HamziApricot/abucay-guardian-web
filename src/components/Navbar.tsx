import { useState } from 'react'
import { Menu, Radio, X } from 'lucide-react'
import { BrandName } from './BrandName'

const NAV_LINKS = [
  { href: '#architecture', label: '3D Layers' },
  { href: '#explore-app', label: 'Explore App' },
  { href: '#live-map', label: 'Abucay Map' },
  { href: '#failover', label: 'Offline Failover' },
  { href: '#download', label: 'Mobile App' },
]

/**
 * Compact responsive navigation bar locked to 56px (`h-14`) on mobile
 * with a collapsible drawer so it never crowds small portrait viewports.
 */
export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-white/10 bg-[#090D16]/85 backdrop-blur-md md:h-16">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 md:px-8">
        {/* Compact Brand */}
        <a href="#hero" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Abucay Guardian Logo"
            className="h-8 w-8 object-contain drop-shadow-[0_2px_10px_rgba(245,0,0,0.4)] md:h-9 md:w-9"
          />
          <BrandName className="font-display text-base font-bold tracking-tight md:text-lg" />
        </a>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-7 text-xs font-medium text-slate-300 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition hover:text-[#0cc0df]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2">
          <a
            href="#live-map"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#f50000] px-3 py-1.5 font-display text-xs font-semibold text-white shadow-[0_0_20px_rgba(245,0,0,0.4)] transition hover:bg-[#d90000] md:px-4 md:py-2 md:text-sm"
          >
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>Live Map</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={open}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg p-2 text-slate-200 transition hover:bg-white/10 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {open && (
        <nav className="flex flex-col gap-3 border-b border-white/10 bg-[#090D16]/95 px-4 py-4 text-sm text-slate-200 backdrop-blur-md md:hidden">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-1.5 transition hover:bg-white/5 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
