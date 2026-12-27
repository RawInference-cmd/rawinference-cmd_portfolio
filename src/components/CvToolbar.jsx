import { useEffect, useState } from 'react'
import { Moon, Printer, Sun } from 'lucide-react'
import { BrandMark } from './BrandMark'
import { navLinks } from '../data/portfolioData'

export function CvToolbar({ isDark, toggleTheme }) {
  const [activeId, setActiveId] = useState(navLinks[0]?.id ?? 'summary')

  useEffect(() => {
    const sectionIds = navLinks.map((link) => link.id)
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean)

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

        if (visible.length > 0 && visible[0].target?.id) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        rootMargin: '-72px 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    )

    elements.forEach((el) => observer.observe(el))

    const handleScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 32
      if (atBottom && sectionIds.length > 0) {
        setActiveId(sectionIds[sectionIds.length - 1])
      } else if (window.scrollY < 48 && sectionIds.length > 0) {
        setActiveId(sectionIds[0])
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleScrollTop = (event) => {
    event.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setActiveId(navLinks[0]?.id ?? 'summary')
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <header className="no-print sticky top-0 z-40 h-14 w-full border-b border-slate-200/90 bg-white/85 backdrop-blur-md transition-colors duration-200 dark:border-slate-800/90 dark:bg-[#0E1219]/85">
      <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-2 px-3 sm:px-6">
        <a
          href="#top"
          onClick={handleScrollTop}
          className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:focus-visible:outline-emerald-400"
          aria-label="Scroll to top of CV"
        >
          <BrandMark variant="inline" />
        </a>

        <nav
          aria-label="CV sections"
          className="hidden items-center gap-1 lg:flex"
        >
          {navLinks.map((link) => {
            const isActive = activeId === link.id
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setActiveId(link.id)}
                className={`relative rounded-md px-2.5 py-1.5 font-mono text-[11px] font-medium tracking-tight transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {link.num ? (
                  <span
                    className={`mr-1 ${
                      isActive
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-600'
                    }`}
                  >
                    {link.num}.
                  </span>
                ) : null}
                <span>{link.label}</span>
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2.5 -bottom-[11px] h-[2px] rounded-full bg-emerald-600 dark:bg-emerald-400"
                  />
                ) : null}
              </a>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            aria-label="Print or save CV as PDF"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 font-mono text-xs font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:px-3 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
          >
            <Printer className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span className="hidden sm:inline">Print / PDF</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-emerald-300 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-emerald-500/50 dark:hover:text-emerald-400 dark:focus-visible:outline-emerald-400"
          >
            {isDark ? (
              <Sun className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <Moon className="h-3.5 w-3.5" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>
    </header>
  )
}

export default CvToolbar
