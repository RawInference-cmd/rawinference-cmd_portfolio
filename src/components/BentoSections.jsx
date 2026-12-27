import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  Cloud,
  Code2,
  Copy,
  ExternalLink,
  Layers,
  Loader2,
  Mail,
  MapPin,
  Network,
  Send,
  Sparkles,
  X,
} from 'lucide-react'
import { FaAws, FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6'
import {
  SiDocker,
  SiGit,
  SiGo,
  SiGooglecloud,
  SiGooglegemini,
  SiJavascript,
  SiKubernetes,
  SiLangchain,
  SiLaravel,
  SiMongodb,
  SiMysql,
  SiNodedotjs,
  SiPhp,
  SiPython,
  SiReact,
  SiTailwindcss,
  SiVite,
} from 'react-icons/si'
import { BrandMark } from './BrandMark'
import {
  certificates,
  experience,
  profile,
  projectCategories,
  projects,
  skillCategories,
  socialLinks,
} from '../data/portfolioData'

const SKILL_ICONS = {
  react: { icon: SiReact, color: 'text-[#61DAFB]' },
  tailwind: { icon: SiTailwindcss, color: 'text-[#06B6D4]' },
  vite: { icon: SiVite, color: 'text-[#646CFF]' },
  javascript: { icon: SiJavascript, color: 'text-[#F7DF1E]' },
  python: { icon: SiPython, color: 'text-[#3776AB]' },
  php: { icon: SiPhp, color: 'text-[#777BB4]' },
  laravel: { icon: SiLaravel, color: 'text-[#FF2D20]' },
  nodejs: { icon: SiNodedotjs, color: 'text-[#5FA04E]' },
  go: { icon: SiGo, color: 'text-[#00ADD8]' },
  mysql: { icon: SiMysql, color: 'text-[#4479A1]' },
  mongodb: { icon: SiMongodb, color: 'text-[#47A248]' },
  gemini: { icon: SiGooglegemini, color: 'text-[#4285F4]' },
  langchain: { icon: SiLangchain, color: 'text-emerald-600 dark:text-emerald-400' },
  agents: { icon: Network, color: 'text-emerald-600 dark:text-emerald-400' },
  gcp: { icon: SiGooglecloud, color: 'text-[#4285F4]' },
  aws: { icon: FaAws, color: 'text-[#FF9900]' },
  azure: { icon: Cloud, color: 'text-[#0078D4]' },
  docker: { icon: SiDocker, color: 'text-[#2496ED]' },
  kubernetes: { icon: SiKubernetes, color: 'text-[#326CE5]' },
  git: { icon: SiGit, color: 'text-[#F05032]' },
}

const SOCIAL_ICONS = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  twitter: FaXTwitter,
  mail: Mail,
}

const EMPTY_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const MODAL_SPRING = {
  type: 'spring',
  stiffness: 380,
  damping: 32,
  mass: 0.9,
}

const REVEAL_PROPS = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
}

function SectionEyebrow({ index, label }) {
  return (
    <div className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
      <span>
        {index} // {label}
      </span>
    </div>
  )
}

