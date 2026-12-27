import { useEffect } from 'react'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from './hooks/useTheme'

const TOKEN_SWATCHES = [
  { label: 'Electric Cyan', hex: '#06B6D4', swatchClass: 'bg-[#06B6D4]' },
  { label: 'Electric Blue', hex: '#3B82F6', swatchClass: 'bg-[#3B82F6]' },
  { label: 'Violet', hex: '#8B5CF6', swatchClass: 'bg-[#8B5CF6]' },
]

function App() {
  const { isDark, toggleTheme } = useTheme()

  useEffect(() => {
    AOS.init({ duration: 800, once: true })
  }, [])

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 transition-colors duration-300 dark:bg-[#0B1120] dark:text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-8 flex w-full items-center justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="glass-surface inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-[#06B6D4] hover:text-[#06B6D4] dark:text-slate-200 dark:hover:text-[#06B6D4]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>

        <main className="w-full" data-aos="fade-up">
          <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#06B6D4]">
            Phase 1 Foundation Smoke Test
          </p>
          <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">
            <span className="text-gradient-accent">Rana Sen</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl font-sans text-base text-slate-600 sm:text-lg dark:text-slate-400">
            Full-Stack &amp; AI Agentic Developer — Foundation Ready
          </p>

          <div className="glass-surface mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-4 rounded-2xl p-6 sm:grid-cols-3">
            {TOKEN_SWATCHES.map((token) => (
              <div
                key={token.hex}
                className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-white/70 px-4 py-3 text-left dark:border-slate-800 dark:bg-slate-900/70"
              >
                <span className={`h-8 w-8 shrink-0 rounded-lg ${token.swatchClass}`} />
                <div>
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {token.label}
                  </p>
                  <p className="font-sans text-xs text-slate-500 dark:text-slate-400">
                    {token.hex}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
