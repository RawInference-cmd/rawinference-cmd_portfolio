import { MapPin } from 'lucide-react'
import { TerminalSection } from './TerminalSection'

export function AboutBlock({ experience, education, order }) {
  return (
    <div style={{ order }}>
      <TerminalSection id="experience" icon="git" command="git log --oneline --graph ./experience" meta={`${experience.length} commits`}>
        <div className="space-y-5 px-4 py-5 sm:px-6">
          {experience.length === 0 && education.length === 0 ? (
            <p className="text-center text-xs text-slate-500">
              No experience or education entries yet. <a href="/admin" className="text-emerald-700 underline">Add in Admin Studio</a>
            </p>
          ) : null}
          {experience.map((item) => (
            <article key={item.id} className="border-l-2 border-emerald-500/50 pl-4">
              <div className="flex flex-wrap items-center gap-x-2 text-xs">
                <span className="font-semibold text-amber-600">{item.period}</span>
                <span className="text-slate-500">{item.location && <><MapPin className="mr-1 inline h-3 w-3" />{item.location}</>}</span>
              </div>
              <h3 className="mt-1 text-sm font-semibold">{item.role} <span className="text-sky-700">@ {item.organization}</span></h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.summary}</p>
              {item.highlights?.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-400">
                  {item.highlights.map((line) => <li key={line}>{line}</li>)}
                </ul>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(item.techStack || []).map((tech) => <span key={tech} className="rounded border border-slate-200 px-2 py-0.5 text-[10px] dark:border-white/10">{tech}</span>)}
              </div>
            </article>
          ))}
          {education.length > 0 && (
            <div className="border-t border-dashed border-slate-200 pt-4 dark:border-white/10">
              <h3 className="mb-3 text-xs font-semibold text-sky-700">## education</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {education.map((item) => (
                  <article key={item.id} className="rounded border border-slate-200 p-3 text-xs dark:border-white/10">
                    <strong>{item.role}</strong> <span className="text-slate-500">{item.period}</span>
                    <p className="mt-1 text-sky-700">@ {item.organization}</p>
                    {item.summary && <p className="mt-1 text-slate-500">{item.summary}</p>}
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </TerminalSection>
    </div>
  )
}

export default AboutBlock
