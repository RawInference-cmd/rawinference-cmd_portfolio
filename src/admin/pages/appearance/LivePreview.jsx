export function LivePreview({ draft, radius, cardBorder }) {
  return (
    <aside className="xl:sticky xl:top-6 xl:self-start">
      <div className="rounded-xl border border-[#CFD8DC] bg-white p-4 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
          Live Preview ({draft.layoutVariant})
        </p>
        <div
          className="space-y-3 border border-black/10 p-4 transition-all"
          style={{
            backgroundColor: draft.tokens?.background,
            color: draft.tokens?.text,
            borderRadius: radius,
            fontSize: `${Number(draft.typography?.baseScale || 1) * 12}px`,
          }}
        >
          <div
            className="flex items-center justify-between border border-black/10 px-3 py-2"
            style={{ backgroundColor: draft.tokens?.surface, borderRadius: radius, boxShadow: cardBorder }}
          >
            <span className="font-bold" style={{ color: draft.tokens?.primary }}>
              &gt;_ rawinference-cmd
            </span>
            <span
              className="px-2 py-0.5 text-[9px] font-semibold text-white"
              style={{ backgroundColor: draft.tokens?.secondary, borderRadius: radius }}
            >
              {draft.mode.toUpperCase()}
            </span>
          </div>
          <div
            className="space-y-2 border border-black/10 p-3.5"
            style={{ backgroundColor: draft.tokens?.surface, borderRadius: radius, boxShadow: cardBorder }}
          >
            <p className="text-[10px] font-semibold" style={{ color: draft.tokens?.accent }}>
              $ neofetch --profile
            </p>
            <h3 className="text-base font-bold">Rana Sen</h3>
            <p className="text-[11px] opacity-80">Full-Stack &amp; AI Agentic Developer</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {draft.sections.filter((section) => section.visible).map((section) => (
                <span
                  key={section.id}
                  className="border border-current/20 px-1.5 py-0.5 text-[9px]"
                  style={{ color: draft.tokens?.primary, borderRadius: radius }}
                >
                  {section.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default LivePreview
