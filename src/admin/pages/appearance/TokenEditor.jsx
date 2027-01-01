const TOKEN_FIELDS = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'accent', label: 'Accent' },
  { key: 'background', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'text', label: 'Text' },
]

export function TokenEditor({ draft, onModeChange, onTokenChange }) {
  return (
    <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
          Color Tokens ({draft.presetName})
        </h2>
        <div className="inline-flex rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] p-0.5 text-[10px] font-semibold dark:border-white/10 dark:bg-[#0F111A]">
          {['dark', 'light'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onModeChange(mode)}
              className={`cursor-pointer rounded-md px-2.5 py-1 uppercase ${
                draft.mode === mode
                  ? 'bg-[#009688] text-white dark:bg-[#80CBC4] dark:text-[#0F111A]'
                  : 'text-[#607D8B] dark:text-[#8F93A2]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
        Select a swatch to edit its hex color.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TOKEN_FIELDS.map(({ key, label }) => (
          <label key={key} className="block space-y-1 text-[11px]">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">{label}</span>
            <div className="flex items-center gap-2 rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-2 py-1.5 dark:border-white/10 dark:bg-[#0F111A]">
              <input
                type="color"
                value={draft.tokens?.[key] || '#009688'}
                onChange={(event) => onTokenChange(key, event.target.value)}
                className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span>{draft.tokens?.[key]}</span>
            </div>
          </label>
        ))}
      </div>
    </section>
  )
}

export default TokenEditor
