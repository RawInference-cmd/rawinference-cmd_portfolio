import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

const TONE_CLASSES = {
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-[#13241f] dark:text-emerald-200',
  error:
    'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-500/30 dark:bg-[#27151b] dark:text-rose-200',
  info: 'border-[#CFD8DC] bg-white text-[#37474F] dark:border-[#82AAFF]/25 dark:bg-[#161925] dark:text-[#EEFFFF]',
}

export function ToastBar({ toast, onDismiss, duration = 3500, inline = false }) {
  useEffect(() => {
    if (!toast?.message || !duration || duration <= 0) return
    const timer = window.setTimeout(() => {
      onDismiss?.()
    }, duration)
    return () => window.clearTimeout(timer)
  }, [toast, duration, onDismiss])

  if (!toast?.message) return null

  const type = toast.type || 'info'
  const Icon =
    type === 'success' ? CheckCircle2 : type === 'error' ? AlertCircle : Info
  const iconColor =
    type === 'success'
      ? 'text-emerald-600 dark:text-emerald-400'
      : type === 'error'
        ? 'text-rose-600 dark:text-rose-400'
        : 'text-[#00897B] dark:text-[#80CBC4]'

  const containerClass = inline
    ? `flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs shadow-xs ${TONE_CLASSES[type] || TONE_CLASSES.info}`
    : `fixed right-5 bottom-5 z-[65] flex max-w-sm items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs shadow-xl backdrop-blur-xs ${TONE_CLASSES[type] || TONE_CLASSES.info}`

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className={containerClass}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} />
        <span className="truncate font-medium">{toast.message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="cursor-pointer rounded p-0.5 opacity-70 transition hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

export default ToastBar
