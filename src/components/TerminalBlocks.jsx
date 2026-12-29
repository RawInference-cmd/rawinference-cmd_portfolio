import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  MapPin,
  Send,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react'
import {
  FaEnvelope,
  FaGithub,
  FaLinkedinIn,
  FaXTwitter,
} from 'react-icons/fa6'
import {
  AsciiProgressBar,
  CliCommandHeader,
  TypewriterText,
} from './CliMotion'
import { MaterialFileIcon } from './MaterialFileIcon'
import { usePortfolio } from '../lib/PortfolioContext'
import { safeUrl } from '../lib/url'
import { trackEvent } from '../utils/analytics'

const COMMIT_HASHES = ['f3a9c1b', '8d2e74a', '3b6f10c', 'e41c88d', '7a0b52f']

const FLAG_MAP = {
  All: '--all',
  'AI & Automation': '--ai',
  'Full-Stack SaaS': '--saas',
  'Cloud & APIs': '--cloud',
}

const LEVEL_BARS = {
  Advanced: { filled: 9, bar: '█████████░' },
  Proficient: { filled: 7, bar: '███████░░░' },
  Working: { filled: 5, bar: '█████░░░░░' },
}

const SOCIAL_ICON_MAP = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  twitter: FaXTwitter,
  mail: FaEnvelope,
}

const INITIAL_FORM = {
  from_name: '',
  reply_to: '',
  subject: '',
  body: '',
}

const DEFAULT_SECTION_ORDER = [
  'experience',
  'skills',
  'projects',
  'certificates',
  'notes',
  'contact',
]

const EMAIL_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || ''
const CURRENT_YEAR = new Date().getFullYear()

