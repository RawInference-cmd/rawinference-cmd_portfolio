import { useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, FileText } from 'lucide-react'
import { safeUrl } from '../../lib/url'
import { trackEvent } from '../../utils/analytics'
import { TerminalModal } from './TerminalModal'
import { TerminalSection } from './TerminalSection'

export function ProjectsBlock({ projects, categories, order }) {
  const [activeCategory, setActiveCategory] = useState('All')
  const [selected, setSelected] = useState(null)
  const category = categories.includes(activeCategory) ? activeCategory : 'All'
  const visibleProjects = category === 'All'
    ? projects
    : projects.filter((project) => project.category === category)

  const openProject = (project) => {
    trackEvent('project_view', { id: project.id })
    setSelected(project)
  }

  return (
    <div style={{ order }}>
      <TerminalSection id="projects" icon="projects" command="ls -la ./projects" flag={`--filter=${category}`} meta={`${visibleProjects.length} / ${projects.length} shown`}>
        <div className="flex flex-wrap gap-2 border-b border-slate-200 px-4 py-2 dark:border-white/10">
          {categories.map((value) => (
            <button key={value} type="button" onClick={() => setActiveCategory(value)} className={`rounded border px-2.5 py-1 text-[11px] ${value === category ? 'border-emerald-500 text-emerald-700' : 'border-slate-200 text-slate-500 dark:border-white/10'}`}>
              {value}
            </button>
          ))}
        </div>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
          {visibleProjects.length === 0 && <p className="col-span-full text-center text-xs text-slate-500">No projects in this category.</p>}
          {visibleProjects.map((project) => {
            const cover = safeUrl(project.coverImage)
            const live = safeUrl(project.liveUrl)
            const repo = safeUrl(project.repoUrl)
            return (
              <article key={project.id} className="flex flex-col justify-between rounded border border-slate-200 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-[#05070A]/70">
                <div>
                  {cover && <img src={cover} alt={`${project.title} cover`} loading="lazy" decoding="async" className="mb-3 aspect-video w-full rounded object-cover" />}
                  <div className="flex justify-between gap-2 text-[11px]">
                    <span className="text-emerald-700">drwxr-xr-x</span>
                    <span>{project.category}</span>
                  </div>
                  <button type="button" onClick={() => openProject(project)} className="mt-2 text-left text-sm font-semibold hover:text-emerald-700">
                    ./{project.title}
                  </button>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{project.shortDescription}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(project.techStack || []).map((tech) => <span key={tech} className="rounded border border-slate-200 px-2 py-0.5 text-[10px] dark:border-white/10">{tech}</span>)}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
                  <button type="button" onClick={() => openProject(project)} className="inline-flex items-center gap-1.5 text-[11px] text-emerald-700">
                    <FileText className="h-3 w-3" /> cat README.md
                  </button>
                  {live && <a href={live} target={live.startsWith('http') ? '_blank' : undefined} rel={live.startsWith('http') ? 'noopener noreferrer' : undefined} className="inline-flex items-center gap-1 text-[11px]"><ExternalLink className="h-3 w-3" />Live</a>}
                  {repo && <a href={repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px]">Code</a>}
                </div>
              </article>
            )
          })}
        </div>
      </TerminalSection>
      {selected && (
        <TerminalModal title={`cat ./projects/${selected.id}.md`} onClose={() => setSelected(null)}>
          <div className="space-y-4">
            <ProjectGallery project={selected} />
            <h2 className="text-sm font-bold"># {selected.title}</h2>
            <p className="text-sm">{selected.description}</p>
            <div>
              <h3 className="mb-2 text-xs font-semibold">## Highlights</h3>
              <ul className="list-disc space-y-1 pl-5 text-xs">{(selected.highlights || []).map((line) => <li key={line}>{line}</li>)}</ul>
            </div>
            <p className="text-xs text-slate-500">Stack: {(selected.techStack || []).join(', ')}</p>
          </div>
        </TerminalModal>
      )}
    </div>
  )
}

function ProjectGallery({ project }) {
  const [index, setIndex] = useState(0)
  const screenshots = (Array.isArray(project.screenshots) ? project.screenshots : [])
    .map((shot) => ({ ...shot, src: safeUrl(shot?.src) }))
    .filter((shot) => shot.src)
  const current = screenshots[index]
  const cover = safeUrl(project.coverImage)
  const image = current?.src || (!screenshots.length ? cover : null)

  if (!image) return null
  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded border border-slate-200 dark:border-white/10">
        <img src={image} alt={current?.alt || `${project.title} preview`} loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
        {screenshots.length > 1 && (
          <>
            <button type="button" aria-label="Previous screenshot" onClick={() => setIndex((index - 1 + screenshots.length) % screenshots.length)} className="absolute top-1/2 left-2 -translate-y-1/2 rounded bg-slate-900/70 p-1.5 text-white">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Next screenshot" onClick={() => setIndex((index + 1) % screenshots.length)} className="absolute top-1/2 right-2 -translate-y-1/2 rounded bg-slate-900/70 p-1.5 text-white">
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
      {current?.caption && <p className="text-[11px] text-slate-500">{current.caption}</p>}
    </div>
  )
}

export default ProjectsBlock
