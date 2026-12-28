import { useCallback, useEffect, useState } from 'react'
import { Moon, Printer, Sun } from 'lucide-react'
import { BootSequence } from './components/BootSequence'
import { PrintableCv } from './components/PrintableCv'
import { TerminalBlocks } from './components/TerminalBlocks'
import { TerminalCursor } from './components/TerminalCursor'
import { TerminalHero } from './components/TerminalHero'
import { TerminalPromptBar } from './components/TerminalPromptBar'
import { useTheme } from './hooks/useTheme'
import { trackEvent, trackPageView } from './utils/analytics'
import { applyRuntimeTheme } from './lib/themeRuntime'

const SECTION_TABS = [
  'summary',
  'experience',
  'skills',
  'projects',
  'certificates',
  'notes',
  'contact',
]

function formatClock() {
  return new Date().toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function App() {
  const { isDark, toggleTheme } = useTheme()
  const [bootDone, setBootDone] = useState(false)
  const [fxEnabled, setFxEnabled] = useState(false)
  const [activeSection, setActiveSection] = useState('summary')
  const [pendingCommand, setPendingCommand] = useState(null)
  const [clock, setClock] = useState(formatClock)

  // Track initial page view via zero-network local analytics seam
  useEffect(() => {
    trackPageView()
  }, [])

  // Hydrate published runtime theme from Admin API when backend is running
  useEffect(() => {
    let cancelled = false
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        if (data.theme) applyRuntimeTheme(data.theme)
        if (data.profile?.seo?.title) document.title = data.profile.seo.title
      })
      .catch(() => {
        // Offline / static fallback: keep bundled defaults silently
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Live HH:MM:SS status bar clock
  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(formatClock())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Track active section with IntersectionObserver
  useEffect(() => {
    const elements = SECTION_TABS.map((id) => document.getElementById(id)).filter(Boolean)
    if (elements.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [bootDone])

  const handleScrollSection = useCallback((sectionId) => {
    const target = document.getElementById(sectionId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveSection(sectionId)
    }
  }, [])

  const handleExternalCommandConsumed = useCallback(() => {
    setPendingCommand(null)
  }, [])

  return (
    <>
      <div
        id="top"
        className="no-print min-h-screen overflow-x-clip bg-[#FAFAFA] font-mono text-[#37474F] transition-colors duration-200 dark:bg-[#0F111A] dark:text-[#EEFFFF] print:hidden"
      >
      {/* Custom desktop terminal reticle cursor */}
      <TerminalCursor />

      {/* Optional subtle CRT scanlines overlay */}
      {fxEnabled && (
        <div
          aria-hidden="true"
          className="crt-scanlines no-print pointer-events-none fixed inset-0 z-50"
        />
      )}

      {/* Boot sequence overlay */}
      {!bootDone && <BootSequence onComplete={() => setBootDone(true)} />}

      {/* Material Window Chrome Header */}
      <header className="no-print sticky top-0 z-30 border-b border-[#CFD8DC]/80 bg-[#FFFFFF]/90 backdrop-blur-md transition-colors dark:border-[#82AAFF]/15 dark:bg-[#0F111A]/90">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-2 px-2.5 sm:px-6">
          {/* Left: Window Dots + Tab Label */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/75 dark:bg-rose-500/65" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75 dark:bg-amber-500/65" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80 dark:bg-emerald-400/75" />
            </div>
            <button
              type="button"
              onClick={() => handleScrollSection('summary')}
              className="min-w-0 cursor-pointer truncate text-xs font-medium text-slate-700 transition-colors hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-400"
            >
              ~/rawinference-cmd — zsh
            </button>
          </div>

          {/* Right: Theme & Print Controls */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                trackEvent('theme_toggle', { next: isDark ? 'light' : 'dark' })
                toggleTheme()
              }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-slate-300 bg-white text-slate-600 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-emerald-400/40 dark:hover:text-emerald-400"
              aria-label={isDark ? 'Switch to Material Lighter theme' : 'Switch to Material Ocean Dark theme'}
              title={isDark ? 'Switch to Material Lighter theme' : 'Switch to Material Ocean Dark theme'}
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                trackEvent('print_cv', { source: 'header' })
                window.print()
              }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-slate-300 bg-white text-slate-600 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-emerald-400/40 dark:hover:text-emerald-400"
              aria-label="Print CV as A4 PDF"
              title="Print CV (A4)"
            >
              <Printer className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Terminal Blocks */}
      <main className="mx-auto max-w-5xl space-y-6 px-3 pt-6 pb-44 sm:px-6 sm:pb-40">
        <TerminalHero isDark={isDark} />
        <TerminalBlocks />
      </main>

      {/* Sticky Bottom Interactive Shell Bar */}
      <TerminalPromptBar
        isDark={isDark}
        toggleTheme={toggleTheme}
        fxEnabled={fxEnabled}
        toggleFx={() => setFxEnabled((prev) => !prev)}
        onScrollSection={handleScrollSection}
        externalCommand={pendingCommand}
        onExternalCommandConsumed={handleExternalCommandConsumed}
        activeSection={activeSection}
        clock={clock}
      />
      </div>

      {/* Dedicated Print-Only 2-Page Executive A4 CV */}
      <PrintableCv />
    </>
  )
}

export default App
