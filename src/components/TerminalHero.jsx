import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FileDown, Settings, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePortfolio } from '../lib/PortfolioContext'
import { safeUrl } from '../lib/url'
import {
  CliCommandHeader,
  ScrambleText,
  TypewriterText,
  usePrefersReducedMotion,
} from './CliMotion'
import { HeroPulseCanvas } from './HeroPulseCanvas'
import { MaterialFileIcon } from './MaterialFileIcon'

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

export function TerminalHero({ isDark = true }) {
  const { profile, stats, languages, isLoading } = usePortfolio()
  const prefersReducedMotion = usePrefersReducedMotion()
  const avatarSrc = safeUrl(profile.avatarUrl)
  const resumeUrl = safeUrl(profile.resumeUrl)
  const isFreshStart = !isLoading && !profile.name && !profile.role

  const neofetchSpecs = [
    profile.name ? { key: 'user', value: profile.name } : null,
    profile.handle
      ? { key: 'handle', value: `@${profile.handle}`, scramble: true, duration: 500 }
      : null,
    profile.role ? { key: 'role', value: profile.role } : null,
    profile.location ? { key: 'location', value: profile.location } : null,
    ...stats.slice(0, 2).map((item, idx) => ({
      key: idx === 0 ? 'stat' : item.id || `stat_${idx + 1}`,
      value: `${item.value} ${item.label}`.trim(),
      scramble: true,
      duration: 560 + idx * 80,
    })),
    languages.length > 0
      ? { key: 'languages', value: languages.map((lang) => lang.name).join(' · ') }
      : null,
  ].filter(Boolean)

  if (isFreshStart) {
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
          className="tui-block relative overflow-hidden rounded-xl border border-[#CFD8DC] bg-[#FFFFFF] font-mono shadow-sm dark:border-[#82AAFF]/18 dark:bg-[#161925]"
        >
          <HeroPulseCanvas isDark={isDark} />
          <div className="relative z-10 flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <User className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-slate-50">
                No profile configured yet
              </h1>
              <p className="max-w-md font-sans text-sm text-slate-600 dark:text-slate-400">
                This portfolio is ready for a fresh start. Open Admin Studio to add your profile, projects, skills, and credentials.
              </p>
            </div>
            <Link
              to="/admin"
              className="no-print inline-flex items-center gap-2 rounded-md border border-emerald-600 bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#05070A] dark:hover:bg-emerald-400"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Open Admin Studio</span>
            </Link>
          </div>
        </motion.div>
      </section>
    )
  }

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
        className="tui-block relative overflow-hidden rounded-xl border border-[#CFD8DC] bg-[#FFFFFF] font-mono shadow-sm dark:border-[#82AAFF]/18 dark:bg-[#161925] dark:shadow-[0_0_40px_-20px_rgba(130,170,255,0.2)]"
      >
        <HeroPulseCanvas isDark={isDark} />

        {/* Warp-style executed command block header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/90 px-3.5 py-2.5 text-xs backdrop-blur-[2px] sm:px-5 sm:text-[13px] dark:border-emerald-500/15 dark:bg-[#0B0F15]/90">
          <div className="min-w-0 flex-1 flex items-center gap-2">
            <MaterialFileIcon type="markdown" />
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
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={profile.name ? `${profile.name}${profile.handle ? ` (${profile.handle})` : ''}` : 'Profile avatar'}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400 dark:text-emerald-400/50">
                      <User className="h-14 w-14" />
                    </div>
                  )}
                </div>
                <div className="mt-1.5 flex items-center justify-between px-0.5 text-[10px] text-slate-500 dark:text-emerald-400/70">
                  <span>avatar.webp</span>
                  <span>[1:1]</span>
                </div>
              </div>
            </div>

            {/* Right: neofetch key-value specs */}
            <div className="min-w-0 space-y-3 text-xs sm:text-[13px]">
              <div>
                <div className="font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  <span className="text-emerald-600 dark:text-[#10B981]">
                    {profile.handle || 'user'}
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
          <div className="space-y-2 border-t border-dashed border-[#CFD8DC] pt-5 dark:border-[#82AAFF]/15">
            <div className="flex items-center gap-2 text-xs text-[#607D8B] dark:text-[#8F93A2]">
              <MaterialFileIcon type="markdown" />
              <span className="text-[#00897B] dark:text-[#80CBC4]">$ </span>
              <TypewriterText
                text="cat ./summary.md"
                speed={10}
                className="text-slate-800 dark:text-slate-200"
              />
            </div>
            <p className="max-w-3xl border-l-2 border-emerald-500/50 pl-4 font-sans text-sm leading-relaxed text-slate-700 sm:text-[15px] dark:text-slate-300">
              {profile.summary}
            </p>
            {resumeUrl && (
              <div className="no-print pt-2">
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded border border-emerald-500/50 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:border-emerald-400/45 dark:bg-emerald-400/10 dark:text-emerald-300 dark:hover:bg-emerald-400/20"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>download ./resume.pdf</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default TerminalHero
