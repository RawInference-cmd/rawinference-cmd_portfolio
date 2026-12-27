import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import heroAvatar from '../assets/hero-avatar.jpg'
import { profile, stats, languages } from '../data/portfolioData'
import {
  CliCommandHeader,
  ScrambleText,
  TypewriterText,
  usePrefersReducedMotion,
} from './CliMotion'
import { HeroPulseCanvas } from './HeroPulseCanvas'

const IDENTITY_LINES = [
  'rawinference-cmd',
  'rawinference-cmd --ai',
  'rawinference-cmd --cloud',
  'rawinference-cmd --fullstack',
]

function LoopingIdentityLine({ prefersReducedMotion }) {
  const [lineIndex, setLineIndex] = useState(0)
  const [charCount, setCharCount] = useState(IDENTITY_LINES[0].length)
  const [phase, setPhase] = useState('holding') // typing | holding | deleting | waiting

  useEffect(() => {
    if (prefersReducedMotion) return undefined

    const currentLine = IDENTITY_LINES[lineIndex]
    let delay = 68

    if (phase === 'typing') {
      if (charCount >= currentLine.length) {
        delay = 1500
      } else {
        delay = 65
      }
    } else if (phase === 'holding') {
      delay = 1500
    } else if (phase === 'deleting') {
      delay = charCount <= 0 ? 280 : 34
    } else if (phase === 'waiting') {
      delay = 260
    }

    const timer = window.setTimeout(() => {
      if (phase === 'typing') {
        if (charCount < currentLine.length) {
          setCharCount((c) => c + 1)
        } else {
          setPhase('holding')
        }
      } else if (phase === 'holding') {
        setPhase('deleting')
      } else if (phase === 'deleting') {
        if (charCount > 0) {
          setCharCount((c) => c - 1)
        } else {
          setPhase('waiting')
        }
      } else {
        setLineIndex((i) => (i + 1) % IDENTITY_LINES.length)
        setPhase('typing')
      }
    }, delay)

    return () => window.clearTimeout(timer)
  }, [charCount, lineIndex, phase, prefersReducedMotion])

  const displayed = prefersReducedMotion
    ? IDENTITY_LINES[0]
    : IDENTITY_LINES[lineIndex].slice(0, charCount)
  const flagSplit = displayed.indexOf(' ')
  const cmdPart = flagSplit === -1 ? displayed : displayed.slice(0, flagSplit)
  const flagPart = flagSplit === -1 ? '' : displayed.slice(flagSplit)

  return (
    <div
      className="flex min-w-0 items-baseline gap-2 pt-1 sm:gap-2.5"
      aria-label={`Active identity: ${IDENTITY_LINES[0]}`}
    >
      <span
        aria-hidden="true"
        className="shrink-0 select-none text-base font-bold text-emerald-600 sm:text-2xl md:text-3xl dark:text-[#10B981]"
      >
        $
      </span>
      <h1 className="min-w-0 break-words text-base font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl md:text-3xl dark:text-slate-50">
        <span>{cmdPart}</span>
        {flagPart && (
          <span className="text-emerald-600 dark:text-emerald-400">{flagPart}</span>
        )}
        <span aria-hidden="true" className="cli-cursor ml-1" />
      </h1>
    </div>
  )
}

const ASCII_BANNER = [
  ' ____                 ___       __                                                      _ ',
  '|  _ \\ __ ___      __|_ _|_ __ / _| ___ _ __ ___ _ __   ___ ___        ___ _ __ ___   __| |',
  '| |_) / _` \\ \\ /\\ / / | || \'_ \\| |_/ _ \\ \'__/ _ \\ \'_ \\ / __/ _ \\_____ / __| \'_ ` _ \\ / _` |',
  '|  _ < (_| |\\ V  V /  | || | | |  _|  __/ | |  __/ | | | (_|  __/_____| (__| | | | | | (_| |',
  '|_| \\_\\__,_| \\_/\\_/  |___|_| |_|_|  \\___|_|  \\___|_| |_|\\___\\___|      \\___|_| |_| |_|\\__,_|',
].join('\n')

const QUICK_COMMANDS = [
  'whoami',
  'experience',
  'skills',
  'projects',
  'certs',
  'contact',
  'sudo hire-me',
]

const PALETTE_SWATCHES = [
  'bg-slate-900 dark:bg-slate-800',
  'bg-rose-500',
  'bg-emerald-500',
  'bg-amber-400',
  'bg-blue-500',
  'bg-violet-500',
  'bg-cyan-400',
  'bg-slate-200 dark:bg-slate-100',
]

