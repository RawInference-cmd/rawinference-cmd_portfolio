import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  ExternalLink,
  Eye,
  FolderGit2,
  Layers,
  Sparkles,
  X,
} from 'lucide-react'
import { FaGithub } from 'react-icons/fa6'
import { projectCategories, projects } from '../data/portfolioData'

const THUMB_ICON_MAP = {
  layers: Layers,
  cpu: Cpu,
  cloud: Cloud,
  sparkles: Sparkles,
}

function ProjectThumbnail({ project, large = false }) {
  const { gradient, label, iconKey } = project.thumbnailPreset
  const ThumbIcon = THUMB_ICON_MAP[iconKey] || Code2

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden bg-gradient-to-br ${gradient}`}
    >
      {/* Subtle grid & glow layers */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:28px_28px]"
      />
      <div
        aria-hidden="true"
        className="absolute -top-12 -right-12 h-44 w-44 rounded-full bg-white/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-slate-950/35 blur-2xl"
      />

      {/* Stylized App Window Motif */}
      <div className="relative z-10 flex h-full w-full flex-col justify-between p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          </div>
          <span className="rounded-full border border-white/25 bg-slate-950/25 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
            {label}
          </span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
              {project.category}
            </p>
            <p
              className={`mt-1 font-display font-bold leading-tight text-white drop-shadow-sm ${
                large ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {project.title}
            </p>
          </div>
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-white shadow-lg backdrop-blur-md">
            <ThumbIcon className="h-6 w-6" />
          </span>
        </div>
      </div>
    </div>
  )
}

