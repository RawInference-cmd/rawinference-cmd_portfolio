import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  Check,
  Compass,
  Copy,
  CornerDownLeft,
  ExternalLink,
  FolderKanban,
  Moon,
  Printer,
  Search,
  Sun,
  Terminal,
  X,
} from 'lucide-react'
import {
  certificates,
  navLinks,
  profile,
  projects,
} from '../data/portfolioData'

function scrollToSection(id) {
  const target = document.getElementById(id)
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.history.replaceState(null, '', `#${id}`)
  }
}

export function CommandPalette({ open, onClose, isDark, toggleTheme }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const inputRef = useRef(null)
  const itemRefs = useRef([])
  const copyTimerRef = useRef(null)

  const handleClose = useCallback(() => {
    setQuery('')
    setActiveIndex(0)
    onClose()
  }, [onClose])

  const handleCopyEmail = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email)
      } else {
        const el = document.createElement('textarea')
        el.value = profile.email
        el.setAttribute('readonly', '')
        el.style.position = 'absolute'
        el.style.left = '-9999px'
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
      }
      setCopiedEmail(true)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => {
        setCopiedEmail(false)
      }, 2000)
    } catch {
      setCopiedEmail(false)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const allItems = useMemo(() => {
    const navItems = navLinks.map((link) => ({
      id: `nav-${link.id}`,
      group: 'Navigation',
      title: link.label,
      subtitle: `Jump to #${link.id}`,
      keywords: `${link.label} ${link.id} ${link.num} section navigate`,
      badge: link.num,
      icon: Compass,
      run: () => {
        handleClose()
        scrollToSection(link.id)
      },
    }))

    const projectItems = projects.map((project) => ({
      id: `project-${project.id}`,
      group: 'Projects',
      title: project.title,
      subtitle: project.category,
      keywords: `${project.title} ${project.category} ${project.shortDescription} ${(project.techStack || []).join(' ')}`,
      badge: 'Project',
      icon: FolderKanban,
      run: () => {
        handleClose()
        scrollToSection('projects')
      },
    }))

    const certificateItems = certificates.map((cert) => ({
      id: `cert-${cert.id}`,
      group: 'Certificates',
      title: cert.title,
      subtitle: cert.issuer,
      keywords: `${cert.title} ${cert.issuer} ${cert.category} ${cert.badgeText}`,
      badge: cert.badgeText,
      icon: Award,
      run: () => {
        handleClose()
        scrollToSection('certificates')
      },
    }))

    const actionItems = [
      {
        id: 'action-theme',
        group: 'Actions',
        title: 'Toggle Light / Dark Theme',
        subtitle: isDark ? 'Switch to light mode' : 'Switch to dark mode',
        keywords: 'theme dark light mode toggle appearance color',
        badge: isDark ? 'Light' : 'Dark',
        icon: isDark ? Sun : Moon,
        run: () => {
          toggleTheme()
          handleClose()
        },
      },
      {
        id: 'action-print',
        group: 'Actions',
        title: 'Print / Save PDF CV',
        subtitle: 'Open print dialog for A4 CV export',
        keywords: 'print pdf resume cv export download save',
        badge: 'PDF',
        icon: Printer,
        run: () => {
          handleClose()
          window.setTimeout(() => window.print(), 120)
        },
      },
      {
        id: 'action-email',
        group: 'Actions',
        title: copiedEmail ? 'Email Copied to Clipboard' : 'Copy Email Address',
        subtitle: profile.email,
        keywords: 'copy email contact mail address clipboard',
        badge: copiedEmail ? 'Copied' : 'Copy',
        icon: copiedEmail ? Check : Copy,
        isHighlightedFeedback: copiedEmail,
        run: () => {
          handleCopyEmail()
        },
      },
      {
        id: 'action-github',
        group: 'Actions',
        title: 'Open GitHub',
        subtitle: profile.github.replace('https://', ''),
        keywords: 'github code repos profile external open',
        badge: 'External',
        icon: ExternalLink,
        run: () => {
          window.open(profile.github, '_blank', 'noopener,noreferrer')
          handleClose()
        },
      },
    ]

    return [...navItems, ...projectItems, ...certificateItems, ...actionItems]
  }, [copiedEmail, handleClose, handleCopyEmail, isDark, toggleTheme])

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return allItems
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(trimmed) ||
        item.subtitle.toLowerCase().includes(trimmed) ||
        item.group.toLowerCase().includes(trimmed) ||
        item.keywords.toLowerCase().includes(trimmed)
    )
  }, [allItems, query])

  const groupedItems = useMemo(() => {
    const order = ['Navigation', 'Projects', 'Certificates', 'Actions']
    const map = new Map()
    order.forEach((group) => map.set(group, []))
    filteredItems.forEach((item, flatIndex) => {
      if (!map.has(item.group)) map.set(item.group, [])
      map.get(item.group).push({ ...item, flatIndex })
    })
    return Array.from(map.entries()).filter(([, items]) => items.length > 0)
  }, [filteredItems])

  useEffect(() => {
    if (open) {
      const previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      const focusTimer = window.setTimeout(() => {
        inputRef.current?.focus()
      }, 20)
      return () => {
        window.clearTimeout(focusTimer)
        document.body.style.overflow = previousOverflow
      }
    }
    return undefined
  }, [open])

  useEffect(() => {
    if (!open) return
    const activeEl = itemRefs.current[activeIndex]
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' })
    }
  }, [activeIndex, open])

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      handleClose()
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (filteredItems.length === 0) return
      setActiveIndex((prev) => (prev + 1) % filteredItems.length)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (filteredItems.length === 0) return
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length)
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const selected = filteredItems[activeIndex]
      if (selected) selected.run()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="command-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={handleClose}
          className="no-print fixed inset-0 z-50 flex items-start justify-center bg-neutral-950/45 px-3 pt-[10vh] backdrop-blur-sm sm:px-6 sm:pt-[12vh] dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-label="rawinference-cmd command palette"
          onKeyDown={handleKeyDown}
        >
          <motion.div
            key="command-palette-dialog"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-200 bg-white/95 shadow-[0_24px_80px_rgba(0,0,0,0.22)] backdrop-blur-2xl dark:border-white/12 dark:bg-[#080A0F]/95 dark:shadow-[0_28px_90px_rgba(0,0,0,0.85)]"
          >
            {/* Prompt header */}
            <div className="flex items-center justify-between border-b border-neutral-200/80 bg-neutral-50/80 px-4 py-2.5 dark:border-white/8 dark:bg-white/[0.02]">
              <div className="flex items-center gap-2 font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
                <Terminal className="h-3.5 w-3.5 text-[#059669] dark:text-[#10B981]" />
                <span>
                  <span className="text-[#059669] dark:text-[#10B981]">&gt;</span>{' '}
                  rawinference-cmd
                </span>
                <span className="hidden text-neutral-400 sm:inline dark:text-neutral-600">
                  // quick actions
                </span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close command palette"
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-500 transition-colors hover:border-neutral-300 hover:text-neutral-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-400 dark:hover:border-white/20 dark:hover:text-white"
              >
                <span>ESC</span>
                <X className="h-3 w-3" />
              </button>
            </div>

            {/* Search input */}
            <div className="flex items-center gap-3 border-b border-neutral-200/80 px-4 py-3 dark:border-white/8">
              <Search className="h-4 w-4 shrink-0 text-[#059669] dark:text-[#10B981]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                placeholder="Search sections, projects, certificates, or actions..."
                aria-label="Search commands"
                className="w-full bg-transparent text-sm text-neutral-900 placeholder-neutral-400 outline-none dark:text-neutral-100 dark:placeholder-neutral-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setActiveIndex(0)
                    inputRef.current?.focus()
                  }}
                  aria-label="Clear search"
                  className="cursor-pointer rounded p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Results list */}
            <div className="max-h-[58vh] overflow-y-auto overscroll-contain p-2">
              {groupedItems.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                    No commands matching &ldquo;{query}&rdquo;
                  </p>
                </div>
              ) : (
                groupedItems.map(([groupName, items]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                      {groupName}
                    </div>
                    <div className="space-y-0.5">
                      {items.map((item) => {
                        const Icon = item.icon
                        const isSelected = item.flatIndex === activeIndex
                        return (
                          <button
                            key={item.id}
                            ref={(el) => {
                              itemRefs.current[item.flatIndex] = el
                            }}
                            type="button"
                            onMouseEnter={() => setActiveIndex(item.flatIndex)}
                            onClick={item.run}
                            className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                              isSelected
                                ? 'bg-[#059669]/10 text-neutral-950 dark:bg-[#10B981]/14 dark:text-white'
                                : 'text-neutral-700 hover:bg-neutral-100/80 dark:text-neutral-300 dark:hover:bg-white/[0.04]'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                                  item.isHighlightedFeedback
                                    ? 'border-[#059669]/40 bg-[#059669]/15 text-[#059669] dark:border-[#10B981]/50 dark:bg-[#10B981]/20 dark:text-[#10B981]'
                                    : isSelected
                                      ? 'border-[#059669]/30 bg-white text-[#059669] dark:border-[#10B981]/35 dark:bg-[#0C0F14] dark:text-[#10B981]'
                                      : 'border-neutral-200/80 bg-neutral-50 text-neutral-500 dark:border-white/8 dark:bg-white/[0.03] dark:text-neutral-400'
                                }`}
                              >
                                <Icon className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-sm font-medium">
                                  {item.title}
                                </div>
                                <div className="truncate font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                                  {item.subtitle}
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <span
                                className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                                  item.isHighlightedFeedback
                                    ? 'bg-[#059669] text-white dark:bg-[#10B981] dark:text-[#080A0F]'
                                    : isSelected
                                      ? 'bg-[#059669]/15 text-[#059669] dark:bg-[#10B981]/20 dark:text-[#10B981]'
                                      : 'bg-neutral-100 text-neutral-500 dark:bg-white/[0.05] dark:text-neutral-400'
                                }`}
                              >
                                {item.badge}
                              </span>
                              {isSelected && (
                                <CornerDownLeft className="h-3.5 w-3.5 text-[#059669] dark:text-[#10B981]" />
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between border-t border-neutral-200/80 bg-neutral-50/70 px-4 py-2 font-mono text-[10px] text-neutral-500 dark:border-white/8 dark:bg-white/[0.02] dark:text-neutral-400">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-neutral-300 bg-white px-1 py-0.5 dark:border-white/12 dark:bg-[#0C0F14]">
                    ↑↓
                  </kbd>
                  navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-neutral-300 bg-white px-1 py-0.5 dark:border-white/12 dark:bg-[#0C0F14]">
                    ↵
                  </kbd>
                  select
                </span>
              </div>
              <span>{filteredItems.length} results</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default CommandPalette