function ProjectGallery({ project }) {
  const shots = Array.isArray(project.screenshots)
    ? project.screenshots
        .map((shot) => ({ ...shot, safeSrc: safeUrl(shot?.src) }))
        .filter((shot) => shot.safeSrc)
    : []
  const coverSrc = safeUrl(project.coverImage)
  const [index, setIndex] = useState(0)
  const total = shots.length
  const current = total > 0 ? shots[index % total] : null

  useEffect(() => {
    if (total <= 1) return undefined
    const onKey = (event) => {
      if (event.key === 'ArrowLeft') {
        setIndex((prev) => (prev - 1 + total) % total)
      } else if (event.key === 'ArrowRight') {
        setIndex((prev) => (prev + 1) % total)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  if (total === 0) {
    if (coverSrc) {
      return (
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#CFD8DC] bg-slate-100 dark:border-[#82AAFF]/25 dark:bg-[#0F111A]">
          <img
            src={coverSrc}
            alt={`${project.title} cover`}
            className="h-full w-full object-cover"
          />
        </div>
      )
    }

    const preset = project.thumbnailPreset || {
      gradient: 'from-[#00897B] via-[#1E88E5] to-[#37474F]',
      label: 'PROJECT PREVIEW',
    }
    return (
      <div
        className={`relative aspect-video w-full overflow-hidden rounded-lg border border-[#CFD8DC] bg-gradient-to-br ${preset.gradient} p-5 dark:border-[#82AAFF]/25`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:24px_24px]"
        />
        <div className="relative z-10 flex h-full flex-col justify-between text-white">
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider">
            <span className="rounded border border-white/30 bg-black/20 px-2 py-0.5 backdrop-blur-sm">
              {preset.label}
            </span>
            <span className="rounded border border-white/25 bg-black/20 px-2 py-0.5 backdrop-blur-sm">
              preview://offline
            </span>
          </div>
          <div>
            <p className="font-mono text-base font-bold drop-shadow-sm sm:text-xl">
              {project.title}
            </p>
            <p className="mt-1 font-sans text-xs text-white/85">
              Upload a cover image or screenshots in Admin Panel to enable interactive gallery slides.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#CFD8DC] bg-slate-100 dark:border-[#82AAFF]/25 dark:bg-[#0F111A]">
        <img
          src={current.safeSrc}
          alt={current.alt || `${project.title} screenshot ${index + 1}`}
          className="h-full w-full object-cover"
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + total) % total)}
              aria-label="Previous screenshot"
              className="absolute top-1/2 left-2 -translate-y-1/2 cursor-pointer rounded-md border border-white/30 bg-slate-900/60 p-1.5 text-white backdrop-blur-sm transition hover:bg-slate-900/80"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % total)}
              aria-label="Next screenshot"
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-md border border-white/30 bg-slate-900/60 p-1.5 text-white backdrop-blur-sm transition hover:bg-slate-900/80"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
        <span className="truncate">{current.caption || `${index + 1} / ${total}`}</span>
        {total > 1 && (
          <div className="flex items-center gap-1.5">
            {shots.map((shot, idx) => (
              <button
                key={shot.src || idx}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`View screenshot ${idx + 1}`}
                className={`h-2 w-2 cursor-pointer rounded-full transition-colors ${
                  idx === index
                    ? 'bg-[#00897B] dark:bg-[#80CBC4]'
                    : 'bg-[#CFD8DC] hover:bg-[#90A4AE] dark:bg-white/20'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function CommandHeader({ command, flag, meta, id, iconType = 'default' }) {
  return (
    <div
      id={id}
      className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CFD8DC]/80 bg-[#F5F7F8] px-3.5 py-2.5 dark:border-[#82AAFF]/15 dark:bg-[#1E2233]/75 sm:px-5"
    >
      <div className="flex min-w-0 max-w-full flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs sm:text-[13px]">
        <MaterialFileIcon type={iconType} />
        <CliCommandHeader
          prompt="$"
          command={command}
          speed={22}
          spinnerMs={260}
          className="min-w-0 max-w-full break-words text-xs font-medium text-[#37474F] dark:text-[#EEFFFF] sm:text-[13px]"
        />
        {flag && (
          <span className="shrink-0 rounded border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-400/35 dark:text-emerald-300">
            {flag}
          </span>
        )}
      </div>
      {meta && (
        <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {meta}
        </span>
      )}
    </div>
  )
}

function ModalShell({ open, onClose, title, subtitle, children }) {
  useEffect(() => {
    if (!open) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-slate-300 bg-white font-mono shadow-2xl dark:border-emerald-500/30 dark:bg-[#0B0F14]"
          >
            {/* Titlebar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/90 px-3 py-2 dark:border-white/10 dark:bg-[#05070A] sm:gap-3 sm:px-4 sm:py-2.5">
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
                <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="shrink-0 select-none text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  $
                </span>
                <span className="min-w-0 truncate pr-1 text-xs font-medium text-slate-700 dark:text-slate-200">
                  <TypewriterText key={title} text={title} speed={14} showCursor />
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {subtitle && (
                  <span className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:inline">
                    {subtitle}
                  </span>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-300/80 text-slate-500 transition hover:border-emerald-500/60 hover:text-emerald-600 dark:border-white/10 dark:text-slate-400 dark:hover:border-emerald-400/50 dark:hover:text-emerald-400"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="overflow-y-auto p-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:p-5">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function TerminalBlocks() {
  const {
    profile,
    experience,
    education,
    skillCategories,
    projectCategories,
    projects,
    certificates,
    notes,
    socialLinks,
    theme,
  } = usePortfolio()

  const sectionOrder = useMemo(() => {
    const configured = Array.isArray(theme?.sections) ? theme.sections : []
    if (configured.length === 0) return DEFAULT_SECTION_ORDER
    const orderMap = new Map()
    configured.forEach((sec, idx) => {
      if (sec?.id) orderMap.set(sec.id, Number.isFinite(sec.order) ? sec.order : idx)
    })
    return [...DEFAULT_SECTION_ORDER].sort((a, b) => {
      const oa = orderMap.has(a) ? orderMap.get(a) : DEFAULT_SECTION_ORDER.indexOf(a) + 100
      const ob = orderMap.has(b) ? orderMap.get(b) : DEFAULT_SECTION_ORDER.indexOf(b) + 100
      return oa - ob
    })
  }, [theme])

  const isSectionVisible = (id) => {
    const configured = Array.isArray(theme?.sections) ? theme.sections : []
    const found = configured.find((sec) => sec?.id === id)
    return found ? found.visible !== false : true
  }

  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedProject, setSelectedProject] = useState(null)
  const [selectedCert, setSelectedCert] = useState(null)
  const [selectedNote, setSelectedNote] = useState(null)
  const [activeNoteTag, setActiveNoteTag] = useState('All')
  const [copiedEmail, setCopiedEmail] = useState(false)

  const noteTags = useMemo(() => {
    const tags = new Set(['All'])
    for (const note of notes) {
      for (const tag of note.tags || []) tags.add(tag)
    }
    return Array.from(tags)
  }, [notes])

  const effectiveNoteTag = noteTags.includes(activeNoteTag) ? activeNoteTag : 'All'

  const filteredNotes = useMemo(() => {
    if (effectiveNoteTag === 'All') return notes
    return notes.filter((note) => note.tags?.includes(effectiveNoteTag))
  }, [effectiveNoteTag, notes])

  const [formData, setFormData] = useState(INITIAL_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState(null)

  const effectiveCategory = projectCategories.includes(activeCategory) ? activeCategory : 'All'
  const activeFlag = FLAG_MAP[effectiveCategory] || `--${effectiveCategory.toLowerCase().replace(/\s+/g, '-')}`

  const filteredProjects = useMemo(() => {
    if (effectiveCategory === 'All') return projects
    return projects.filter((project) => project.category === effectiveCategory)
  }, [effectiveCategory, projects])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 1800)
    } catch {
      setCopiedEmail(false)
    }
  }

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (submitStatus) setSubmitStatus(null)
  }

  const validateForm = () => {
    const nextErrors = {}
    if (!formData.from_name.trim()) nextErrors.from_name = 'required: enter your name'
    if (!formData.reply_to.trim()) {
      nextErrors.reply_to = 'required: enter a reply email'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.reply_to.trim())) {
      nextErrors.reply_to = 'invalid: email format looks off'
    }
    if (!formData.subject.trim()) nextErrors.subject = 'required: add a subject'
    if (!formData.body.trim() || formData.body.trim().length < 10) {
      nextErrors.body = 'required: message must be at least 10 chars'
    }
    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setSubmitting(true)
    setSubmitStatus(null)

    try {
      if (EMAIL_ENDPOINT) {
        // Drop-in EmailJS / Formspree / custom API webhook seam.
        // Set VITE_CONTACT_ENDPOINT in .env to enable live delivery.
        const response = await fetch(EMAIL_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            from_name: formData.from_name.trim(),
            reply_to: formData.reply_to.trim(),
            subject: formData.subject.trim(),
            message: formData.body.trim(),
            to: profile.handle,
          }),
        })
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
      } else {
        // Local simulation when no external endpoint is configured.
        await new Promise((resolve) => window.setTimeout(resolve, 650))
      }

      setSubmitStatus({
        type: 'ok',
        text: `Message queued for ${profile.handle} — thanks for reaching out!`,
      })
      setFormData(INITIAL_FORM)
      setFormErrors({})
    } catch {
      setSubmitStatus({
        type: 'err',
        text: `Delivery failed. Reach out directly at ${profile.email}`,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 font-mono">
      {/* 1. EXPERIENCE — $ git log --oneline --graph ./experience */}
      {isSectionVisible('experience') && (
      <section
        id="experience"
        aria-labelledby="cmd-experience"
        style={{ order: sectionOrder.indexOf('experience') }}
        className="tui-block print-avoid-break scroll-mt-16 overflow-hidden rounded-lg border border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#0B0F14]"
      >
        <CommandHeader
          id="cmd-experience"
          iconType="git"
          command="git log --oneline --graph ./experience"
          meta={`${experience.length} commits`}
        />

        <div className="px-4 py-5 sm:px-6">
          {experience.length === 0 && education.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                <span>No items added yet.</span>
                <a href="/admin" className="no-print text-[11px] font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                  Add in Admin Studio
                </a>
              </div>
          ) : null}
          <ol className="relative space-y-6">
            {experience.map((item, index) => {
              const hash = COMMIT_HASHES[index % COMMIT_HASHES.length]
              const isHead = index === 0
              const isLast = index === experience.length - 1

              return (
                <li
                  key={item.id}
                  className="print-avoid-break relative grid grid-cols-[20px_1fr] gap-3 sm:grid-cols-[24px_1fr] sm:gap-4"
                >
                  {/* Git graph rail */}
                  <div className="relative flex flex-col items-center">
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-sm font-bold leading-none ${
                        isHead
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:border-emerald-400 dark:bg-emerald-400/15 dark:text-emerald-400'
                          : 'border-emerald-500/50 bg-slate-50 text-emerald-600 dark:border-emerald-400/40 dark:bg-[#05070A] dark:text-emerald-400'
                      }`}
                    >
                      *
                    </span>
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="mt-1 w-px flex-1 bg-gradient-to-b from-emerald-500/55 via-slate-300 to-emerald-500/40 dark:from-emerald-400/50 dark:via-white/15 dark:to-emerald-400/35"
                      />
                    )}
                  </div>

                  {/* Commit entry */}
                  <div className={isLast ? '' : 'pb-2'}>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                      <span className="font-semibold text-amber-600 dark:text-amber-400">
                        {hash}
                      </span>
                      {isHead && (
                        <span className="rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-400/35 dark:text-emerald-300">
                          (HEAD -&gt; career)
                        </span>
                      )}
                      <span className="text-slate-500 dark:text-slate-400">
                        {item.period}
                      </span>
                      <span className="hidden text-slate-300 dark:text-white/15 sm:inline">•</span>
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {item.location}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <h3 className="min-w-0 break-words text-sm font-semibold text-slate-900 dark:text-slate-50 sm:text-[15px]">
                        {item.role}
                      </h3>
                      <span className="break-words text-[11px] text-sky-700 dark:text-sky-400">
                        @ {item.organization}
                      </span>
                    </div>

                    <p className="mt-2 font-sans text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[13px]">
                      {item.summary}
                    </p>

                    <ul className="mt-2.5 space-y-1.5">
                      {item.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-start gap-2 font-sans text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-[13px]"
                        >
                          <span className="mt-[2px] shrink-0 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                            +
                          </span>
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>

          {education.length > 0 && (
            <div className="mt-6 border-t border-dashed border-slate-200 pt-5 dark:border-white/10">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-sky-700 dark:text-sky-400">
                  ## education
                </span>
                <span>{education.length} {education.length === 1 ? 'entry' : 'entries'}</span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {education.map((item) => (
                  <div
                    key={item.id}
                    className="print-avoid-break rounded-md border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-white/10 dark:bg-[#05070A]/70"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-slate-900 dark:text-slate-50">
                        {item.role}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {item.period}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-sky-700 dark:text-sky-400">
                      @ {item.organization}
                    </p>
                    {item.summary && (
                      <p className="mt-1.5 font-sans text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.summary}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      )}

      {/* 2. SKILLS — $ cat ./skills.json */}
      {isSectionVisible('skills') && (
      <section
        id="skills"
        aria-labelledby="cmd-skills"
        style={{ order: sectionOrder.indexOf('skills') }}
        className="tui-block print-avoid-break scroll-mt-16 overflow-hidden rounded-lg border border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#0B0F14]"
      >
        <CommandHeader
          id="cmd-skills"
          iconType="json"
          command="cat ./skills.json"
          meta={`${skillCategories.reduce((sum, c) => sum + c.skills.length, 0)} entries`}
        />

        <div className="overflow-x-auto px-3 py-4 text-xs leading-relaxed sm:px-6 sm:py-5 sm:text-[13px]">
          {skillCategories.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                <span>No items added yet.</span>
                <a href="/admin" className="no-print text-[11px] font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                  Add in Admin Studio
                </a>
              </div>
          ) : (
            <>
          <div className="text-slate-400 dark:text-slate-500">{'{'}</div>

          <div className="grid grid-cols-1 gap-4 py-2 pl-1.5 sm:pl-5 md:grid-cols-2 md:gap-5">
            {skillCategories.map((category, catIdx) => {
              const isLastCat = catIdx === skillCategories.length - 1
              return (
                <div
                  key={category.id}
                  className="print-avoid-break min-w-0 rounded-md border border-slate-200/75 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#05070A]/75 sm:p-3.5"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">
                      &quot;{category.id}&quot;
                      <span className="text-slate-400 dark:text-slate-500">: [</span>
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {category.title}
                    </span>
                  </div>

                  <div className="space-y-2 pl-2 sm:space-y-1.5 sm:pl-3">
                    {category.skills.map((skill, skillIdx) => {
                      const meter = LEVEL_BARS[skill.level] || {
                        filled: 6,
                        bar: '██████░░░░',
                      }
                      const isLastSkill = skillIdx === category.skills.length - 1

                      return (
                        <div
                          key={skill.name}
                          className="flex flex-col items-start gap-y-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-3 sm:gap-y-0.5"
                        >
                          <div className="min-w-0 break-words">
                            <span className="text-emerald-700 dark:text-emerald-400">
                              &quot;{skill.name}&quot;
                            </span>
                            {!isLastSkill && (
                              <span className="text-slate-400 dark:text-slate-500">,</span>
                            )}
                          </div>
                          <div
                            className="flex shrink-0 items-center gap-2 text-[11px]"
                            title={`${skill.level} (${meter.filled}/10)`}
                            aria-label={`${skill.level}, ${meter.filled} out of 10`}
                          >
                            <AsciiProgressBar
                              value={meter.filled * 10}
                              width={10}
                              duration={550}
                              showPercent={false}
                              className="tracking-tight text-emerald-600 dark:text-emerald-400"
                            />
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 sm:w-[68px] sm:text-right">
                              {skill.level}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-2 text-slate-400 dark:text-slate-500">
                    ]{isLastCat ? '' : ','}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="text-slate-400 dark:text-slate-500">{'}'}</div>
            </>
          )}
        </div>
      </section>
      )}

      {/* 3. PROJECTS — $ ls -la ./projects --filter=... */}
      {isSectionVisible('projects') && (
      <section
        id="projects"
        aria-labelledby="cmd-projects"
        style={{ order: sectionOrder.indexOf('projects') }}
        className="tui-block scroll-mt-16 overflow-hidden rounded-lg border border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#0B0F14]"
      >
        <CommandHeader
          id="cmd-projects"
          iconType="projects"
          command="ls -la ./projects"
          flag={`--filter=${activeFlag}`}
          meta={`${filteredProjects.length} / ${projects.length} shown`}
        />

        {/* CLI Flag Filter Tabs */}
        <div className="no-print flex flex-wrap items-center gap-1.5 border-b border-slate-200/70 bg-slate-50/50 px-4 py-2.5 dark:border-white/[0.08] dark:bg-[#05070A]/40 sm:px-6">
          <span className="mr-1 text-[11px] text-slate-500 dark:text-slate-400">
            flags:
          </span>
          {projectCategories.map((category) => {
            const flag = FLAG_MAP[category] || `--${category.toLowerCase()}`
            const isActive = activeCategory === category

            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`relative rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="cliProjectFlag"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded border border-emerald-500/50 bg-emerald-500/12 dark:border-emerald-400/45 dark:bg-emerald-400/12"
                  />
                )}
                <span className="relative z-10">{flag}</span>
              </button>
            )
          })}
        </div>

        {/* Directory / Card Grid */}
        <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 md:grid-cols-2">
          {filteredProjects.length === 0 && (
            <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 md:col-span-2">
              <span>No items added yet.</span>
              <a href="/admin" className="no-print text-[11px] font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                Add in Admin Studio
              </a>
            </div>
          )}
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => {
              const coverSrc = safeUrl(project.coverImage)
              const liveHref = safeUrl(project.liveUrl)
              const repoHref = safeUrl(project.repoUrl)
              return (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.18 }}
                className="print-avoid-break group flex flex-col justify-between rounded-md border border-slate-200/85 bg-slate-50/60 p-4 transition-colors hover:border-emerald-500/50 dark:border-white/10 dark:bg-[#05070A]/70 dark:hover:border-emerald-400/45"
              >
                <div>
                  {coverSrc && (
                    <div className="mb-3 aspect-video w-full overflow-hidden rounded border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-[#0F111A]">
                      <img
                        src={coverSrc}
                        alt={`${project.title} cover`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-emerald-700 dark:text-emerald-400">
                      drwxr-xr-x
                    </span>
                    <span className="rounded border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 dark:border-sky-400/30 dark:text-sky-300">
                      {project.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('project_view', { id: project.id })
                      setSelectedProject(project)
                    }}
                    className="mt-2.5 max-w-full break-words text-left text-sm font-semibold text-slate-900 transition-colors hover:text-emerald-600 dark:text-slate-50 dark:hover:text-emerald-400 sm:text-[15px]"
                  >
                    ./{project.title}
                  </button>

                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[13px]">
                    {project.shortDescription}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(project.techStack || []).map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action links */}
                <div className="no-print mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('project_view', { id: project.id })
                      setSelectedProject(project)
                    }}
                    className="inline-flex items-center gap-1.5 rounded border border-emerald-500/45 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:border-emerald-400/40 dark:text-emerald-300 dark:hover:bg-emerald-400/20"
                  >
                    <FileText className="h-3 w-3" />
                    cat README.md
                  </button>

                  {liveHref && (
                    <a
                      href={liveHref}
                      target={liveHref.startsWith('http') ? '_blank' : undefined}
                      rel={liveHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-1 rounded border border-slate-300/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-emerald-500/50 hover:text-emerald-600 dark:border-white/15 dark:text-slate-300 dark:hover:border-emerald-400/45 dark:hover:text-emerald-400"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Live
                    </a>
                  )}

                  {repoHref && (
                    <a
                      href={repoHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-slate-300/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-emerald-500/50 hover:text-emerald-600 dark:border-white/15 dark:text-slate-300 dark:hover:border-emerald-400/45 dark:hover:text-emerald-400"
                    >
                      <FaGithub className="h-3 w-3" />
                      Code
                    </a>
                  )}
                </div>
              </motion.article>
              )
            })}
          </AnimatePresence>
        </div>
      </section>
      )}

      {/* 4. CERTIFICATES — $ gpg --verify ./certs */}
      {isSectionVisible('certificates') && (
      <section
        id="certificates"
        aria-labelledby="cmd-certificates"
        style={{ order: sectionOrder.indexOf('certificates') }}
        className="tui-block print-avoid-break scroll-mt-16 overflow-hidden rounded-lg border border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#0B0F14]"
      >
        <CommandHeader
          id="cmd-certificates"
          iconType="certs"
          command="gpg --verify ./certs"
          meta={`${certificates.length} valid signatures`}
        />

        <div className="grid grid-cols-1 gap-3.5 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
          {certificates.length === 0 && (
            <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 sm:col-span-2 lg:col-span-3">
              <span>No items added yet.</span>
              <a href="/admin" className="no-print text-[11px] font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                Add in Admin Studio
              </a>
            </div>
          )}
          {certificates.map((cert) => {
            const certImgSrc = safeUrl(cert.imageUrl)
            return (
            <button
              key={cert.id}
              type="button"
              onClick={() => {
                trackEvent('cert_view', { id: cert.id })
                setSelectedCert(cert)
              }}
              className="print-avoid-break group flex flex-col justify-between rounded-md border border-slate-200/85 bg-slate-50/60 p-4 text-left transition-all hover:border-emerald-500/55 dark:border-white/10 dark:bg-[#05070A]/70 dark:hover:border-emerald-400/50"
            >
              <div>
                {certImgSrc && (
                  <div className="mb-3 aspect-[16/9] w-full overflow-hidden rounded border border-slate-200/80 bg-white dark:border-white/10 dark:bg-[#0F111A]">
                    <img
                      src={certImgSrc}
                      alt={`${cert.title} badge`}
                      className="h-full w-full object-contain p-1.5"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-400/40 dark:text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    [GOODSIG]
                  </span>
                  <span className="text-[10px] font-medium text-sky-700 dark:text-sky-400">
                    {cert.badgeText}
                  </span>
                </div>

                <h3 className="mt-3 text-[13px] font-semibold leading-snug text-slate-900 transition-colors group-hover:text-emerald-600 dark:text-slate-100 dark:group-hover:text-emerald-400">
                  {cert.title}
                </h3>

                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  issuer: {cert.issuer}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-[10px] text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                <span>{cert.category}</span>
                <span className="no-print text-emerald-600 opacity-80 transition group-hover:opacity-100 dark:text-emerald-400">
                  inspect -&gt;
                </span>
              </div>
            </button>
            )
          })}
        </div>
      </section>
      )}

      {/* 5. NOTES / BLOG — $ ls -la ./notes */}
      {isSectionVisible('notes') && (
      <section
        id="notes"
        aria-labelledby="cmd-notes"
        style={{ order: sectionOrder.indexOf('notes') }}
        className="tui-block print-avoid-break scroll-mt-16 overflow-hidden rounded-lg border border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#0B0F14]"
      >
        <CommandHeader
          id="cmd-notes"
          iconType="markdown"
          command="ls -la ./notes"
          flag={effectiveNoteTag === 'All' ? '--all' : `--tag=${effectiveNoteTag.toLowerCase().replace(/\s+/g, '-')}`}
          meta={`${filteredNotes.length} / ${notes.length} notes`}
        />

        {noteTags.length > 2 && (
          <div className="no-print flex flex-wrap items-center gap-1.5 border-b border-slate-200/70 bg-slate-50/50 px-4 py-2.5 dark:border-white/[0.08] dark:bg-[#05070A]/40 sm:px-6">
            {noteTags.map((tag) => {
              const isActive = effectiveNoteTag === tag
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveNoteTag(tag)}
                  className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'border-[#00897B] bg-[#E0F2F1] text-[#00695C] dark:border-[#80CBC4]/60 dark:bg-[#80CBC4]/15 dark:text-[#80CBC4]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-[#00897B]/50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400'
                  }`}
                >
                  {tag}
                </button>
              )
            })}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 p-4 sm:p-6">
          {filteredNotes.length === 0 && (
              <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                <span>No items added yet.</span>
                <a href="/admin" className="no-print text-[11px] font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                  Add in Admin Studio
                </a>
              </div>
          )}
          {filteredNotes.map((note) => {
            const noteCoverSrc = safeUrl(note.coverImage)
            return (
            <button
              key={note.slug}
              type="button"
              onClick={() => {
                trackEvent('note_read', { slug: note.slug })
                setSelectedNote(note)
              }}
              className="group flex w-full cursor-pointer flex-col justify-between rounded-md border border-slate-200/80 bg-slate-50/60 p-4 text-left transition hover:border-[#1E88E5]/55 hover:bg-white dark:border-white/10 dark:bg-[#0F111A]/60 dark:hover:border-[#82AAFF]/50 dark:hover:bg-[#1E2233]/70"
            >
              {noteCoverSrc && (
                <div className="mb-3 aspect-[21/9] w-full overflow-hidden rounded border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-[#0B0F14]">
                  <img
                    src={noteCoverSrc}
                    alt={`${note.title} cover`}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                <span className="font-medium text-[#1E88E5] dark:text-[#82AAFF]">
                  ./notes/{note.slug}.md
                </span>
                <span>
                  {note.date} · {note.readTime}
                </span>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-900 transition-colors group-hover:text-[#1E88E5] dark:text-slate-100 dark:group-hover:text-[#82AAFF]">
                {note.title}
              </h3>
              <p className="mt-1.5 font-sans text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-[13px]">
                {note.summary}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-[10px] dark:border-white/[0.08]">
                <div className="flex flex-wrap gap-1.5">
                  {(note.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <span className="no-print text-[#00897B] dark:text-[#80CBC4]">
                  read note -&gt;
                </span>
              </div>
            </button>
            )
          })}
        </div>
      </section>
      )}

      {/* Note Reader Modal */}
      <ModalShell
        open={Boolean(selectedNote)}
        onClose={() => setSelectedNote(null)}
        title={selectedNote ? `cat ./notes/${selectedNote.slug}.md` : ''}
        subtitle={selectedNote ? `${selectedNote.date} · ${selectedNote.readTime}` : ''}
      >
        {selectedNote && (
          <article className="space-y-4">
            {safeUrl(selectedNote.coverImage) && (
              <div className="aspect-[21/9] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-[#05070A]">
                <img
                  src={safeUrl(selectedNote.coverImage)}
                  alt={`${selectedNote.title} cover`}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div>
              <h3 className="font-mono text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                # {selectedNote.title}
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(selectedNote.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-[#90CAF9]/70 bg-[#E3F2FD] px-2 py-0.5 text-[10px] font-medium text-[#1E88E5] dark:border-[#82AAFF]/30 dark:bg-[#82AAFF]/15 dark:text-[#82AAFF]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-3 border-t border-slate-200/80 pt-4 font-sans text-sm leading-relaxed text-slate-700 dark:border-white/10 dark:text-slate-200">
              {(selectedNote.content || []).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </article>
        )}
      </ModalShell>

      {/* 6. CONTACT — $ send-mail --to rawinference-cmd */}
      {isSectionVisible('contact') && (
      <section
        id="contact"
        aria-labelledby="cmd-contact"
        style={{ order: sectionOrder.indexOf('contact') }}
        className="tui-block print-avoid-break scroll-mt-16 overflow-hidden rounded-lg border border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#0B0F14]"
      >
        <CommandHeader
          id="cmd-contact"
          iconType="mail"
          command={`send-mail --to ${profile.handle}`}
          meta={EMAIL_ENDPOINT ? 'live relay' : 'interactive mode'}
        />

        <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          {/* Left: mail.config */}
          <div className="flex min-w-0 flex-col justify-between rounded-md border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-[#05070A]/75">
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                <Terminal className="h-3.5 w-3.5" />
                <span>mail.config</span>
              </div>

              <dl className="space-y-3 text-xs">
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    recipient
                  </dt>
                  <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                    {profile.name} ({profile.handle})
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    email
                  </dt>
                  <dd className="mt-1 flex flex-col items-start gap-2">
                    <a
                      href={`mailto:${profile.email}`}
                      className="max-w-full break-all text-xs leading-snug text-emerald-700 hover:underline dark:text-emerald-400 sm:text-sm"
                    >
                      {profile.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="no-print inline-flex shrink-0 items-center gap-1 rounded border border-slate-300/80 px-2 py-1 text-[10px] text-slate-600 transition hover:border-emerald-500/60 hover:text-emerald-600 dark:border-white/15 dark:text-slate-300 dark:hover:border-emerald-400/50 dark:hover:text-emerald-400"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-500" />
                          copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          copy
                        </>
                      )}
                    </button>
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    location
                  </dt>
                  <dd className="mt-0.5 text-slate-700 dark:text-slate-300">
                    {profile.location}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    availability
                  </dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>{profile.availability}</span>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Social Links */}
            <div className="mt-5 border-t border-slate-200/75 pt-4 dark:border-white/[0.08]">
              <p className="mb-2.5 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                channels
              </p>
              <div className="flex flex-wrap gap-2">
                {socialLinks.map((social) => {
                  const Icon = SOCIAL_ICON_MAP[social.iconKey] || FaGithub
                  const safeSocialUrl = safeUrl(social.url, { allowMailto: true })
                  if (!safeSocialUrl) return null
                  const isExternal = safeSocialUrl.startsWith('http')
                  return (
                    <a
                      key={social.id}
                      href={safeSocialUrl}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-1.5 rounded border border-slate-300/80 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 transition hover:border-emerald-500/55 hover:text-emerald-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-emerald-400/50 dark:hover:text-emerald-400"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{social.label}</span>
                    </a>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right: Interactive Form */}
          <form onSubmit={handleSubmit} noValidate className="no-print min-w-0 space-y-3.5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cli-from-name"
                  className="mb-1 block text-[11px] font-medium text-sky-700 dark:text-sky-400"
                >
                  from_name:
                </label>
                <input
                  id="cli-from-name"
                  name="from_name"
                  type="text"
                  autoComplete="name"
                  value={formData.from_name}
                  onChange={handleInputChange}
                  placeholder="Alex Rivera"
                  className="w-full rounded border border-slate-300/90 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 dark:border-white/15 dark:bg-[#05070A] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-400"
                />
                {formErrors.from_name && (
                  <p className="mt-1 text-[10px] text-rose-600 dark:text-rose-400">
                    [ERR] {formErrors.from_name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="cli-reply-to"
                  className="mb-1 block text-[11px] font-medium text-sky-700 dark:text-sky-400"
                >
                  reply_to:
                </label>
                <input
                  id="cli-reply-to"
                  name="reply_to"
                  type="email"
                  autoComplete="email"
                  value={formData.reply_to}
                  onChange={handleInputChange}
                  placeholder="you@domain.com"
                  className="w-full rounded border border-slate-300/90 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 dark:border-white/15 dark:bg-[#05070A] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-400"
                />
                {formErrors.reply_to && (
                  <p className="mt-1 text-[10px] text-rose-600 dark:text-rose-400">
                    [ERR] {formErrors.reply_to}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="cli-subject"
                className="mb-1 block text-[11px] font-medium text-sky-700 dark:text-sky-400"
              >
                subject:
              </label>
              <input
                id="cli-subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="Full-stack / AI Agentic collaboration"
                className="w-full rounded border border-slate-300/90 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 dark:border-white/15 dark:bg-[#05070A] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-400"
              />
              {formErrors.subject && (
                <p className="mt-1 text-[10px] text-rose-600 dark:text-rose-400">
                  [ERR] {formErrors.subject}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cli-body"
                className="mb-1 block text-[11px] font-medium text-sky-700 dark:text-sky-400"
              >
                body:
              </label>
              <textarea
                id="cli-body"
                name="body"
                rows={4}
                value={formData.body}
                onChange={handleInputChange}
                placeholder="Tell me about the project, timeline, or role..."
                className="w-full resize-y rounded border border-slate-300/90 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 dark:border-white/15 dark:bg-[#05070A] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-400"
              />
              {formErrors.body && (
                <p className="mt-1 text-[10px] text-rose-600 dark:text-rose-400">
                  [ERR] {formErrors.body}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded border border-emerald-600 bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-65 dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#05070A] dark:hover:bg-emerald-400"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    sending...
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    dispatch --send
                  </>
                )}
              </button>

              {submitStatus && (
                <motion.p
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`min-w-0 break-words text-xs font-medium ${
                    submitStatus.type === 'ok'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {submitStatus.type === 'ok' ? '[ OK ] ' : '[ERR] '}
                  {submitStatus.text}
                </motion.p>
              )}
            </div>
          </form>
        </div>

        {/* Footer signature */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/70 px-4 py-3 text-[11px] text-slate-500 dark:border-white/10 dark:bg-[#0F111A]/60 dark:text-slate-400 sm:px-6">
          <span>
            {profile.handle || profile.name
              ? `${profile.handle || 'portfolio'} // © ${CURRENT_YEAR} ${profile.name || profile.handle}`
              : `© ${CURRENT_YEAR}`}{' '}
            — built with React, Tailwind v4 &amp; Framer Motion
          </span>
          <a
            href="#top"
            className="no-print rounded border border-slate-300/80 px-2 py-0.5 font-mono text-[10px] font-medium text-[#00897B] transition hover:border-[#00897B] hover:bg-[#E0F2F1] dark:border-[#80CBC4]/30 dark:text-[#80CBC4] dark:hover:bg-[#80CBC4]/15"
          >
            cd ~ (top)
          </a>
        </footer>
      </section>
      )}

      {/* Project Terminal Inspector Modal */}
      <ModalShell
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject ? `cat ./projects/${selectedProject.id}.md` : ''}
        subtitle={selectedProject?.category}
      >
        {selectedProject && (
          <div className="space-y-4">
            <ProjectGallery key={selectedProject.id} project={selectedProject} />
            <div>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                # {selectedProject.title}
              </p>
              <p className="mt-2 font-sans text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {selectedProject.description}
              </p>
            </div>

            <div className="rounded border border-slate-200 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-[#05070A]/80">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                ## Highlights
              </p>
              <ul className="space-y-1.5">
                {selectedProject.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2 font-sans text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[13px]"
                  >
                    <span className="mt-0.5 shrink-0 font-mono text-emerald-600 dark:text-emerald-400">
                      -
                    </span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ## Stack
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedProject.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-800 dark:border-emerald-400/30 dark:text-emerald-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200 pt-3.5 dark:border-white/10">
              {safeUrl(selectedProject.liveUrl) && (
                <a
                  href={safeUrl(selectedProject.liveUrl)}
                  target={safeUrl(selectedProject.liveUrl).startsWith('http') ? '_blank' : undefined}
                  rel={safeUrl(selectedProject.liveUrl).startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1.5 rounded border border-emerald-600 bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#05070A] dark:hover:bg-emerald-400"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Live
                </a>
              )}
              {safeUrl(selectedProject.repoUrl) && (
                <a
                  href={safeUrl(selectedProject.repoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-500/60 hover:text-emerald-600 dark:border-white/15 dark:text-slate-200 dark:hover:border-emerald-400/50 dark:hover:text-emerald-400"
                >
                  <FaGithub className="h-3.5 w-3.5" />
                  View Source
                </a>
              )}
            </div>
          </div>
        )}
      </ModalShell>

      {/* Certificate Terminal Lightbox Modal */}
      <ModalShell
        open={Boolean(selectedCert)}
        onClose={() => setSelectedCert(null)}
        title={selectedCert ? `gpg --show-cert ${selectedCert.id}` : ''}
        subtitle={selectedCert?.badgeText}
      >
        {selectedCert && (
          <div className="space-y-4">
            {safeUrl(selectedCert.imageUrl) && (
              <div className="aspect-[16/9] max-h-60 w-full overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-[#05070A]">
                <img
                  src={safeUrl(selectedCert.imageUrl)}
                  alt={`${selectedCert.title} badge`}
                  className="h-full w-full object-contain p-2"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/40 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                [GOODSIG] VERIFIED
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {selectedCert.category}
              </span>
            </div>

            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                {selectedCert.title}
              </h3>
              <p className="mt-1 text-xs text-sky-700 dark:text-sky-400">
                issuer: {selectedCert.issuer}
              </p>
              <p className="mt-3 font-sans text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {selectedCert.summary}
              </p>
            </div>

            <div className="rounded border border-slate-200 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-[#05070A]/80">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                Key Takeaways
              </p>
              <ul className="space-y-1.5">
                {selectedCert.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2 font-sans text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[13px]"
                  >
                    <span className="mt-0.5 shrink-0 font-mono text-emerald-600 dark:text-emerald-400">
                      ✓
                    </span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-end border-t border-slate-200 pt-3.5 dark:border-white/10">
              {safeUrl(selectedCert.verifyUrl) && (
                <a
                  href={safeUrl(selectedCert.verifyUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded border border-emerald-600 bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#05070A] dark:hover:bg-emerald-400"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Verify Credential
                </a>
              )}
            </div>
          </div>
        )}
      </ModalShell>
    </div>
  )
}

export default TerminalBlocks
