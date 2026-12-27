import { useEffect, useState } from 'react'
import { BentoHero } from './components/BentoHero'
import { BentoNav } from './components/BentoNav'
import { BentoSections } from './components/BentoSections'
import { CommandPalette } from './components/CommandPalette'
import { useTheme } from './hooks/useTheme'

function App() {
  const { isDark, toggleTheme } = useTheme()
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div
      id="top"
      className="min-h-screen overflow-x-clip bento-canvas-bg bg-[#F4F5F7] text-slate-900 transition-colors duration-300 dark:bg-[#080A0F] dark:text-slate-100"
    >
      {/* Soft top radial emerald ambient glow */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_60%_45%_at_50%_-10%,rgba(16,185,129,0.14),transparent_70%)] dark:bg-[radial-gradient(ellipse_60%_45%_at_50%_-10%,rgba(16,185,129,0.16),transparent_70%)]"
      />

      <BentoNav
        isDark={isDark}
        toggleTheme={toggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main className="relative mx-auto max-w-6xl space-y-4 px-4 pb-16 sm:px-6 lg:px-8">
        <BentoHero onOpenPalette={() => setPaletteOpen(true)} />
        <BentoSections />
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        isDark={isDark}
        toggleTheme={toggleTheme}
      />
    </div>
  )
}

export default App
