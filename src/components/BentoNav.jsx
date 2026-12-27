import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Printer, Search, Sun } from 'lucide-react'
import { navLinks } from '../data/portfolioData'
import { BrandMark } from './BrandMark'

const isMacPlatform = () => {
  if (typeof navigator === 'undefined') return false
  return /mac|iphone|ipad|ipod/i.test(
    navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || ''
  )
}

export function BentoNav({ isDark, toggleTheme, onOpenPalette }) {
  const [activeId, setActiveId] = useState(navLinks[0]?.id ?? 'summary')
  const [scrolled, setScrolled] = useState(false)
  const [shortcutLabel] = useState(() => (isMacPlatform() ? '⌘K' : 'Ctrl K'))

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sectionIds = navLinks.map((item) => item.id)
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean)

    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') {
      return undefined
    }

    const visibleRatios = new Map()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleRatios.set(entry.target.id, entry.intersectionRatio)
          } else {
            visibleRatios.delete(entry.target.id)
          }
        })

        if (visibleRatios.size > 0) {
          let bestId = null
          let bestRatio = -1
          for (const [id, ratio] of visibleRatios.entries()) {
            if (ratio > bestRatio) {
              bestRatio = ratio
              bestId = id
            }
          }
          if (bestId) setActiveId(bestId)
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.05, 0.2, 0.4, 0.6, 0.85],
      }
    )

    sections.forEach((section) => observer.observe(section))

    return () => observer.disconnect()
  }, [])

  const handleNavClick = (event, item) => {
    setActiveId(item.id)
    const target = document.getElementById(item.id)
    if (target) {
      event.preventDefault()
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      window.history.replaceState(null, '', item.href)
    }
  }

  return (
    <header className="no-print fixed inset-x-0 top-4 z-40 px-3 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className={`mx-auto flex w-full max-w-5xl items-center justify-between gap-2 rounded-full border px-2.5 py-1.5 backdrop-blur-xl transition-all duration-300 sm:px-3.5 sm:py-2 ${
          scrolled
            ? 'border-neutral-300/80 bg-white/85 shadow-[0_10px_35px_rgba(15,23,42,0.08)] dark:border-white/15 dark:bg-[#080A0F]/88 dark:shadow-[0_14px_45px_rgba(0,0,0,0.65)]'
            : 'border-neutral-200/80 bg-white/75 shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-[#080A0F]/75 dark:shadow-[0_10px_35px_rgba(0,0,0,0.45)]'
        }`}
      >
        {/* Left: Brand mark */}
        <a
          href="#summary"
          onClick={(e) => handleNavClick(e, navLinks[0])}
          className="group flex min-w-0 shrink items-center rounded-full px-1 py-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] dark:focus-visible:ring-[#10B981]"
          aria-label="rawinference-cmd — Back to top"
        >
          <BrandMark
            variant="inline"
            className="text-[12px] sm:text-sm"
          />
        </a>

        {/* Center: Desktop jump links with animated active indicator */}
        <ul className="hidden items-center gap-0.5 md:flex">
          {navLinks.map((item) => {
            const isActive = activeId === item.id
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] dark:focus-visible:ring-[#10B981] ${
                    isActive
                      ? 'text-[#059669] dark:text-[#10B981]'
                      : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="bento-nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full border border-[#059669]/25 bg-[#059669]/10 dark:border-[#10B981]/30 dark:bg-[#10B981]/12"
                    />
                  )}
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-all duration-200 ${
                      isActive
                        ? 'scale-100 bg-[#059669] shadow-[0_0_8px_rgba(5,150,105,0.65)] dark:bg-[#10B981] dark:shadow-[0_0_8px_rgba(16,185,129,0.75)]'
                        : 'scale-0 bg-transparent'
                    } ${isActive ? 'block' : 'hidden'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </a>
              </li>
            )
          })}
        </ul>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {/* Command Palette trigger */}
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label={`Open command palette (${shortcutLabel})`}
            title={`Command Palette (${shortcutLabel})`}
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-neutral-200/90 bg-neutral-100/80 px-2.5 text-xs font-medium text-neutral-600 transition-colors hover:border-[#059669]/40 hover:bg-white hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300 dark:hover:border-[#10B981]/40 dark:hover:bg-white/[0.08] dark:hover:text-white dark:focus-visible:ring-[#10B981]"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#059669] dark:text-[#10B981]" />
            <span className="hidden font-mono text-[10px] font-medium tracking-tight text-neutral-500 sm:inline-flex sm:items-center sm:rounded sm:border sm:border-neutral-300/80 sm:bg-white/90 sm:px-1.5 sm:py-0.5 dark:text-neutral-400 dark:sm:border-white/12 dark:sm:bg-[#0C0F14]">
              {shortcutLabel}
            </span>
          </button>

          {/* Print / PDF */}
          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print or save CV as PDF"
            title="Print / Save PDF"
            className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-neutral-200/90 bg-neutral-100/80 px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:border-[#059669]/40 hover:bg-white hover:text-[#059669] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300 dark:hover:border-[#10B981]/40 dark:hover:bg-white/[0.08] dark:hover:text-[#10B981] dark:focus-visible:ring-[#10B981]"
          >
            <Printer className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden lg:inline">PDF</span>
          </button>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="relative inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-neutral-200/90 bg-neutral-100/80 text-neutral-700 transition-colors hover:border-[#059669]/40 hover:bg-white hover:text-[#059669] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300 dark:hover:border-[#10B981]/40 dark:hover:bg-white/[0.08] dark:hover:text-[#10B981] dark:focus-visible:ring-[#10B981]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -60, scale: 0.5, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 60, scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="inline-flex"
                >
                  <Sun className="h-3.5 w-3.5" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 60, scale: 0.5, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: -60, scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="inline-flex"
                >
                  <Moon className="h-3.5 w-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </nav>
    </header>
  )
}

export default BentoNav