export function Projects() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedProject, setSelectedProject] = useState(null)

  const filteredProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === activeCategory)

  useEffect(() => {
    if (!selectedProject) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedProject(null)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedProject])

  return (
    <section
      id="projects"
      className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      {/* Subtle Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute top-1/4 right-0 h-80 w-80 rounded-full bg-[#06B6D4]/10 blur-[120px] dark:bg-[#06B6D4]/10" />
        <div className="absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-[#8B5CF6]/10 blur-[120px] dark:bg-[#8B5CF6]/12" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-10 max-w-2xl text-center" data-aos="fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-white/75 px-3.5 py-1 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#7C3AED] backdrop-blur-md dark:border-[#8B5CF6]/25 dark:bg-slate-900/70 dark:text-[#A78BFA]">
            <FolderGit2 className="h-3.5 w-3.5" />
            <span>Selected Work</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            Featured <span className="text-gradient-accent">Projects</span>
          </h2>
          <p className="mt-4 font-sans text-base text-slate-600 dark:text-slate-400">
            Production-minded web platforms, Go cloud microservices, and multi-agent AI automation engines.
          </p>
        </div>

        {/* Interactive Category Filter Tabs */}
        <div
          className="mb-10 flex flex-wrap items-center justify-center gap-2"
          role="tablist"
          aria-label="Filter projects by category"
          data-aos="fade-up"
          data-aos-delay="50"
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
                className={`relative cursor-pointer rounded-full px-4 py-2 font-sans text-sm font-semibold transition-colors sm:px-5 ${
                  isActive
                    ? 'text-white'
                    : 'border border-slate-200/80 bg-white/75 text-slate-700 hover:border-[#06B6D4]/50 hover:text-[#06B6D4] dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:text-[#22D3EE]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="projectFilterPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] shadow-md shadow-[#3B82F6]/25"
                  />
                )}
                {category}
              </button>
            )
          })}
        </div>

        {/* Animated Project Cards Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 gap-7 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.96, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-xl transition-shadow hover:border-[#06B6D4]/55 hover:shadow-xl hover:shadow-[#06B6D4]/10 dark:border-slate-800/90 dark:bg-[#0F172A]/80 dark:hover:border-[#06B6D4]/45"
              >
                {/* 16:9 Hover-Zoom Thumbnail (opens Detail Modal) */}
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`Open details for ${project.title}`}
                  className="block w-full cursor-pointer overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                >
                  <div className="transition-transform duration-500 group-hover:scale-105">
                    <ProjectThumbnail project={project} />
                  </div>
                </button>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border border-[#06B6D4]/25 bg-[#06B6D4]/10 px-3 py-0.5 font-sans text-xs font-semibold text-[#0284C7] dark:text-[#22D3EE]">
                      {project.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex cursor-pointer items-center gap-1 font-sans text-xs font-semibold text-slate-600 transition-colors hover:text-[#06B6D4] dark:text-slate-400 dark:hover:text-[#22D3EE]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </button>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-slate-900 transition-colors group-hover:text-[#06B6D4] dark:text-white dark:group-hover:text-[#22D3EE]">
                    {project.title}
                  </h3>

                  <p className="mt-2 flex-1 font-sans text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {project.shortDescription}
                  </p>

                  {/* Tech Stack Pills */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 font-sans text-xs font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200/75 pt-4 dark:border-slate-800/80">
                    <a
                      href={project.liveUrl}
                      target={project.liveUrl.startsWith('http') ? '_blank' : undefined}
                      rel={
                        project.liveUrl.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] px-4 py-2.5 font-sans text-sm font-semibold text-white shadow-sm shadow-[#3B82F6]/20 transition-opacity hover:opacity-95"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Live</span>
                    </a>

                    <a
                      href={project.repoUrl}
                      target={project.repoUrl.startsWith('http') ? '_blank' : undefined}
                      rel={
                        project.repoUrl.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50 px-4 py-2.5 font-sans text-sm font-semibold text-slate-800 transition-colors hover:border-[#06B6D4]/55 hover:text-[#06B6D4] dark:border-slate-700/90 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#06B6D4]/55 dark:hover:text-[#22D3EE]"
                    >
                      <FaGithub className="h-4 w-4" />
                      <span>Code</span>
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* AnimatePresence Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            key="project-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              key="project-modal-panel"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0F172A]"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project detail modal"
                className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-slate-950/45 text-white backdrop-blur-md transition-colors hover:bg-slate-950/75"
              >
                <X className="h-5 w-5" />
              </button>

              <ProjectThumbnail project={selectedProject} large />

              <div className="max-h-[58vh] overflow-y-auto p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#06B6D4]/25 bg-[#06B6D4]/10 px-3 py-0.5 font-sans text-xs font-semibold text-[#0284C7] dark:text-[#22D3EE]">
                    {selectedProject.category}
                  </span>
                  {selectedProject.featured && (
                    <span className="rounded-full border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 px-3 py-0.5 font-sans text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA]">
                      Featured
                    </span>
                  )}
                </div>

                <h3
                  id="project-modal-title"
                  className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
                >
                  {selectedProject.title}
                </h3>

                <p className="mt-3 font-sans text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                  {selectedProject.description}
                </p>

                <div className="mt-6">
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Architecture Highlights
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {selectedProject.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 font-sans text-sm text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {selectedProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-sans text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 font-sans text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                  <a
                    href={selectedProject.repoUrl}
                    target={selectedProject.repoUrl.startsWith('http') ? '_blank' : undefined}
                    rel={
                      selectedProject.repoUrl.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 font-sans text-sm font-semibold text-slate-800 transition-colors hover:border-[#06B6D4]/60 hover:text-[#06B6D4] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <FaGithub className="h-4 w-4" />
                    <span>View Code</span>
                  </a>
                  <a
                    href={selectedProject.liveUrl}
                    target={selectedProject.liveUrl.startsWith('http') ? '_blank' : undefined}
                    rel={
                      selectedProject.liveUrl.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] px-5 py-2.5 font-sans text-sm font-semibold text-white shadow-md shadow-[#3B82F6]/25 transition-opacity hover:opacity-95"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Live Demo</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default Projects
