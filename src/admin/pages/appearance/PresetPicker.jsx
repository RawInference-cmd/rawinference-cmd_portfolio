export function PresetPicker({ presets, activePreset, onSelect }) {
  return (
    <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
      <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
        Theme Presets
      </h2>
      <p className="mt-1 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
        Choose a starting palette, then customize colors and publish your changes.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {presets.map((preset) => (
          <button
            key={preset.presetName}
            type="button"
            onClick={() => onSelect(preset.presetName)}
            className={`cursor-pointer rounded-lg border p-3 text-left text-xs transition ${
              activePreset === preset.presetName
                ? 'border-[#009688] ring-2 ring-[#009688]/25'
                : 'border-[#CFD8DC] hover:border-[#009688]/50 dark:border-white/10'
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-1">
              <div className="flex gap-1">
                {['background', 'primary', 'secondary', 'accent'].map((token) => (
                  <span
                    key={token}
                    className="h-3 w-3 rounded-full border border-black/10"
                    style={{ backgroundColor: preset.tokens[token] }}
                  />
                ))}
              </div>
              <span className="text-[9px] font-semibold uppercase">{preset.mode}</span>
            </div>
            <span className="font-semibold">{preset.presetName}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default PresetPicker
