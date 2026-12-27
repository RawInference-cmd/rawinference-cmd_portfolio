import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react'
import { navLinks, profile } from '../data/portfolioData'

function ThemeToggleButton({ isDark, toggleTheme, className = '' }) {
  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileTap={{ scale: 0.92 }}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white/75 text-slate-700 shadow-sm backdrop-blur-md transition-colors hover:border-[#06B6D4]/60 hover:text-[#06B6D4] dark:border-slate-800/90 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:border-[#06B6D4]/60 dark:hover:text-[#06B6D4] ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? 'sun' : 'moon'}
          initial={{ rotate: -90, scale: 0.6, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.6, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="inline-flex items-center justify-center"
        >
          {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}

export function Navbar({ isDark, toggleTheme }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeId, setActiveId] = useState('home')

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24)

      const scrollOffset = window.scrollY + 140
      let current = 'home'
      for (const link of navLinks) {
        const section = document.getElementById(link.id)
        if (section && section.offsetTop <= scrollOffset) {
          current = link.id
        }
      }
      setActiveId(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen])

  const handleLinkClick = (id) => {
    setActiveId(id)
    setMobileOpen(false)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-slate-200/75 bg-white/80 shadow-sm backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#0B1120]/80'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Left: Gradient RS Monogram + Rana Sen Wordmark */}
        <a
          href="#home"
          onClick={() => handleLinkClick('home')}
          className="group flex shrink-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-lg"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] font-display text-sm font-bold tracking-wider text-white shadow-md shadow-[#3B82F6]/25 transition-transform duration-300 group-hover:scale-105">
            RS
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {profile.name}
            </span>
            <span className="mt-0.5 font-sans text-[11px] font-medium text-slate-500 dark:text-slate-400">
              @{profile.handle}
            </span>
          </span>
        </a>

        {/* Center: Desktop Navigation Links */}
        <div className="hidden items-center gap-1 rounded-full border border-slate-200/70 bg-white/65 px-2 py-1.5 backdrop-blur-md md:flex dark:border-slate-800/80 dark:bg-slate-900/65">
          {navLinks.map((link) => {
            const isActive = activeId === link.id
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={() => handleLinkClick(link.id)}
                className={`relative rounded-full px-3.5 py-1.5 font-sans text-sm font-medium transition-colors lg:px-4 ${
                  isActive
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#06B6D4]/15 via-[#3B82F6]/15 to-[#8B5CF6]/15 ring-1 ring-[#06B6D4]/30 dark:from-[#06B6D4]/20 dark:via-[#3B82F6]/20 dark:to-[#8B5CF6]/20"
                  />
                )}
                {link.label}
              </a>
            )
          })}
        </div>

        {/* Right: Theme Toggle + Hire Me CTA (Desktop) & Hamburger (Mobile) */}
        <div className="flex items-center gap-2.5">
          <ThemeToggleButton isDark={isDark} toggleTheme={toggleTheme} />

          <a
            href="#contact"
            onClick={() => handleLinkClick('contact')}
            className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] px-4 py-2.5 font-sans text-sm font-semibold text-white shadow-md shadow-[#3B82F6]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#3B82F6]/35 md:inline-flex"
          >
            <span>Hire Me</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white/75 text-slate-700 shadow-sm backdrop-blur-md transition-colors hover:border-[#06B6D4]/60 hover:text-[#06B6D4] md:hidden dark:border-slate-800/90 dark:bg-slate-900/75 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </motion.button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-0 z-40 bg-slate-950/55 backdrop-blur-sm md:hidden"
              aria-hidden="true"
            />

            <motion.aside
              key="nav-drawer"
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[290px] max-w-[85vw] flex-col border-l border-slate-200/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl md:hidden dark:border-slate-800 dark:bg-[#0B1120]/95"
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-5 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] font-display text-xs font-bold text-white">
                    RS
                  </span>
                  <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {profile.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-[#06B6D4] hover:text-[#06B6D4] dark:border-slate-800 dark:text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-1.5">
                {navLinks.map((link, index) => {
                  const isActive = activeId === link.id
                  return (
                    <motion.a
                      key={link.id}
                      href={link.href}
                      onClick={() => handleLinkClick(link.id)}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * index, duration: 0.22 }}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 font-sans text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-gradient-to-r from-[#06B6D4]/15 via-[#3B82F6]/15 to-[#8B5CF6]/15 text-[#06B6D4] ring-1 ring-[#06B6D4]/30 dark:text-[#22D3EE]'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#06B6D4] to-[#8B5CF6]" />
                      )}
                    </motion.a>
                  )
                })}
              </div>

              <div className="mt-auto space-y-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/70">
                  <span className="font-sans text-sm font-medium text-slate-700 dark:text-slate-300">
                    Appearance
                  </span>
                  <ThemeToggleButton isDark={isDark} toggleTheme={toggleTheme} className="h-9 w-9" />
                </div>

                <a
                  href="#contact"
                  onClick={() => handleLinkClick('contact')}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] px-4 py-3 font-sans text-sm font-semibold text-white shadow-md shadow-[#3B82F6]/25"
                >
                  <span>Hire Me</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
