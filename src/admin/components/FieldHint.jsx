import { Info } from 'lucide-react'

export function FieldHint({ label, hint, example, required = false }) {
  const tooltipText = [hint, example ? `e.g. ${example}` : '']
    .filter(Boolean)
    .join(' — ')

  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-1.5">
        {label && (
          <span className="text-[11px] font-semibold text-[#37474F] dark:text-[#EEFFFF]">
            {label}
            {required && (
              <span
                aria-hidden="true"
                className="ml-0.5 font-bold text-rose-500 dark:text-rose-400"
              >
                *
              </span>
            )}
          </span>
        )}
        {tooltipText && (
          <span
            title={tooltipText}
            aria-label={tooltipText}
            className="inline-flex cursor-help items-center text-[#607D8B] transition hover:text-[#00897B] dark:text-[#8F93A2] dark:hover:text-[#80CBC4]"
          >
            <Info className="h-3 w-3 shrink-0" />
          </span>
        )}
      </div>

      {(hint || example) && (
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-snug text-[#546E7A] dark:text-[#8F93A2]">
          {hint && <span>{hint}</span>}
          {example && (
            <span className="inline-flex items-center rounded border border-[#CFD8DC] bg-[#ECEFF1]/80 px-1.5 py-0.25 font-mono text-[10px] text-[#37474F] dark:border-[#82AAFF]/20 dark:bg-[#0F111A] dark:text-[#80CBC4]">
              e.g. {example}
            </span>
          )}
        </p>
      )}
    </div>
  )
}

export default FieldHint
