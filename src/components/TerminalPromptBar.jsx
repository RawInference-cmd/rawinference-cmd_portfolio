import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Terminal, Trash2, X } from 'lucide-react'
import { usePortfolio } from '../lib/PortfolioContext'
import { AsciiProgressBar, CliSpinner, usePrefersReducedMotion } from './CliMotion'
import { trackEvent } from '../utils/analytics'

const QUICK_CHIPS = [
  'help',
  'whoami',
  'projects',
  'skills',
  'certs',
  'notes',
  'contact',
  'print',
  'theme',
]

const BASE_AUTOCOMPLETE_COMMANDS = [
  'help',
  'whoami',
  'summary',
  'experience',
  'git log',
  'skills',
  'projects',
  'ls',
  'certs',
  'certificates',
  'notes',
  'contact',
  'social',
  'email',
  'date',
  'history',
  'cat summary.md',
  'cat skills.json',
  'cat experience.log',
  'cat contact.md',
  'theme',
  'fx',
  'print',
  'clear',
  'sudo hire-me',
]

const CAT_FILES = [
  'summary.md',
  'skills.json',
  'experience.log',
  'contact.md',
]

function makeTimestamp() {
  return new Date().toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function buildFileContent(filename, { profile, skillCategories, experience, notes }) {
  const normalized = filename.replace(/^\.\//, '').toLowerCase()

  if (normalized === 'summary.md') {
    return {
      ok: true,
      lines: [
        profile.name ? `# ${profile.name}${profile.handle ? ` (@${profile.handle})` : ''}` : '# Profile',
        [profile.role, profile.location].filter(Boolean).join(' · '),
        '',
        profile.summary || '(no summary configured yet)',
        '',
        profile.availability ? `Status: ${profile.availability}` : '',
      ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== '')),
    }
  }

  if (normalized === 'skills.json') {
    const jsonPreview = {}
    for (const cat of skillCategories) {
      jsonPreview[cat.id] = (cat.skills || []).map((s) => s.name)
    }
    return {
      ok: true,
      lines: JSON.stringify(jsonPreview, null, 2).split('\n'),
    }
  }

  if (normalized === 'experience.log') {
    if (experience.length === 0) {
      return { ok: true, lines: ['(no experience entries yet)'] }
    }
    const lines = experience.flatMap((entry) => [
      `* [${entry.period}] ${entry.role} — ${entry.organization}`,
      `  ${entry.summary}`,
      '',
    ])
    return {
      ok: true,
      lines: lines.slice(0, -1),
    }
  }

  if (normalized === 'contact.md') {
    return {
      ok: true,
      lines: [
        '# Contact Channels',
        `Email:    ${profile.email || '(not set)'}`,
        `GitHub:   ${profile.github || '(not set)'}`,
        `Location: ${profile.location || '(not set)'}`,
        `Status:   ${profile.availability || '(not set)'}`,
      ],
    }
  }

  if (normalized.startsWith('notes/')) {
    const slug = normalized.replace(/^notes\//, '').replace(/\.md$/, '')
    const match = notes.find((n) => n.slug.toLowerCase() === slug)
    if (match) {
      return {
        ok: true,
        lines: [
          `# ${match.title} (${match.date})`,
          ...(match.content || []),
        ],
      }
    }
  }

  return {
    ok: false,
    lines: [
      `cat: ${filename}: No such file in ./`,
      `Available files: ${CAT_FILES.join(', ')}, notes/<slug>.md`,
    ],
  }
}

export function TerminalPromptBar({
  isDark,
  toggleTheme,
  fxEnabled,
  toggleFx,
  onScrollSection,
  externalCommand,
  onExternalCommandConsumed,
  activeSection = 'summary',
  clock = '',
}) {
  const {
    profile,
    experience,
    skillCategories,
    projects,
    certificates,
    notes,
    socialLinks,
  } = usePortfolio()

  const autocompleteCommands = useMemo(
    () => [
      ...BASE_AUTOCOMPLETE_COMMANDS,
      ...notes.map((n) => `cat notes/${n.slug}.md`),
    ],
    [notes]
  )

  const [inputValue, setInputValue] = useState('')
  const [entries, setEntries] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [draftBeforeHistory, setDraftBeforeHistory] = useState('')
  const [completionHint, setCompletionHint] = useState('')
  const [pendingExec, setPendingExec] = useState(null)

  const prefersReducedMotion = usePrefersReducedMotion()

  const inputRef = useRef(null)
  const logEndRef = useRef(null)
  const idCounterRef = useRef(0)
  const pendingTimersRef = useRef(new Set())
  const pendingExecIdRef = useRef(0)

  const clearPendingTimers = useCallback(() => {
    for (const timerId of pendingTimersRef.current) {
      window.clearTimeout(timerId)
    }
    pendingTimersRef.current.clear()
  }, [])

  useEffect(() => clearPendingTimers, [clearPendingTimers])

  const appendEntry = useCallback((command, lines, tone = 'default', kind = 'text') => {
    idCounterRef.current += 1
    const entry = {
      id: idCounterRef.current,
      command,
      lines,
      tone,
      kind,
      time: makeTimestamp(),
    }
    setEntries((prev) => [...prev.slice(-24), entry])
    setDrawerOpen(true)
  }, [])

  const scrollTo = useCallback(
    (sectionId) => {
      if (typeof onScrollSection === 'function') {
        onScrollSection(sectionId)
        return
      }
      const el = document.getElementById(sectionId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },
    [onScrollSection]
  )

  const resolveCommand = useCallback(
    (trimmed, lower) => {
      if (lower === 'help' || lower === '?') {
        appendEntry(trimmed, [
          'Available commands:',
          '  help              List available shell commands',
          '  whoami / summary  Print concise bio & jump to #summary',
          '  experience        Jump to #experience (alias: git log)',
          '  skills            Jump to #skills',
          '  projects / ls     List shipped projects & jump to #projects',
          '  certs             List verified credentials & jump to #certificates',
          '  notes             List engineering notes & jump to #notes',
          '  contact           Print email & jump to #contact',
          '  social            List social & profile links',
          '  email             Show & copy direct email address',
          '  date              Print current local date & time',
          '  history           Print recent commands from this session',
          '  cat <file>        Read summary.md, skills.json, experience.log, contact.md, notes/<slug>.md',
          '  theme             Toggle Material Lighter / Material Ocean Dark',
          '  fx                Toggle CRT scanlines overlay on/off',
          '  print             Open clean A4 print CV dialog',
          '  clear             Clear command output drawer',
          '  sudo hire-me      Elevate privileges & open #contact',
        ])
        return
      }

      if (lower === 'whoami' || lower === 'summary') {
        const heading = profile.name
          ? `${profile.name}${profile.handle ? ` (@${profile.handle})` : ''}${profile.role ? ` — ${profile.role}` : ''}`
          : 'No profile configured yet.'
        appendEntry(
          trimmed,
          [
            heading,
            profile.summary || 'Open /admin to add your profile details.',
            '→ scrolling to #summary',
          ],
          'accent'
        )
        scrollTo('summary')
        return
      }

      if (lower === 'experience' || lower === 'git log' || lower.startsWith('git log ')) {
        appendEntry(trimmed, [
          ...(experience.length > 0
            ? experience.map((e) => `* ${e.period}  ${e.role} @ ${e.organization}`)
            : ['(no experience entries yet)']),
          '→ scrolling to #experience',
        ])
        scrollTo('experience')
        return
      }

      if (lower === 'skills') {
        appendEntry(trimmed, [
          ...(skillCategories.length > 0
            ? skillCategories.map(
                (cat) => `${cat.title.padEnd(14, ' ')} ${(cat.skills || []).map((s) => s.name).join(', ')}`
              )
            : ['(no skills added yet)']),
          '→ scrolling to #skills',
        ])
        scrollTo('skills')
        return
      }

      if (lower === 'projects' || lower === 'ls' || lower.startsWith('ls ')) {
        appendEntry(trimmed, [
          ...(projects.length > 0
            ? projects.map((p) => `drwxr-xr-x  ${p.title} [${p.category}]`)
            : ['(no projects added yet)']),
          '→ scrolling to #projects',
        ])
        scrollTo('projects')
        return
      }

      if (lower === 'certs' || lower === 'certificates') {
        appendEntry(trimmed, [
          ...(certificates.length > 0
            ? certificates.map((c) => `[GOODSIG] ${c.title} — ${c.issuer}`)
            : ['(no certificates added yet)']),
          '→ scrolling to #certificates',
        ])
        scrollTo('certificates')
        return
      }

      if (lower === 'notes') {
        appendEntry(trimmed, [
          ...(notes.length > 0
            ? notes.map((n) => `-rw-r--r--  ./notes/${n.slug}.md  (${n.date})`)
            : ['(no notes added yet)']),
          '→ scrolling to #notes',
        ])
        scrollTo('notes')
        return
      }

      if (lower === 'contact') {
        appendEntry(
          trimmed,
          [
            `email:    ${profile.email || '(not set)'}`,
            `github:   ${profile.github || '(not set)'}`,
            `location: ${profile.location || '(not set)'}`,
            '→ scrolling to #contact',
          ],
          'accent'
        )
        scrollTo('contact')
        return
      }

      if (lower === 'social') {
        appendEntry(
          trimmed,
          socialLinks.length > 0
            ? socialLinks.map((s) => `${s.label.padEnd(11, ' ')} ${s.url}`)
            : ['(no social links added yet)'],
          'accent'
        )
        return
      }

      if (lower === 'email') {
        if (!profile.email) {
          appendEntry(trimmed, ['Email is not configured yet.'], 'warn')
          return
        }
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(profile.email).catch(() => {})
        }
        appendEntry(trimmed, [`Email: ${profile.email}`, '[ OK ] Copied to clipboard (if permitted)'], 'accent')
        return
      }

      if (lower === 'date') {
        appendEntry(trimmed, [new Date().toString()])
        return
      }

      if (lower === 'history') {
        appendEntry(
          trimmed,
          history.length > 0
            ? history.map((cmd, idx) => `${String(idx + 1).padStart(2, ' ')}  ${cmd}`)
            : ['(no command history yet)']
        )
        return
      }

      if (lower === 'cat') {
        appendEntry(
          trimmed,
          [
            'usage: cat <file>',
            `files: ${CAT_FILES.join('  ')}  ${notes.map((n) => `notes/${n.slug}.md`).join('  ')}`,
          ],
          'warn'
        )
        return
      }

      if (lower.startsWith('cat ')) {
        const targetFile = trimmed.slice(4).trim()
        const result = buildFileContent(targetFile, {
          profile,
          skillCategories,
          experience,
          notes,
        })
        appendEntry(trimmed, result.lines, result.ok ? 'default' : 'error')
        return
      }

      if (lower === 'theme') {
        const nextThemeLabel = isDark
          ? 'Material Lighter (#FAFAFA)'
          : 'Material Ocean Dark (#0F111A)'
        toggleTheme?.()
        appendEntry(trimmed, [`Theme switched → ${nextThemeLabel}`], 'accent')
        return
      }

      if (lower === 'fx') {
        const nextFxLabel = fxEnabled ? 'off' : 'on'
        toggleFx?.()
        appendEntry(trimmed, [`CRT scanlines FX → ${nextFxLabel}`], 'accent')
        return
      }

      if (lower === 'print') {
        appendEntry(trimmed, ['Preparing clean A4 CV print preview...'], 'accent')
        const printTimer = window.setTimeout(() => {
          pendingTimersRef.current.delete(printTimer)
          window.print()
        }, 120)
        pendingTimersRef.current.add(printTimer)
        return
      }

      if (lower === 'sudo hire-me') {
        trackEvent('sudo_hire_me')
        appendEntry(
          trimmed,
          [
            '[sudo] password for recruiter: ********',
            '[ OK ] ACCESS GRANTED — excellent engineering judgment detected.',
            `[ OK ] Initiating direct line to ${profile.name || 'the owner'}${profile.email ? ` (${profile.email})` : ''}`,
            '→ scrolling to #contact',
          ],
          'accent',
          'sudo-hire-me'
        )
        scrollTo('contact')
        return
      }

      appendEntry(
        trimmed,
        [
          `zsh: command not found: ${trimmed}`,
          "Type 'help' to see available commands.",
        ],
        'error'
      )
    },
    [
      appendEntry,
      certificates,
      experience,
      fxEnabled,
      history,
      isDark,
      notes,
      profile,
      projects,
      scrollTo,
      skillCategories,
      socialLinks,
      toggleFx,
      toggleTheme,
    ]
  )

  const executeCommand = useCallback(
    (rawCommand) => {
      const trimmed = rawCommand.trim()
      if (!trimmed) return

      setHistory((prev) => {
        if (prev[prev.length - 1] === trimmed) return prev
        return [...prev.slice(-49), trimmed]
      })
      setHistoryIndex(-1)
      setDraftBeforeHistory('')
      setCompletionHint('')

      const lower = trimmed.toLowerCase().replace(/\s+/g, ' ')

      if (lower === 'clear') {
        clearPendingTimers()
        setPendingExec(null)
        setEntries([])
        setDrawerOpen(false)
        return
      }

      if (prefersReducedMotion) {
        setPendingExec(null)
        resolveCommand(trimmed, lower)
        return
      }

      pendingExecIdRef.current += 1
      const execId = pendingExecIdRef.current
      setPendingExec({ id: execId, command: trimmed, time: makeTimestamp() })
      setDrawerOpen(true)

      const timerId = window.setTimeout(() => {
        pendingTimersRef.current.delete(timerId)
        setPendingExec((current) => (current?.id === execId ? null : current))
        resolveCommand(trimmed, lower)
      }, 180)
      pendingTimersRef.current.add(timerId)
    },
    [clearPendingTimers, prefersReducedMotion, resolveCommand]
  )

  // Handle external command dispatched from TerminalHero quick chips
  useEffect(() => {
    if (!externalCommand) return undefined
    const timer = window.setTimeout(() => {
      setInputValue('')
      executeCommand(externalCommand)
      onExternalCommandConsumed?.()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [externalCommand, executeCommand, onExternalCommandConsumed])

  // Auto-scroll output drawer to latest entry
  useEffect(() => {
    if (drawerOpen && logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [entries, drawerOpen, pendingExec])

  const handleSubmit = (event) => {
    event.preventDefault()
    const cmd = inputValue
    setInputValue('')
    executeCommand(cmd)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Tab') {
      event.preventDefault()
      const current = inputValue
      const lowerCurrent = current.toLowerCase()
      if (!lowerCurrent.trim()) {
        setCompletionHint(`commands: ${QUICK_CHIPS.join(', ')}`)
        return
      }

      const matches = autocompleteCommands.filter((cmd) =>
        cmd.toLowerCase().startsWith(lowerCurrent)
      )

      if (matches.length === 1) {
        setInputValue(matches[0])
        setCompletionHint('')
      } else if (matches.length > 1) {
        // Complete longest common prefix
        let prefix = matches[0]
        for (const candidate of matches.slice(1)) {
          while (!candidate.toLowerCase().startsWith(prefix.toLowerCase()) && prefix.length > 0) {
            prefix = prefix.slice(0, -1)
          }
        }
        if (prefix.length > current.length) {
          setInputValue(prefix)
        }
        setCompletionHint(matches.join('  '))
      } else {
        setCompletionHint('')
      }
      return
    }

    if (event.key === 'ArrowUp') {
      if (history.length === 0) return
      event.preventDefault()
      if (historyIndex === -1) {
        setDraftBeforeHistory(inputValue)
        const nextIdx = history.length - 1
        setHistoryIndex(nextIdx)
        setInputValue(history[nextIdx])
      } else if (historyIndex > 0) {
        const nextIdx = historyIndex - 1
        setHistoryIndex(nextIdx)
        setInputValue(history[nextIdx])
      }
      return
    }

    if (event.key === 'ArrowDown') {
      if (historyIndex === -1) return
      event.preventDefault()
      if (historyIndex < history.length - 1) {
        const nextIdx = historyIndex + 1
        setHistoryIndex(nextIdx)
        setInputValue(history[nextIdx])
      } else {
        setHistoryIndex(-1)
        setInputValue(draftBeforeHistory)
      }
      return
    }

    if (event.key === 'Escape' && drawerOpen) {
      setDrawerOpen(false)
      return
    }

    if (completionHint && event.key.length === 1) {
      setCompletionHint('')
    }
  }

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 font-mono">
      <div className="mx-auto max-w-5xl px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-3">
        {/* Collapsible Command Output Log Drawer */}
        {drawerOpen && (entries.length > 0 || pendingExec) && (
          <div className="mb-1.5 overflow-hidden rounded-lg border border-slate-300/90 bg-white/95 shadow-xl backdrop-blur-md dark:border-emerald-500/25 dark:bg-[#0B0F16]/95">
            <div className="flex items-center justify-between border-b border-slate-200 px-3 py-1.5 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  shell output
                </span>
                <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-400">
                  {entries.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearPendingTimers()
                    setPendingExec(null)
                    setEntries([])
                    setDrawerOpen(false)
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
                  title="Clear output"
                >
                  <Trash2 className="h-3 w-3" />
                  clear
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
                  aria-label="Close output drawer"
                >
                  <X className="h-3 w-3" />
                  [x] close
                </button>
              </div>
            </div>

            <div className="max-h-[40dvh] space-y-2.5 overflow-y-auto px-3 py-2.5 text-[11px] leading-relaxed sm:text-xs">
              {entries.map((entry) => (
                <div key={entry.id} className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 break-all">
                      <span className="text-emerald-700 dark:text-emerald-400">
                        rawinference-cmd@cv
                      </span>
                      <span className="text-slate-400">:</span>
                      <span className="text-sky-700 dark:text-sky-400">~</span>
                      <span className="text-slate-400">$ </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {entry.command}
                      </span>
                    </div>
                    <span className="shrink-0 text-[10px] text-slate-400 dark:text-slate-500">
                      {entry.time}
                    </span>
                  </div>

                  {entry.kind === 'sudo-hire-me' ? (
                    <div className="space-y-1.5 overflow-x-auto border-l border-emerald-500/70 pl-3 text-[11px] leading-relaxed text-emerald-800 sm:text-xs dark:text-emerald-300">
                      <div className="text-slate-600 dark:text-slate-400">
                        [sudo] password for recruiter: ********
                      </div>
                      <div className="overflow-x-auto">
                        <AsciiProgressBar
                          value={100}
                          width={12}
                          duration={650}
                          label="AUTH"
                          className="text-emerald-700 dark:text-emerald-300"
                        />
                      </div>
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                        [ OK ] ACCESS GRANTED — excellent engineering judgment detected.
                      </div>
                      <div className="break-words">
                        [ OK ] Initiating direct line to {profile.name} ({profile.email})
                      </div>
                      <div>→ scrolling to #contact</div>
                    </div>
                  ) : (
                    <pre
                      className={`overflow-x-auto whitespace-pre-wrap break-words pl-3 text-[11px] leading-relaxed sm:text-xs border-l ${
                        entry.tone === 'error'
                          ? 'border-rose-500/60 text-rose-700 dark:text-rose-400'
                          : entry.tone === 'accent'
                            ? 'border-emerald-500/70 text-emerald-800 dark:text-emerald-300'
                            : entry.tone === 'warn'
                              ? 'border-amber-500/60 text-amber-800 dark:text-amber-300'
                              : 'border-slate-300 text-slate-700 dark:border-white/15 dark:text-slate-300'
                      }`}
                    >
                      {entry.lines.join('\n')}
                    </pre>
                  )}
                </div>
              ))}

              {pendingExec && (
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 break-all">
                      <span className="text-emerald-700 dark:text-emerald-400">
                        rawinference-cmd@cv
                      </span>
                      <span className="text-slate-400">:</span>
                      <span className="text-sky-700 dark:text-sky-400">~</span>
                      <span className="text-slate-400">$ </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {pendingExec.command}
                      </span>
                    </div>
                    <span className="shrink-0 text-[10px] text-slate-400 dark:text-slate-500">
                      {pendingExec.time}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 border-l border-emerald-500/50 pl-3 text-[11px] text-emerald-700 sm:text-xs dark:text-emerald-400">
                    <CliSpinner active />
                    <span className="min-w-0 break-all">
                      executing &quot;{pendingExec.command}&quot;...
                    </span>
                  </div>
                </div>
              )}
              <div ref={logEndRef} />
            </div>
          </div>
        )}

        {/* Main Interactive Shell Bar */}
        <div className="overflow-hidden rounded-lg border border-slate-300/90 bg-white/95 shadow-2xl backdrop-blur-md transition-colors dark:border-white/15 dark:bg-[#0B0F16]/95">
          {/* Quick Command Chips Row */}
          <div className="flex items-center gap-1.5 border-b border-slate-200/80 px-2.5 py-1.5 dark:border-white/10">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
              <span className="shrink-0 text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
                run:
              </span>
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => executeCommand(chip)}
                  className="shrink-0 cursor-pointer rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 transition-colors hover:border-emerald-500/60 hover:bg-emerald-500/10 hover:text-emerald-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-emerald-400/50 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300"
                >
                  {chip}
                </button>
              ))}
            </div>

            {(entries.length > 0 || pendingExec) && (
              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                aria-label={drawerOpen ? 'Collapse output drawer' : 'Expand output drawer'}
              >
                {drawerOpen ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronUp className="h-3 w-3" />
                )}
                <span className="hidden sm:inline">log</span> ({entries.length})
              </button>
            )}
          </div>

          {/* Autocomplete Hint Line */}
          {completionHint && (
            <div className="overflow-x-auto whitespace-nowrap border-b border-slate-200/70 bg-slate-50/90 px-3 py-1 text-[11px] text-sky-700 dark:border-white/10 dark:bg-white/[0.02] dark:text-sky-400">
              {completionHint}
            </div>
          )}

          {/* Live Prompt Input */}
          <form
            onSubmit={handleSubmit}
            onClick={() => inputRef.current?.focus()}
            className="flex cursor-text items-center gap-1.5 px-3 py-2 text-xs sm:text-sm"
          >
            <label
              htmlFor="cli-prompt-input"
              className="shrink-0 select-none whitespace-nowrap"
            >
              <span className="hidden sm:inline">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  rawinference-cmd@cv
                </span>
                <span className="text-slate-400">:</span>
                <span className="text-sky-700 dark:text-sky-400">~</span>
                <span className="text-slate-500 dark:text-slate-400">$</span>
              </span>
              <span className="sm:hidden">
                <span className="text-sky-700 dark:text-sky-400">~</span>
                <span className="text-slate-400">:</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">$</span>
              </span>
            </label>

            <input
              id="cli-prompt-input"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="type 'help' or press Tab..."
              className="min-w-0 flex-1 bg-transparent font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm dark:text-slate-100 dark:placeholder:text-slate-500"
            />

            <button
              type="submit"
              className="shrink-0 cursor-pointer rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
            >
              ↵
            </button>
          </form>

          {/* Subtle Bottom Status Line */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-100/80 px-2.5 py-1 text-[10px] text-slate-500 sm:gap-3 sm:px-3 dark:border-white/10 dark:bg-[#070A0F] dark:text-slate-400">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                #{activeSection}
              </span>
              <span className="hidden truncate sm:inline text-slate-400 dark:text-slate-500">
                Tab: autocomplete · ↑/↓: history · esc: close log
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span className="hidden sm:inline">
                fx:{' '}
                <span className={fxEnabled ? 'text-emerald-600 dark:text-emerald-400' : ''}>
                  {fxEnabled ? 'on' : 'off'}
                </span>
              </span>
              <span className="hidden sm:inline">{isDark ? 'dark' : 'light'}</span>
              {clock && (
                <span className="tabular-nums text-slate-600 dark:text-slate-300">
                  {clock}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TerminalPromptBar
