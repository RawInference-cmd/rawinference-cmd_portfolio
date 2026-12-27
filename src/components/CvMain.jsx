import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronRight,
  Code2,
  ExternalLink,
  FolderGit2,
  Loader2,
  Mail,
  MapPin,
  Send,
  X,
} from 'lucide-react'
import BrandMark from './BrandMark'
import {
  certificates,
  experience,
  profile,
  projectCategories,
  projects,
} from '../data/portfolioData'

// Drop-in form delivery seam: set VITE_FORMSPREE_ENDPOINT or replace with EmailJS send().
const CONTACT_ENDPOINT = import.meta.env.VITE_FORMSPREE_ENDPOINT || ''

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function SectionHeading({ num, label, command, id }) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-xs font-semibold tracking-wider text-emerald-600 dark:text-emerald-400">
          {num}.
        </span>
        <h2
          id={id}
          className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100"
        >
          {label}
        </h2>
      </div>
      {command && (
        <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
          {command}
        </span>
      )}
    </div>
  )
}

function ProjectCard({ project, onOpenDetails }) {
  const highlights = project.highlights || []
  const stack = project.techStack || []
  const isAnchorLive = !project.liveUrl || project.liveUrl.startsWith('#')

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6, transition: { duration: 0.16 } }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="print-avoid-break group flex flex-col justify-between rounded-md border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-500/50 dark:border-slate-800 dark:bg-[#0F131A] dark:hover:border-emerald-500/40"
    >
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            {project.category}
          </span>
          {project.featured && (
            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              Featured
            </span>
          )}
        </div>

        <h3 className="text-[15px] font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-slate-100 dark:group-hover:text-emerald-400">
          {project.title}
        </h3>

        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          {project.shortDescription}
        </p>

        {highlights.length > 0 && (
          <ul className="mt-2.5 space-y-1 text-[12px] leading-snug text-slate-600 dark:text-slate-400">
            {highlights.slice(0, 2).map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <ChevronRight
                  size={12}
                  className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800/80">
        <div className="flex flex-wrap gap-1.5">
          {stack.map((tech) => (
            <span
              key={tech}
              className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target={isAnchorLive ? undefined : '_blank'}
                rel={isAnchorLive ? undefined : 'noopener noreferrer'}
                className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400"
              >
                <ExternalLink size={12} />
                Live
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400"
              >
                <Code2 size={12} />
                Code
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetails(project)}
            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-slate-700 dark:text-slate-200 dark:hover:border-emerald-500 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
          >
            Details
            <ArrowUpRight size={12} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}

function ModalShell({ onClose, title, eyebrow, children }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#11151D]"
      >
        <div className="mb-4 flex items-start justify-between gap-4 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            {eyebrow && (
              <p className="mb-1 font-mono text-[11px] font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {eyebrow}
              </p>
            )}
            <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded border border-slate-200 p-1.5 text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X size={16} />
          </button>
        </div>

        {children}
      </motion.div>
    </motion.div>
  )
}

export function CvMain() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedProject, setSelectedProject] = useState(null)
  const [selectedCertificate, setSelectedCertificate] = useState(null)

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [formErrors, setFormErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toast, setToast] = useState(null)

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return projects
    return projects.filter((project) => project.category === activeCategory)
  }, [activeCategory])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 5000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const summaryText =
    profile.summary ||
    (Array.isArray(profile.bio) ? profile.bio[0] : '')

  const handleFieldChange = (field) => (event) => {
    const value = event.target.value
    setFormState((prev) => ({ ...prev, [field]: value }))
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const validateForm = () => {
    const errors = {}
    if (!formState.name.trim()) errors.name = 'Please enter your name.'
    if (!formState.email.trim()) {
      errors.email = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(formState.email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }
    if (!formState.subject.trim()) errors.subject = 'Please add a subject.'
    if (formState.message.trim().length < 10) {
      errors.message = 'Please write at least 10 characters.'
    }
    return errors
  }

  const handleContactSubmit = async (event) => {
    event.preventDefault()
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setIsSubmitting(true)
    setFormErrors({})

    try {
      if (CONTACT_ENDPOINT) {
        const response = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formState),
        })
        if (!response.ok) {
          throw new Error('Failed to send message.')
        }
      } else {
        // Local preview confirmation seam before wiring Formspree or EmailJS.
        await new Promise((resolve) => window.setTimeout(resolve, 650))
      }

      setFormState({ name: '', email: '', subject: '', message: '' })
      setToast({
        type: 'success',
        message: 'Inquiry captured. Thank you for reaching out — I will reply shortly.',
      })
    } catch {
      setToast({
        type: 'error',
        message: 'Could not send right now. Please email directly via the address in the sidebar.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="min-w-0 px-6 py-8 sm:px-9 sm:py-10 print:px-6 print:py-5">
      {/* 00 // EXECUTIVE SUMMARY */}
      <section
        id="summary"
        aria-labelledby="summary-heading"
        className="print-avoid-break scroll-mt-20 pb-8"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <span className="text-slate-400 dark:text-slate-500">00 // SUMMARY</span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span>$ whoami --summary</span>
          </p>
          <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
            @{profile.handle || 'rawinference-cmd'}
          </span>
        </div>

        <header className="mb-4">
          <h1
            id="summary-heading"
            className="text-3xl font-bold tracking-tight text-slate-900 sm:text-[2.15rem] dark:text-slate-50"
          >
            {profile.name}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-slate-600 dark:text-slate-300">
            <span>{profile.role}</span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-slate-400">
              <MapPin size={12} className="text-emerald-600 dark:text-emerald-400" />
              {profile.location}
            </span>
          </p>
        </header>

        <p className="max-w-2xl text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
          {summaryText}
        </p>

        {profile.tagline && (
          <p className="mt-3 border-l-2 border-emerald-600 pl-3 font-mono text-[12px] leading-relaxed text-slate-600 dark:border-emerald-400 dark:text-slate-400">
            {profile.tagline}
          </p>
        )}
      </section>

      {/* 01 // EXPERIENCE */}
      <section
        id="experience"
        aria-labelledby="experience-heading"
        className="scroll-mt-20 border-t border-slate-200 py-8 dark:border-slate-800"
      >
        <SectionHeading
          id="experience-heading"
          num="01"
          label="Experience & Engineering Journey"
          command="$ git log --career"
        />

        <ol className="relative ml-2 border-l border-slate-200 pl-6 dark:border-slate-800">
          {(experience || []).map((item, index) => {
            const org = item.organization || item.company || ''
            const highlights = item.highlights || []
            const stack = item.stack || item.techStack || []
            const key = item.id || `${item.role}-${index}`

            return (
              <li
                key={key}
                className={`print-avoid-break relative ${
                  index === experience.length - 1 ? 'pb-0' : 'pb-7'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-600 ring-1 ring-emerald-600/30 dark:border-[#11151D] dark:bg-emerald-400 dark:ring-emerald-400/30"
                />

                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <div>
                    <h3 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                      {item.role}
                    </h3>
                    <p className="text-[13px] font-medium text-emerald-700 dark:text-emerald-400">
                      {org}
                      {item.type && (
                        <span className="ml-2 font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          · {item.type}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{item.period}</span>
                    {item.location && (
                      <>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span>{item.location}</span>
                      </>
                    )}
                  </div>
                </div>

                {item.summary && (
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.summary}
                  </p>
                )}

                {highlights.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {stack.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      {/* 02 // SELECTED PROJECTS */}
      <section
        id="projects"
        aria-labelledby="projects-heading"
        className="scroll-mt-20 border-t border-slate-200 py-8 dark:border-slate-800"
      >
        <SectionHeading
          id="projects-heading"
          num="02"
          label="Selected Projects"
          command="$ ls -la ./projects"
        />

        {/* Category Filter Pills */}
        <div
          className="no-print mb-5 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {projectCategories.map((category) => {
            const isActive = activeCategory === category
            const count =
              category === 'All'
                ? projects.length
                : projects.filter((p) => p.category === category).length

            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 ${
                  isActive
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-[#0F131A] dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`text-[10px] ${
                    isActive
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Screen View: animated filtered grid */}
        <motion.div
          layout
          className={`grid grid-cols-1 gap-3.5 sm:grid-cols-2 ${
            activeCategory !== 'All' ? 'print:hidden' : ''
          }`}
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpenDetails={setSelectedProject}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Print Fallback: always show every project when a filter is active */}
        {activeCategory !== 'All' && (
          <div className="hidden grid-cols-2 gap-3.5 print:grid">
            {projects.map((project) => (
              <ProjectCard
                key={`print-${project.id}`}
                project={project}
                onOpenDetails={setSelectedProject}
              />
            ))}
          </div>
        )}
      </section>

      {/* 03 // CERTIFICATES */}
      <section
        id="certificates"
        aria-labelledby="certificates-heading"
        className="scroll-mt-20 border-t border-slate-200 py-8 dark:border-slate-800"
      >
        <SectionHeading
          id="certificates-heading"
          num="03"
          label="Verified Certificates & Credentials"
          command="$ verify --certs"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {certificates.map((cert) => (
            <button
              key={cert.id}
              type="button"
              onClick={() => setSelectedCertificate(cert)}
              className="print-avoid-break group flex h-full flex-col justify-between rounded-md border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-emerald-500/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-slate-800 dark:bg-[#0F131A] dark:hover:border-emerald-500/40"
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                    <Award size={12} />
                    {cert.category}
                  </span>
                  <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {cert.badgeText}
                  </span>
                </div>

                <h3 className="text-[14px] font-semibold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-slate-100 dark:group-hover:text-emerald-400">
                  {cert.title}
                </h3>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 dark:border-slate-800/80">
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {cert.issuer}
                </span>
                <span className="no-print inline-flex items-center gap-0.5 font-mono text-[10px] font-medium text-slate-400 transition-colors group-hover:text-emerald-600 dark:text-slate-500 dark:group-hover:text-emerald-400">
                  Inspect
                  <ArrowUpRight size={11} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 04 // CONTACT */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="print-avoid-break scroll-mt-20 border-t border-slate-200 py-8 dark:border-slate-800"
      >
        <SectionHeading
          id="contact-heading"
          num="04"
          label="Contact & Inquiry"
          command="$ mail --to rawinference-cmd"
        />

        {/* Static print contact line */}
        <div className="hidden items-center justify-between gap-3 rounded-md border border-slate-200 px-4 py-3 text-[13px] text-slate-800 print:flex">
          <span className="inline-flex items-center gap-2 font-medium">
            <Mail size={14} className="text-emerald-700" />
            Direct Email
          </span>
          <a
            href={`mailto:${profile.email}`}
            className="font-mono text-[11px] text-slate-700 underline decoration-slate-300 underline-offset-2"
          >
            {profile.email}
          </a>
        </div>

        {/* Interactive Contact Form (hidden on print) */}
        <form
          onSubmit={handleContactSubmit}
          noValidate
          className="no-print rounded-md border border-slate-200 bg-slate-50/60 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#0F131A]"
        >
          <p className="mb-4 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
            Have a full-stack role, AI automation build, or architecture inquiry? Send a
            note below or reach out directly via{' '}
            <a
              href={`mailto:${profile.email}`}
              className="font-mono text-[12px] text-emerald-700 underline decoration-emerald-600/40 underline-offset-2 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              email
            </a>
            .
          </p>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cv-contact-name"
                className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wide text-slate-600 dark:text-slate-400"
              >
                Name
              </label>
              <input
                id="cv-contact-name"
                name="name"
                type="text"
                autoComplete="name"
                value={formState.name}
                onChange={handleFieldChange('name')}
                placeholder="Your name"
                className={`w-full rounded-md border bg-white px-3 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:bg-[#11151D] dark:text-slate-100 dark:placeholder:text-slate-500 ${
                  formErrors.name
                    ? 'border-rose-500 dark:border-rose-400'
                    : 'border-slate-200 focus:border-emerald-600 dark:border-slate-700 dark:focus:border-emerald-400'
                }`}
              />
              {formErrors.name && (
                <p className="mt-1 font-mono text-[11px] text-rose-600 dark:text-rose-400">
                  {formErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cv-contact-email"
                className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wide text-slate-600 dark:text-slate-400"
              >
                Email
              </label>
              <input
                id="cv-contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={formState.email}
                onChange={handleFieldChange('email')}
                placeholder="you@domain.com"
                className={`w-full rounded-md border bg-white px-3 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:bg-[#11151D] dark:text-slate-100 dark:placeholder:text-slate-500 ${
                  formErrors.email
                    ? 'border-rose-500 dark:border-rose-400'
                    : 'border-slate-200 focus:border-emerald-600 dark:border-slate-700 dark:focus:border-emerald-400'
                }`}
              />
              {formErrors.email && (
                <p className="mt-1 font-mono text-[11px] text-rose-600 dark:text-rose-400">
                  {formErrors.email}
                </p>
              )}
            </div>
          </div>

          <div className="mt-3.5">
            <label
              htmlFor="cv-contact-subject"
              className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wide text-slate-600 dark:text-slate-400"
            >
              Subject
            </label>
            <input
              id="cv-contact-subject"
              name="subject"
              type="text"
              value={formState.subject}
              onChange={handleFieldChange('subject')}
              placeholder="Role opportunity, freelance build, or technical collaboration"
              className={`w-full rounded-md border bg-white px-3 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:bg-[#11151D] dark:text-slate-100 dark:placeholder:text-slate-500 ${
                formErrors.subject
                  ? 'border-rose-500 dark:border-rose-400'
                  : 'border-slate-200 focus:border-emerald-600 dark:border-slate-700 dark:focus:border-emerald-400'
              }`}
            />
            {formErrors.subject && (
              <p className="mt-1 font-mono text-[11px] text-rose-600 dark:text-rose-400">
                {formErrors.subject}
              </p>
            )}
          </div>

          <div className="mt-3.5">
            <label
              htmlFor="cv-contact-message"
              className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wide text-slate-600 dark:text-slate-400"
            >
              Message
            </label>
            <textarea
              id="cv-contact-message"
              name="message"
              rows={4}
              value={formState.message}
              onChange={handleFieldChange('message')}
              placeholder="Share a brief overview of what you are building or hiring for..."
              className={`w-full resize-y rounded-md border bg-white px-3 py-2 text-[13px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:bg-[#11151D] dark:text-slate-100 dark:placeholder:text-slate-500 ${
                formErrors.message
                  ? 'border-rose-500 dark:border-rose-400'
                  : 'border-slate-200 focus:border-emerald-600 dark:border-slate-700 dark:focus:border-emerald-400'
              }`}
            />
            {formErrors.message && (
              <p className="mt-1 font-mono text-[11px] text-rose-600 dark:text-rose-400">
                {formErrors.message}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {CONTACT_ENDPOINT
                ? 'Connected to live endpoint'
                : 'Ready for Formspree / EmailJS hook'}
            </span>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 font-mono text-xs font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={13} />
                  Send Message
                </>
              )}
            </button>
          </div>

          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                role="status"
                aria-live="polite"
                className={`mt-4 flex items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-[12px] ${
                  toast.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                    : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 size={14} className="shrink-0" />
                  {toast.message}
                </span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  aria-label="Dismiss notification"
                  className="text-current opacity-70 transition-opacity hover:opacity-100"
                >
                  <X size={13} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </section>

      {/* INLINE CV FOOTER SIGNATURE */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <BrandMark variant="compact" />
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span className="font-mono text-[11px]">
            © {new Date().getFullYear()} {profile.name}
          </span>
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          className="no-print inline-flex items-center gap-1.5 rounded border border-slate-200 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600 transition-colors hover:border-emerald-600 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
        >
          <ArrowUp size={12} />
          Back to top
        </button>
      </footer>

      {/* PROJECT DETAIL MODAL */}
      <AnimatePresence>
        {selectedProject && (
          <ModalShell
            key={selectedProject.id}
            onClose={() => setSelectedProject(null)}
            eyebrow={`${selectedProject.category} · project`}
            title={selectedProject.title}
          >
            <p className="text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
              {selectedProject.description || selectedProject.shortDescription}
            </p>

            {selectedProject.highlights?.length > 0 && (
              <div className="mt-5">
                <h4 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Key Highlights
                </h4>
                <ul className="space-y-1.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {selectedProject.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <ChevronRight
                        size={14}
                        className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedProject.techStack?.length > 0 && (
              <div className="mt-5">
                <h4 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Tech Stack
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target={selectedProject.liveUrl.startsWith('#') ? undefined : '_blank'}
                  rel={
                    selectedProject.liveUrl.startsWith('#')
                      ? undefined
                      : 'noopener noreferrer'
                  }
                  onClick={() => {
                    if (selectedProject.liveUrl.startsWith('#')) {
                      setSelectedProject(null)
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-1.5 font-mono text-xs font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  <ExternalLink size={13} />
                  Live View
                </a>
              )}
              {selectedProject.repoUrl && (
                <a
                  href={selectedProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3.5 py-1.5 font-mono text-xs font-medium text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
                >
                  <FolderGit2 size={13} />
                  Source Code
                </a>
              )}
            </div>
          </ModalShell>
        )}
      </AnimatePresence>

      {/* CERTIFICATE LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedCertificate && (
          <ModalShell
            key={selectedCertificate.id}
            onClose={() => setSelectedCertificate(null)}
            eyebrow={`${selectedCertificate.issuer} · ${selectedCertificate.category}`}
            title={selectedCertificate.title}
          >
            <div className="mb-4 inline-flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <Award size={12} />
              {selectedCertificate.badgeText}
            </div>

            <p className="text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
              {selectedCertificate.summary}
            </p>

            {selectedCertificate.highlights?.length > 0 && (
              <div className="mt-5">
                <h4 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Verified Scope
                </h4>
                <ul className="space-y-1.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {selectedCertificate.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedCertificate.verifyUrl && (
              <div className="mt-6 flex items-center justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
                <a
                  href={selectedCertificate.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-1.5 font-mono text-xs font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  Verify Credential
                  <ArrowUpRight size={13} />
                </a>
              </div>
            )}
          </ModalShell>
        )}
      </AnimatePresence>
    </main>
  )
}

export default CvMain
