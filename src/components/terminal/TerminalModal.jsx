import { useEffect } from 'react'
import { X } from 'lucide-react'

export function TerminalModal({ title, onClose, children }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6"
    >
      <div className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-slate-300 bg-white font-mono shadow-2xl dark:border-emerald-500/30 dark:bg-[#0B0F14]">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-100 px-4 py-2.5 dark:border-white/10 dark:bg-[#05070A]">
          <h2 className="min-w-0 truncate text-xs font-medium">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded p-1 hover:bg-slate-200 dark:hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 text-sm leading-relaxed sm:p-5">{children}</div>
      </div>
    </div>
  )
}

export default TerminalModal
