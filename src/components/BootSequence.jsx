import { useEffect, useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { CliSpinner, usePrefersReducedMotion } from './CliMotion'

const BOOT_LINES = [
  {
    id: 'kernel',
    type: 'header',
    text: 'booting rawinference-cmd shell v2.1.0 (x86_64-cloud-ai)',
    delay: 0,
  },
  {
    id: 'data',
    type: 'ok',
    text: 'Mounted ./portfolioData.js',
    delay: 260,
  },
  {
    id: 'badges',
    type: 'ok',
    text: 'Verified 38+ Google Cloud Gold League badges',
    delay: 540,
  },
  {
    id: 'skills',
    type: 'ok',
    text: 'Loaded 4 skill modules (frontend, backend, ai-agents, devops)',
    delay: 820,
  },
  {
    id: 'index',
    type: 'ok',
    text: 'Indexed 4 projects, 5 credentials & 1 note',
    delay: 1100,
  },
  {
    id: 'ready',
    type: 'ok',
    text: 'Ready — starting interactive session',
    delay: 1380,
  },
]

const SETTLE_DELAY = 1580
const COMPLETE_DELAY = 1780
const BAR_WIDTH = 10

export function BootSequence({ onComplete }) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const [visibleCount, setVisibleCount] = useState(1)
  const [bootSettled, setBootSettled] = useState(false)
  const completedRef = useRef(false)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const finishBoot = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    onCompleteRef.current?.()
  }, [])

  useEffect(() => {
    const timers = []

    BOOT_LINES.slice(1).forEach((line, index) => {
      const t = window.setTimeout(() => {
        setVisibleCount(index + 2)
      }, line.delay)
      timers.push(t)
    })

    const settleTimer = window.setTimeout(() => {
      setBootSettled(true)
    }, SETTLE_DELAY)
    timers.push(settleTimer)

    const doneTimer = window.setTimeout(finishBoot, COMPLETE_DELAY)
    timers.push(doneTimer)

    return () => {
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [finishBoot])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Enter' || event.key === 'Escape' || event.key === ' ') {
        event.preventDefault()
        finishBoot()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [finishBoot])

  const progress = bootSettled
    ? 100
    : Math.min(100, Math.round((visibleCount / BOOT_LINES.length) * 100))
  const filledSegments = Math.round((progress / 100) * BAR_WIDTH)
  const emptySegments = Math.max(0, BAR_WIDTH - filledSegments)
  const asciiBar = `[${'█'.repeat(filledSegments)}${'░'.repeat(emptySegments)}]`

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Terminal boot sequence"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0.05 : 0.28, ease: 'easeOut' } }}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#05070A] px-3 py-4 font-mono text-slate-200 selection:bg-emerald-500/30 selection:text-emerald-100 sm:px-4 sm:py-6"
      style={{
        backgroundImage:
          'radial-gradient(rgba(16, 185, 129, 0.08) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-lg border border-emerald-500/25 bg-[#090D12]/95 shadow-[0_0_60px_-15px_rgba(16,185,129,0.22)]">
        {/* Top chrome bar */}
        <div className="flex items-center justify-between gap-2 border-b border-emerald-500/15 bg-[#05070A] px-3 py-2 text-[11px] sm:px-4 sm:py-2.5 sm:text-xs">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500/70" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400/70" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500/80" />
            <span className="ml-1 truncate text-slate-400 sm:ml-2">
              rawinference-cmd — <span className="text-emerald-400">boot.sh</span>
            </span>
          </div>

          <button
            type="button"
            onClick={finishBoot}
            className="shrink-0 cursor-pointer rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-300 transition-colors hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:px-2.5 sm:text-[11px]"
          >
            [Skip / Enter ↵]
          </button>
        </div>

        {/* Boot log output */}
        <div className="min-h-[200px] space-y-2 px-3 py-4 text-[11px] leading-relaxed sm:min-h-[230px] sm:space-y-2.5 sm:px-5 sm:py-6 sm:text-sm">
          {BOOT_LINES.slice(0, visibleCount).map((line, index) => {
            const isLastVisible = index === visibleCount - 1
            const isBooting = line.type === 'ok' && isLastVisible && !bootSettled

            return (
              <motion.div
                key={line.id}
                initial={prefersReducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: 'easeOut' }}
                className="flex min-w-0 items-start gap-2 break-words sm:gap-2.5"
              >
                {line.type === 'header' ? (
                  <p className="min-w-0 break-words text-emerald-300/95">
                    <span className="text-cyan-400">$ </span>
                    {line.text}
                    {isLastVisible && (
                      <span
                        aria-hidden="true"
                        className="cli-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#10B981]"
                      />
                    )}
                  </p>
                ) : (
                  <p className="flex min-w-0 items-start gap-1.5 text-slate-200 sm:gap-2">
                    {isBooting ? (
                      <span
                        aria-label="In progress"
                        className="inline-flex min-w-[4.1rem] shrink-0 items-center justify-center whitespace-pre text-[10px] font-semibold text-cyan-400 sm:min-w-[4.75rem] sm:text-xs"
                      >
                        {'[  '}
                        <CliSpinner active className="text-cyan-400" />
                        {'  ]'}
                      </span>
                    ) : (
                      <span className="inline-flex min-w-[4.1rem] shrink-0 items-center justify-center whitespace-pre text-[10px] font-semibold text-emerald-400 sm:min-w-[4.75rem] sm:text-xs">
                        [  OK  ]
                      </span>
                    )}
                    <span className={`min-w-0 break-words ${line.id === 'ready' ? 'font-medium text-emerald-300' : 'text-slate-300'}`}>
                      {line.text}
                      {isLastVisible && (
                        <span
                          aria-hidden="true"
                          className="cli-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#10B981]"
                        />
                      )}
                    </span>
                  </p>
                )}
              </motion.div>
            )
          })}
        </div>

        {/* Bottom progress bar */}
        <div className="border-t border-emerald-500/15 bg-[#05070A] px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 sm:text-[11px]">
            <span>initializing interactive tty0</span>
            <span className="font-mono tabular-nums text-emerald-400">
              <span aria-hidden="true" className="mr-1.5 tracking-tight text-emerald-300/90">
                {asciiBar}
              </span>
              {progress}%
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800/90">
            <motion.div
              className="h-full bg-[#10B981]"
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default BootSequence
