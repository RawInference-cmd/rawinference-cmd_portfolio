import { useMemo, useState } from 'react'
import { safeUrl } from '../../lib/url'
import { trackEvent } from '../../utils/analytics'
import { TerminalModal } from './TerminalModal'
import { TerminalSection } from './TerminalSection'

export function NotesBlock({ notes, order }) {
  const [selected, setSelected] = useState(null)
  const [activeTag, setActiveTag] = useState('All')
  const tags = useMemo(() => ['All', ...new Set(notes.flatMap((note) => note.tags || []))], [notes])
  const effectiveTag = tags.includes(activeTag) ? activeTag : 'All'
  const visibleNotes = effectiveTag === 'All' ? notes : notes.filter((note) => note.tags?.includes(effectiveTag))

  return (
    <div style={{ order }}>
      <TerminalSection id="notes" icon="markdown" command="ls -la ./notes" flag={`--tag=${effectiveTag.toLowerCase()}`} meta={`${visibleNotes.length} / ${notes.length} notes`}>
        {tags.length > 2 && (
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 px-4 py-2 dark:border-white/10">
            {tags.map((tag) => (
              <button key={tag} type="button" onClick={() => setActiveTag(tag)} className={`rounded border px-2 py-1 text-[10px] ${effectiveTag === tag ? 'border-[#00897B] text-[#00897B]' : 'border-slate-200 dark:border-white/10'}`}>{tag}</button>
            ))}
          </div>
        )}
        <div className="grid gap-3.5 p-4 sm:p-6">
          {visibleNotes.length === 0 && <p className="text-center text-xs text-slate-500">No notes match this tag.</p>}
          {visibleNotes.map((note) => (
            <button
              key={note.slug}
              type="button"
              onClick={() => {
                trackEvent('note_read', { slug: note.slug })
                setSelected(note)
              }}
              className="rounded border border-slate-200 bg-slate-50/60 p-4 text-left hover:border-sky-500/50 dark:border-white/10 dark:bg-[#0F111A]/60"
            >
              {safeUrl(note.coverImage) && <img src={safeUrl(note.coverImage)} alt={`${note.title} cover`} loading="lazy" decoding="async" className="mb-3 aspect-[21/9] w-full rounded object-cover" />}
              <p className="text-[11px] text-sky-700">./notes/{note.slug}.md</p>
              <h3 className="mt-2 text-sm font-semibold">{note.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{note.summary}</p>
              <p className="mt-3 text-[10px] text-slate-500">{note.date} · {note.readTime} · {(note.tags || []).join(', ')}</p>
            </button>
          ))}
        </div>
      </TerminalSection>
      {selected && (
        <TerminalModal title={`cat ./notes/${selected.slug}.md`} onClose={() => setSelected(null)}>
          <article className="space-y-4">
            {safeUrl(selected.coverImage) && <img src={safeUrl(selected.coverImage)} alt={`${selected.title} cover`} loading="lazy" decoding="async" className="aspect-[21/9] w-full rounded object-cover" />}
            <h2 className="text-base font-bold"># {selected.title}</h2>
            <div className="space-y-3 border-t border-slate-200 pt-4 text-sm dark:border-white/10">
              {(selected.content || []).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </article>
        </TerminalModal>
      )}
    </div>
  )
}

export default NotesBlock
