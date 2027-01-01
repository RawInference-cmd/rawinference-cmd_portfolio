import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePortfolio } from '../lib/PortfolioContext'
import { usePrefersReducedMotion } from './CliMotion'
import { CommandOutput } from './prompt/CommandOutput'
import { PromptInput } from './prompt/PromptInput'
import { resolveTerminalCommand } from './prompt/commandActions'
import {
  BASE_AUTOCOMPLETE_COMMANDS,
  makeTimestamp,
  QUICK_CHIPS,
} from './prompt/commandRegistry'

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
  const { profile, experience, skillCategories, projects, certificates, notes, socialLinks } = usePortfolio()
  const [inputValue, setInputValue] = useState('')
  const [entries, setEntries] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [draftBeforeHistory, setDraftBeforeHistory] = useState('')
  const [completionHint, setCompletionHint] = useState('')
  const [pendingExec, setPendingExec] = useState(null)
  const inputRef = useRef(null)
  const logEndRef = useRef(null)
  const entryId = useRef(0)
  const pendingId = useRef(0)
  const timers = useRef(new Set())
  const prefersReducedMotion = usePrefersReducedMotion()

  const autocompleteCommands = useMemo(
    () => [...BASE_AUTOCOMPLETE_COMMANDS, ...notes.map((note) => `cat notes/${note.slug}.md`)],
    [notes],
  )

  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current.clear()
  }, [])
  useEffect(() => clearTimers, [clearTimers])

  const appendEntry = useCallback((command, lines, tone = 'default', kind = 'text') => {
    entryId.current += 1
    const id = entryId.current
    setEntries((previous) => {
      return [...previous.slice(-24), { id, command, lines, tone, kind, time: makeTimestamp() }]
    })
    setDrawerOpen(true)
  }, [])

  const scrollTo = useCallback((id) => {
    if (onScrollSection) return onScrollSection(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [onScrollSection])

  const resolveCommand = useCallback((command, lower) => {
    const print = (value) => {
      appendEntry(value, ['Preparing clean A4 CV print preview...'], 'accent')
      const timer = window.setTimeout(() => {
        timers.current.delete(timer)
        window.print()
      }, 120)
      timers.current.add(timer)
    }
    resolveTerminalCommand(command, lower, {
      appendEntry,
      scrollTo,
      profile,
      experience,
      skillCategories,
      projects,
      certificates,
      notes,
      socialLinks,
      history,
      isDark,
      fxEnabled,
      toggleTheme,
      toggleFx,
      print,
    })
  }, [appendEntry, certificates, experience, fxEnabled, history, isDark, notes, profile, projects, scrollTo, skillCategories, socialLinks, toggleFx, toggleTheme])

  const executeCommand = useCallback((raw) => {
    const command = raw.trim()
    if (!command) return
    setHistory((previous) => previous.at(-1) === command ? previous : [...previous.slice(-49), command])
    setHistoryIndex(-1)
    setDraftBeforeHistory('')
    setCompletionHint('')
    const lower = command.toLowerCase().replace(/\s+/g, ' ')
    if (lower === 'clear') {
      clearTimers()
      setPendingExec(null)
      setEntries([])
      setDrawerOpen(false)
      return
    }
    if (prefersReducedMotion) return resolveCommand(command, lower)
    pendingId.current += 1
    const id = pendingId.current
    setPendingExec({ id, command, time: makeTimestamp() })
    setDrawerOpen(true)
    const timer = window.setTimeout(() => {
      timers.current.delete(timer)
      setPendingExec((current) => current?.id === id ? null : current)
      resolveCommand(command, lower)
    }, 180)
    timers.current.add(timer)
  }, [clearTimers, prefersReducedMotion, resolveCommand])

  useEffect(() => {
    if (!externalCommand) return undefined
    const timer = window.setTimeout(() => {
      setInputValue('')
      executeCommand(externalCommand)
      onExternalCommandConsumed?.()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [externalCommand, executeCommand, onExternalCommandConsumed])

  useEffect(() => {
    if (drawerOpen) logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [entries, drawerOpen, pendingExec])

  const handleSubmit = (event) => {
    event.preventDefault()
    executeCommand(inputValue)
    setInputValue('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Tab') {
      event.preventDefault()
      const matches = autocompleteCommands.filter((item) => item.toLowerCase().startsWith(inputValue.toLowerCase()))
      if (!inputValue.trim()) setCompletionHint(`commands: ${QUICK_CHIPS.join(', ')}`)
      else if (matches.length === 1) {
        setInputValue(matches[0])
        setCompletionHint('')
      } else if (matches.length > 1) {
        let prefix = matches[0]
        for (const candidate of matches.slice(1)) {
          while (!candidate.toLowerCase().startsWith(prefix.toLowerCase()) && prefix.length) {
            prefix = prefix.slice(0, -1)
          }
        }
        if (prefix.length > inputValue.length) setInputValue(prefix)
        setCompletionHint(matches.join('  '))
      } else setCompletionHint('')
    } else if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault()
      const index = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1)
      if (historyIndex < 0) setDraftBeforeHistory(inputValue)
      setHistoryIndex(index)
      setInputValue(history[index])
    } else if (event.key === 'ArrowDown' && historyIndex >= 0) {
      event.preventDefault()
      const index = historyIndex + 1
      if (index >= history.length) {
        setHistoryIndex(-1)
        setInputValue(draftBeforeHistory)
      } else {
        setHistoryIndex(index)
        setInputValue(history[index])
      }
    } else if (event.key === 'Escape' && drawerOpen) {
      setDrawerOpen(false)
    } else if (completionHint && event.key.length === 1) {
      setCompletionHint('')
    }
  }

  const clearOutput = () => {
    clearTimers()
    setPendingExec(null)
    setEntries([])
    setDrawerOpen(false)
  }

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 font-mono">
      <div className="mx-auto max-w-5xl px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-3">
        {drawerOpen && (
          <CommandOutput
            entries={entries}
            pendingExec={pendingExec}
            profile={profile}
            endRef={logEndRef}
            onClear={clearOutput}
            onClose={() => setDrawerOpen(false)}
          />
        )}
        <PromptInput
          quickChips={QUICK_CHIPS}
          executeCommand={executeCommand}
          entries={entries}
          pendingExec={pendingExec}
          drawerOpen={drawerOpen}
          toggleDrawer={() => setDrawerOpen((open) => !open)}
          completionHint={completionHint}
          inputValue={inputValue}
          setInputValue={setInputValue}
          inputRef={inputRef}
          handleSubmit={handleSubmit}
          handleKeyDown={handleKeyDown}
          activeSection={activeSection}
          fxEnabled={fxEnabled}
          isDark={isDark}
          clock={clock}
        />
      </div>
    </div>
  )
}

export default TerminalPromptBar