export function BentoSections() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedProject, setSelectedProject] = useState(null)
  const [selectedCert, setSelectedCert] = useState(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const [formData, setFormData] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return projects
    return projects.filter((project) => project.category === activeCategory)
  }, [activeCategory])

  // Close active modals with Escape and lock body scroll while open
  useEffect(() => {
    const isModalOpen = Boolean(selectedProject || selectedCert)
    if (!isModalOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedProject(null)
        setSelectedCert(null)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedProject, selectedCert])

  // Auto-dismiss inline toast
  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      setToast({
        type: 'info',
        message: `Email: ${profile.email}`,
      })
    }
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const validateForm = () => {
    const nextErrors = {}
    if (!formData.name.trim()) nextErrors.name = 'Name is required.'
    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (!formData.subject.trim()) nextErrors.subject = 'Subject is required.'
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      nextErrors.message = 'Please include at least 10 characters.'
    }
    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateForm()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setErrors({})

    try {
      // Drop-in seam for EmailJS / Formspree:
      // Replace the simulated delay below with a POST request to your endpoint,
      // e.g. fetch(import.meta.env.VITE_FORMSPREE_URL, { method: 'POST', ... })
      await new Promise((resolve) => window.setTimeout(resolve, 650))

      setFormData(EMPTY_FORM)
      setToast({
        type: 'success',
        message: 'Message staged! Thanks for reaching out — I will reply soon.',
      })
    } catch {
      setToast({
        type: 'error',
        message: 'Unable to send right now. Please copy the email address instead.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-4">
      {/* Row 1 — Experience + Skills Bento */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Experience Card */}
        <motion.section
          id="experience"
          {...REVEAL_PROPS}
          className="bento-card print-avoid-break scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/[0.08] dark:bg-[#0E1117]/90 sm:p-8 lg:col-span-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <SectionEyebrow index="01" label="EXPERIENCE" />
              <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-[1.7rem]">
                Engineering Timeline
              </h2>
            </div>
            <span className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 font-mono text-[11px] text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
              {experience.length} milestones
            </span>
          </div>

          <div className="relative mt-7 space-y-7 pl-6 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-gradient-to-b before:from-emerald-500/70 before:via-slate-200 before:to-transparent dark:before:via-white/10">
            {experience.map((item, idx) => (
              <article key={item.id} className="print-avoid-break relative">
                {/* Timeline dot */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[22px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 ${
                    idx === 0
                      ? 'border-emerald-500 bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.85)]'
                      : 'border-emerald-500/70 bg-white dark:bg-[#0E1117]'
                  }`}
                />

                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                    {item.role}
                  </h3>
                  <span className="font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    {item.period}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {item.organization}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    •
                  </span>
                  <span>{item.location}</span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.summary}
                </p>

                <ul className="mt-3 space-y-1.5">
                  {item.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300/90"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-500/80"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {item.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 font-mono text-[10.5px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </motion.section>

        {/* Skills Matrix Card */}
        <motion.section
          id="skills"
          {...REVEAL_PROPS}
          className="bento-card print-avoid-break scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/[0.08] dark:bg-[#0E1117]/90 sm:p-8 lg:col-span-5"
        >
          <SectionEyebrow index="02" label="TECH STACK" />
          <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-[1.7rem]">
            Tools &amp; Capabilities
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Production stack spanning modern web interfaces, Go &amp; Laravel backends, cloud
            infrastructure, and agentic AI.
          </p>

          <div className="mt-6 space-y-5">
            {skillCategories.map((category) => (
              <div
                key={category.id}
                className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-white/[0.02]"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    {category.title}
                  </h3>
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-500">
                    {category.skills.length} tools
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {category.skills.map((skill) => {
                    const iconEntry = SKILL_ICONS[skill.iconKey]
                    const IconComponent = iconEntry?.icon ?? Code2
                    const iconColor = iconEntry?.color ?? 'text-emerald-500'
                    return (
                      <span
                        key={skill.name}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-200 hover:border-emerald-500/40 hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#0B0E14] dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:text-white"
                      >
                        <IconComponent className={`h-3.5 w-3.5 shrink-0 ${iconColor}`} />
                        <span>{skill.name}</span>
                      </span>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      </div>

      {/* Row 2 — Projects Bento */}
      <motion.section
        id="projects"
        {...REVEAL_PROPS}
        className="scroll-mt-24 pt-2"
      >
        <div className="bento-card rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/[0.08] dark:bg-[#0E1117]/90 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <SectionEyebrow index="03" label="SELECTED WORK" />
              <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-[1.7rem]">
                Featured Projects
              </h2>
            </div>

            {/* Category filter tabs */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="no-print inline-flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/[0.08] dark:bg-white/[0.03]"
            >
              {projectCategories.map((category) => {
                const isActive = activeCategory === category
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`relative rounded-xl px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                      isActive
                        ? 'text-white dark:text-[#04130D]'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeProjectFilter"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-emerald-600 shadow-xs dark:bg-emerald-400"
                      />
                    )}
                    <span className="relative z-10 whitespace-nowrap">{category}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <motion.div layout className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="bento-card print-avoid-break group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 transition-all duration-200 hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#0B0E14]/90 dark:hover:border-emerald-500/40"
                >
                  {/* Subtle top accent rule */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-500/70 via-emerald-400/25 to-transparent opacity-60 transition-opacity duration-200 group-hover:opacity-100"
                  />

                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                      <Layers className="h-3 w-3" />
                      {project.category}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500">
                      {project.thumbnailPreset?.label}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                    {project.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {project.shortDescription}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 font-mono text-[10.5px] text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-4 dark:border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <a
                        href={project.liveUrl}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:text-emerald-400"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live</span>
                      </a>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:text-emerald-400"
                      >
                        <FaGithub className="h-3.5 w-3.5" />
                        <span>Code</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/10 px-3 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white dark:bg-emerald-500/15 dark:text-emerald-400 dark:hover:bg-emerald-500 dark:hover:text-[#04130D]"
                    >
                      <span>Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </motion.section>

      {/* Row 3 — Certificates Bento */}
      <motion.section
        id="certificates"
        {...REVEAL_PROPS}
        className="scroll-mt-24 pt-2"
      >
        <div className="bento-card rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/[0.08] dark:bg-[#0E1117]/90 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <SectionEyebrow index="04" label="CREDENTIALS" />
              <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-[1.7rem]">
                Certifications &amp; Badges
              </h2>
            </div>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              Click any card to inspect
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => setSelectedCert(cert)}
                className="bento-card print-avoid-break group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#0B0E14]/90 dark:hover:border-emerald-500/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {cert.visualPreset?.monogram ?? <Award className="h-4 w-4" />}
                  </span>
                  <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                    {cert.badgeText}
                  </span>
                </div>

                <h3 className="mt-4 text-sm font-semibold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                  {cert.title}
                </h3>

                <p className="mb-4 mt-1.5 text-xs text-slate-500 dark:text-slate-400">{cert.issuer}</p>

                <div className="mt-auto flex items-center justify-between border-t border-slate-200/60 pt-3.5 text-[11px] dark:border-white/[0.06]">
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {cert.category}
                  </span>
                  <ArrowUpRight className="no-print h-3.5 w-3.5 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Row 4 — Contact Bento Card */}
      <motion.section
        id="contact"
        {...REVEAL_PROPS}
        className="bento-card print-avoid-break scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/[0.08] dark:bg-[#0E1117]/90 sm:p-8 lg:p-10"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left invite column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <SectionEyebrow index="05" label="CONTACT" />
              <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Let&apos;s build something reliable together.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Available for full-stack engineering roles, cloud-native APIs, and multi-agent AI
                automation projects. Reach out directly or drop a note in the form.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-emerald-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-emerald-400">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span>{profile.availability}</span>
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-emerald-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-emerald-400">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <span>{profile.location}</span>
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-emerald-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-emerald-400">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 truncate font-mono text-xs">{profile.email}</span>
                </div>
              </div>

              <div className="no-print mt-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:text-emerald-400"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Email copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="no-print mt-8 flex items-center gap-2">
              {socialLinks.map((social) => {
                const Icon = SOCIAL_ICONS[social.iconKey] ?? Mail
                const isExternal = social.url.startsWith('http')
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={social.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-emerald-500/40 hover:text-emerald-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:border-emerald-500/40 dark:hover:text-emerald-400"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Right compact validated form */}
          <form onSubmit={handleSubmit} noValidate className="no-print space-y-3.5 lg:col-span-7">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#080A0F] dark:text-white dark:placeholder:text-slate-500"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#080A0F] dark:text-white dark:placeholder:text-slate-500"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-500">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Project idea, collaboration, or opportunity"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#080A0F] dark:text-white dark:placeholder:text-slate-500"
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-rose-500">{errors.subject}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me a bit about what you're building..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#080A0F] dark:text-white dark:placeholder:text-slate-500"
              />
              {errors.message && (
                <p className="mt-1 text-xs text-rose-500">{errors.message}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-emerald-500 dark:text-[#04130D] dark:hover:bg-emerald-400"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>

              <span className="font-mono text-[10.5px] text-slate-400 dark:text-slate-500">
                EmailJS / Formspree ready
              </span>
            </div>

            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  role="status"
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                    toast.type === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : toast.type === 'error'
                        ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                        : 'border-slate-300 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200'
                  }`}
                >
                  <span>{toast.message}</span>
                  <button
                    type="button"
                    onClick={() => setToast(null)}
                    aria-label="Dismiss notification"
                    className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="flex flex-col items-center justify-between gap-3 px-2 pb-2 pt-6 text-xs text-slate-500 dark:text-slate-400 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <BrandMark variant="compact" />
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            /
          </span>
          <span>© 2026 {profile.name}</span>
        </div>

        <button
          type="button"
          onClick={handleBackToTop}
          className="no-print inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3.5 py-1.5 font-mono text-[11px] font-medium text-slate-600 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:border-emerald-500/40 dark:hover:text-emerald-400"
        >
          <span>Back to top</span>
          <ArrowUp className="h-3 w-3" />
        </button>
      </footer>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            key="project-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              key={selectedProject.id}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={MODAL_SPRING}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0E1117] sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute right-5 top-5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-emerald-500/40 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                <Layers className="h-3 w-3" />
                {selectedProject.category}
              </span>

              <h3
                id="project-modal-title"
                className="mt-4 pr-8 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white"
              >
                {selectedProject.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {selectedProject.description}
              </p>

              <div className="mt-5">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Key Highlights
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {selectedProject.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Tech Stack
                </h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-200 pt-5 dark:border-white/10">
                <a
                  href={selectedProject.liveUrl}
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#04130D] dark:hover:bg-emerald-400"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Live Preview</span>
                </a>
                <a
                  href={selectedProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/40 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                >
                  <FaGithub className="h-3.5 w-3.5" />
                  <span>Source Code</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Certificate Lightbox Modal */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            key="cert-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCert(null)}
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
          >
            <motion.div
              key={selectedCert.id}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={MODAL_SPRING}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0E1117] sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close certificate details"
                className="absolute right-5 top-5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-emerald-500/40 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {selectedCert.visualPreset?.monogram ?? <Award className="h-5 w-5" />}
                </span>
                <div>
                  <span className="inline-block rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                    {selectedCert.badgeText}
                  </span>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {selectedCert.issuer} · {selectedCert.category}
                  </p>
                </div>
              </div>

              <h3
                id="cert-modal-title"
                className="mt-5 pr-6 text-xl font-semibold tracking-tight text-slate-900 dark:text-white"
              >
                {selectedCert.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {selectedCert.summary}
              </p>

              <div className="mt-5">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Verified Coverage
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {selectedCert.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-white/10">
                <a
                  href={selectedCert.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#04130D] dark:hover:bg-emerald-400"
                >
                  <span>Verify Credential</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:text-white"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default BentoSections
