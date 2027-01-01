import { ChevronDown, ChevronUp } from 'lucide-react'

export function PromptInput({
  quickChips,
  executeCommand,
  entries,
  pendingExec,
  drawerOpen,
  toggleDrawer,
  completionHint,
  inputValue,
  setInputValue,
  inputRef,
  handleSubmit,
  handleKeyDown,
  activeSection,
  fxEnabled,
  isDark,
  clock,
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-300/90 bg-white/95 shadow-2xl backdrop-blur-md dark:border-white/15 dark:bg-[#0B0F16]/95">
      <div className="flex items-center gap-1.5 border-b border-slate-200/80 px-2.5 py-1.5 dark:border-white/10">
        <span className="text-[10px] uppercase text-slate-400">run:</span>
        <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
          {quickChips.map((chip) => (
            <button key={chip} type="button" onClick={() => executeCommand(chip)} className="shrink-0 rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] dark:border-white/10 dark:bg-white/[0.04]">
              {chip}
            </button>
          ))}
        </div>
        {(entries.length > 0 || pendingExec) && (
          <button type="button" onClick={toggleDrawer} aria-label={drawerOpen ? 'Collapse output drawer' : 'Expand output drawer'} className="inline-flex items-center gap-1 text-[10px] text-emerald-700">
            {drawerOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}log ({entries.length})
          </button>
        )}
      </div>
      {completionHint && <div className="overflow-x-auto whitespace-nowrap border-b border-slate-200 bg-slate-50 px-3 py-1 text-[11px] text-sky-700">{completionHint}</div>}
      <form onSubmit={handleSubmit} onClick={() => inputRef.current?.focus()} className="flex items-center gap-2 px-3 py-2 text-xs">
        <label htmlFor="cli-prompt-input" className="shrink-0 text-emerald-700">rawinference-cmd@cv:~$</label>
        <input
          id="cli-prompt-input"
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="type 'help' or press Tab..."
          className="min-w-0 flex-1 bg-transparent text-xs focus:outline-none sm:text-sm"
        />
        <button type="submit" className="rounded border border-emerald-500/40 px-2 py-0.5 text-[10px]">↵</button>
      </form>
      <div className="flex items-center justify-between border-t border-slate-200/80 bg-slate-100/80 px-3 py-1 text-[10px] text-slate-500 dark:border-white/10 dark:bg-[#070A0F]">
        <span>#{activeSection} · Tab autocomplete · ↑/↓ history</span>
        <span>fx:{fxEnabled ? 'on' : 'off'} · {isDark ? 'dark' : 'light'} {clock}</span>
      </div>
    </div>
  )
}

export default PromptInput
