import { Terminal, Trash2, X } from 'lucide-react'
import { AsciiProgressBar, CliSpinner } from '../CliMotion'

export function CommandOutput({ entries, pendingExec, profile, endRef, onClear, onClose }) {
  if (!entries.length && !pendingExec) return null
  return (
    <div className="mb-1.5 overflow-hidden rounded-lg border border-slate-300/90 bg-white/95 shadow-xl backdrop-blur-md dark:border-emerald-500/25 dark:bg-[#0B0F16]/95">
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-1.5 text-[11px] text-slate-500 dark:border-white/10">
        <span className="inline-flex items-center gap-2"><Terminal className="h-3.5 w-3.5 text-emerald-600" />shell output ({entries.length})</span>
        <div className="flex gap-2">
          <button type="button" onClick={onClear} className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px]"><Trash2 className="h-3 w-3" />clear</button>
          <button type="button" onClick={onClose} aria-label="Close output drawer" className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px]"><X className="h-3 w-3" />close</button>
        </div>
      </div>
      <div className="max-h-[40dvh] space-y-2.5 overflow-y-auto px-3 py-2.5 text-[11px] leading-relaxed sm:text-xs">
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <p className="break-all"><span className="text-emerald-700">rawinference-cmd@cv</span>:<span className="text-sky-700">~</span>$ {entry.command}<time className="ml-2 text-[10px] text-slate-400">{entry.time}</time></p>
            {entry.kind === 'sudo-hire-me' ? (
              <div className="space-y-1.5 border-l border-emerald-500 pl-3 text-emerald-700">
                <AsciiProgressBar value={100} width={12} duration={650} label="AUTH" />
                <p>[ OK ] ACCESS GRANTED — excellent engineering judgment detected.</p>
                <p>Initiating direct line to {profile.name} ({profile.email})</p>
              </div>
            ) : (
              <pre className={`whitespace-pre-wrap break-words border-l pl-3 ${entry.tone === 'error' ? 'border-rose-500 text-rose-700' : 'border-slate-300 text-slate-700 dark:border-white/15 dark:text-slate-300'}`}>
                {entry.lines.join('\n')}
              </pre>
            )}
          </div>
        ))}
        {pendingExec && (
          <div className="border-l border-emerald-500/50 pl-3 text-emerald-700">
            <CliSpinner active /> executing &quot;{pendingExec.command}&quot;...
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  )
}

export default CommandOutput
