import { CliCommandHeader } from '../CliMotion'
import { MaterialFileIcon } from '../MaterialFileIcon'

export function TerminalSection({ id, command, icon = 'default', meta, flag, children, className = '' }) {
  return (
    <section
      id={id}
      className={`tui-block scroll-mt-16 overflow-hidden rounded-lg border border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#0B0F14] ${className}`}
    >
      <div id={`cmd-${id}`} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CFD8DC]/80 bg-[#F5F7F8] px-3.5 py-2.5 dark:border-[#82AAFF]/15 dark:bg-[#1E2233]/75 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <MaterialFileIcon type={icon} />
          <CliCommandHeader
            prompt="$"
            command={command}
            speed={22}
            spinnerMs={260}
            className="min-w-0 break-words text-xs font-medium text-[#37474F] dark:text-[#EEFFFF]"
          />
          {flag && <span className="text-[10px] text-emerald-700 dark:text-emerald-300">{flag}</span>}
        </div>
        {meta && <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">{meta}</span>}
      </div>
      {children}
    </section>
  )
}

export default TerminalSection