export function TerminalHero({ onRunCommand, isDark = true }) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const experienceStat = stats.find((item) => item.id === 'experience')
  const badgeStat = stats.find((item) => item.id === 'badges')

  const neofetchSpecs = [
    { key: 'user', value: profile.name },
    { key: 'handle', value: `@${profile.handle}`, scramble: true, duration: 500 },
    { key: 'role', value: profile.role },
    { key: 'location', value: profile.location },
    {
      key: 'uptime',
      value: experienceStat
        ? `${experienceStat.value} ${experienceStat.label}`
        : '3+ Years Experience',
      scramble: true,
      duration: 560,
    },
    {
      key: 'cloud',
      value: badgeStat
        ? `${badgeStat.value} GCP Badges (Gold League)`
        : '38+ GCP Badges (Gold League)',
      scramble: true,
      duration: 640,
    },
    {
      key: 'languages',
      value: languages.map((lang) => lang.name).join(' · '),
    },
  ]

  const specListVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.045,
        delayChildren: prefersReducedMotion ? 0 : 0.1,
      },
    },
  }

  const specItemVariants = {
    hidden: prefersReducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: prefersReducedMotion ? 0 : 0.2, ease: 'easeOut' },
    },
  }

  const chipListVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.035,
        delayChildren: prefersReducedMotion ? 0 : 0.18,
      },
    },
  }

  const chipItemVariants = {
    hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' },
    },
  }

  return (
    <section
      id="summary"
      className="scroll-mt-16 pt-2 pb-6 sm:pt-4 sm:pb-8"
      aria-label="Profile Summary"
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: 'easeOut' }}
        className="tui-block relative overflow-hidden rounded-lg border border-slate-200/90 bg-[#F8FAFC] font-mono shadow-sm dark:border-emerald-500/20 dark:bg-[#05070A] dark:shadow-[0_0_40px_-20px_rgba(16,185,129,0.2)]"
      >
        <HeroPulseCanvas isDark={isDark} />

        {/* Warp-style executed command block header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/90 px-3.5 py-2.5 text-xs backdrop-blur-[2px] sm:px-5 sm:text-[13px] dark:border-emerald-500/15 dark:bg-[#0B0F15]/90">
          <div className="min-w-0 flex-1">
            <CliCommandHeader
              prompt="rawinference-cmd@portfolio:~$"
              command="neofetch --profile"
              speed={22}
              spinnerMs={240}
            />
          </div>

          <div className="hidden shrink-0 items-center gap-2 text-[11px] text-slate-500 sm:flex dark:text-slate-400">
            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-400">
              exit 0
            </span>
            <span>tty0</span>
          </div>
        </div>

        {/* Block body */}
        <div className="relative z-10 space-y-6 p-4 sm:space-y-7 sm:p-6">
          {/* Responsive ASCII Art Banner + Looping Typewriter Identity */}
          <div className="space-y-3">
            <div className="max-w-full overflow-x-auto pb-1">
              <pre
                aria-label="rawinference-cmd ASCII banner"
                className="m-0 inline-block min-w-0 select-all whitespace-pre font-mono text-[5px] font-bold leading-[1.08] tracking-normal text-emerald-600 sm:text-[8.5px] md:text-[10.5px] lg:text-xs dark:text-[#10B981]"
              >
                {ASCII_BANNER}
              </pre>
              <p className="sr-only">{profile.brand} — {profile.name}</p>
            </div>
            <LoopingIdentityLine prefersReducedMotion={prefersReducedMotion} />
          </div>

          {/* neofetch 2-column Identity Card */}
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[220px_1fr] md:gap-7 lg:grid-cols-[232px_1fr]">
            {/* Left: Framed Avatar with Orbiting Emerald Radar Telemetry Ring */}
            <div className="relative mx-auto my-2 w-full max-w-[216px] p-3.5 md:mx-0 md:my-1 md:max-w-none">
              {/* Orbiting SVG radar/telemetry ring */}
              <svg
                aria-hidden="true"
                viewBox="0 0 220 220"
                className="avatar-orbit-overlay no-print pointer-events-none absolute inset-0 h-full w-full"
              >
                <g className="orbit-ring">
                  <circle
                    cx="110"
                    cy="110"
                    r="105"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="6 8 2 8"
                    className="text-emerald-500/45 dark:text-[#10B981]/50"
                  />
                  <circle
                    cx="110"
                    cy="5"
                    r="3.2"
                    className="fill-emerald-500 dark:fill-[#10B981]"
                  >
                    <animate
                      attributeName="opacity"
                      values="1;0.35;1"
                      dur="1.8s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </g>
                <g className="orbit-ring-reverse">
                  <circle
                    cx="110"
                    cy="110"
                    r="98"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.75"
                    strokeDasharray="24 44"
                    className="text-cyan-600/35 dark:text-cyan-400/35"
                  />
                </g>
              </svg>

              {/* Corner telemetry badges */}
              <span
                aria-hidden="true"
                className="no-print pointer-events-none absolute top-0 left-0 z-20 rounded border border-emerald-500/35 bg-[#F8FAFC]/95 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-emerald-700 shadow-xs dark:border-emerald-500/40 dark:bg-[#05070A]/95 dark:text-emerald-400"
              >
                SYS:ON
              </span>
              <span
                aria-hidden="true"
                className="no-print pointer-events-none absolute top-0 right-0 z-20 rounded border border-emerald-500/35 bg-[#F8FAFC]/95 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-emerald-700 shadow-xs dark:border-emerald-500/40 dark:bg-[#05070A]/95 dark:text-emerald-400"
              >
                AI:RDY
              </span>

              <div className="relative z-10 overflow-hidden rounded-md border border-slate-300/90 bg-white/95 p-1.5 dark:border-emerald-500/25 dark:bg-[#0B0F15]/95">
                <div className="aspect-square w-full overflow-hidden rounded-sm bg-slate-200 dark:bg-slate-900">
                  <img
                    src={heroAvatar}
                    alt={`${profile.name} (${profile.handle})`}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between px-0.5 text-[10px] text-slate-500 dark:text-emerald-400/70">
                  <span>avatar.jpg</span>
                  <span>[1:1]</span>
                </div>
              </div>
            </div>

            {/* Right: neofetch key-value specs */}
            <div className="min-w-0 space-y-3 text-xs sm:text-[13px]">
              <div>
                <div className="font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  <span className="text-emerald-600 dark:text-[#10B981]">
                    {profile.handle}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500">@</span>
                  <span className="text-cyan-700 dark:text-cyan-400">
                    portfolio
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-1 select-none text-slate-300 dark:text-emerald-500/25"
                >
                  ────────────────────────────
                </div>
              </div>

              <motion.dl
                variants={specListVariants}
                initial="hidden"
                animate="visible"
                className="space-y-1.5"
              >
                {neofetchSpecs.map((spec) => (
                  <motion.div
                    key={spec.key}
                    variants={specItemVariants}
                    className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
                  >
                    <dt className="w-[80px] shrink-0 font-semibold text-emerald-700 sm:w-[88px] dark:text-[#10B981]">
                      {spec.key}
                      <span className="text-slate-400 dark:text-slate-600">:</span>
                    </dt>
                    <dd className="min-w-0 flex-1 break-words text-slate-700 dark:text-slate-200">
                      {spec.scramble ? (
                        <ScrambleText
                          text={spec.value}
                          duration={spec.duration}
                          className="font-medium text-emerald-700 dark:text-emerald-300"
                        />
                      ) : (
                        spec.value
                      )}
                    </dd>
                  </motion.div>
                ))}

                <motion.div
                  variants={specItemVariants}
                  className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
                >
                  <dt className="w-[80px] shrink-0 font-semibold text-emerald-700 sm:w-[88px] dark:text-[#10B981]">
                    status
                    <span className="text-slate-400 dark:text-slate-600">:</span>
                  </dt>
                  <dd
                    className="inline-flex min-w-0 items-center gap-2 break-words font-medium text-emerald-700 dark:text-emerald-300"
                    title={profile.availability}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                    />
                    Open to work
                  </dd>
                </motion.div>
              </motion.dl>

              {/* Terminal color palette swatches */}
              <div
                aria-label="Terminal color palette"
                className="flex flex-wrap items-center gap-0 pt-2"
              >
                {PALETTE_SWATCHES.map((swatchClass, idx) => (
                  <span
                    key={idx}
                    className={`h-3.5 w-6 sm:w-7 ${swatchClass} ${
                      idx === 0 ? 'rounded-l-[2px]' : ''
                    } ${idx === PALETTE_SWATCHES.length - 1 ? 'rounded-r-[2px]' : ''}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* $ cat ./summary.md */}
          <div className="space-y-2 border-t border-dashed border-slate-200 pt-5 dark:border-emerald-500/15">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span className="text-emerald-600 dark:text-[#10B981]">$ </span>
              <TypewriterText
                text="cat ./summary.md"
                speed={10}
                className="text-slate-800 dark:text-slate-200"
              />
            </div>
            <p className="max-w-3xl border-l-2 border-emerald-500/50 pl-4 font-sans text-sm leading-relaxed text-slate-700 sm:text-[15px] dark:text-slate-300">
              {profile.summary}
            </p>
          </div>

          {/* Quick clickable command chips */}
          <div className="no-print space-y-2.5 border-t border-dashed border-slate-200 pt-5 dark:border-emerald-500/15">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              # quick commands — click to execute
            </div>
            <motion.div
              variants={chipListVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-wrap gap-2"
            >
              {QUICK_COMMANDS.map((cmd) => {
                const isHire = cmd === 'sudo hire-me'
                return (
                  <motion.button
                    key={cmd}
                    variants={chipItemVariants}
                    type="button"
                    onClick={() => onRunCommand?.(cmd)}
                    className={`cursor-pointer rounded border px-2.5 py-1.5 font-mono text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      isHire
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 hover:bg-emerald-500 hover:text-slate-950 dark:text-emerald-300 dark:hover:bg-[#10B981] dark:hover:text-[#05070A]'
                        : 'border-slate-300/90 bg-white text-slate-700 hover:border-emerald-500/60 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700/80 dark:bg-[#0B0F15] dark:text-slate-300 dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300'
                    }`}
                  >
                    <span className="mr-1 opacity-60">$</span>
                    {cmd}
                  </motion.button>
                )
              })}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default TerminalHero
