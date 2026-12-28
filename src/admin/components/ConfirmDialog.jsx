import { useEffect, useRef } from 'react'
import { AlertTriangle, Loader2, X } from 'lucide-react'

export function ConfirmDialog({
  open,
  title = 'Delete item?',
  description = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    cancelRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) {
        onCancel?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, loading, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!loading) onCancel?.()
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-xl border border-[#CFD8DC] bg-white shadow-2xl dark:border-[#82AAFF]/25 dark:bg-[#161925]"
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                danger
                  ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                  : 'bg-[#009688]/10 text-[#00897B] dark:bg-[#80CBC4]/15 dark:text-[#80CBC4]'
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="confirm-dialog-title"
                className="text-sm font-semibold text-[#37474F] dark:text-white"
              >
                {title}
              </h3>
              <p
                id="confirm-dialog-desc"
                className="mt-1 text-xs leading-relaxed text-[#607D8B] dark:text-[#8F93A2]"
              >
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close dialog"
            className="cursor-pointer rounded p-1 text-[#607D8B] transition hover:bg-slate-100 disabled:opacity-40 dark:text-[#8F93A2] dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#CFD8DC]/70 bg-[#FAFAFA] px-5 py-3 dark:border-white/10 dark:bg-[#0F111A]/60">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="cursor-pointer rounded-lg border border-[#CFD8DC] bg-white px-3.5 py-2 text-xs font-medium text-[#37474F] transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/15 dark:bg-[#161925] dark:text-[#EEFFFF] dark:hover:bg-white/5"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition disabled:opacity-60 ${
              danger
                ? 'bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600'
                : 'bg-[#009688] hover:bg-[#00796B] dark:bg-[#80CBC4] dark:text-[#0F111A]'
            }`}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{loading ? 'Deleting...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
