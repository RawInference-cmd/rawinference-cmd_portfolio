import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react'
import { FONT_OPTIONS } from '../../../lib/themeRuntime'
import { FieldHint } from '../../components/FieldHint'

export function AppearanceOptions({ draft, onChange, onMoveSection, onToggleSection }) {
  return (
    <>
      <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
          Typography &amp; Layout Style
        </h2>
        <p className="mt-1 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
          Choose fonts, corner roundness, card appearance, and page layout.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <FieldHint label="Heading Font" hint="Font family used for section headers and titles." example="JetBrains Mono" />
            <select
              value={draft.typography?.headingFont || 'JetBrains Mono'}
              onChange={(e) => onChange((p) => ({ ...p, typography: { ...p.typography, headingFont: e.target.value } }))}
              className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
            >
              {FONT_OPTIONS.map((font) => <option key={font.label} value={font.label}>{font.label}</option>)}
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <FieldHint label="Body Font" hint="Font family used for descriptions and terminal output." example="JetBrains Mono" />
            <select
              value={draft.typography?.bodyFont || 'JetBrains Mono'}
              onChange={(e) => onChange((p) => ({ ...p, typography: { ...p.typography, bodyFont: e.target.value } }))}
              className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
            >
              {FONT_OPTIONS.map((font) => <option key={font.label} value={font.label}>{font.label}</option>)}
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <FieldHint label="Border Radius" hint="Controls corner roundness across cards and buttons." example="Rounded (10px)" />
            <select
              value={draft.ui?.radius || 'rounded'}
              onChange={(e) => onChange((p) => ({ ...p, ui: { ...p.ui, radius: e.target.value } }))}
              className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
            >
              <option value="sharp">Sharp (2px)</option>
              <option value="rounded">Rounded (10px)</option>
              <option value="pill">Pill (20px)</option>
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <FieldHint label="Card Style" hint="Visual treatment for portfolio cards and modals." example="Bordered" />
            <select
              value={draft.ui?.cardStyle || 'bordered'}
              onChange={(e) => onChange((p) => ({ ...p, ui: { ...p.ui, cardStyle: e.target.value } }))}
              className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
            >
              <option value="bordered">Bordered</option>
              <option value="glass">Glassmorphism</option>
              <option value="elevated">Elevated Shadow</option>
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <FieldHint label="Layout Variant" hint="Switches overall page presentation style." example="Terminal CLI" />
            <select
              value={draft.layoutVariant || 'terminal'}
              onChange={(e) => onChange((p) => ({ ...p, layoutVariant: e.target.value }))}
              className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
            >
              <option value="terminal">Terminal CLI</option>
              <option value="bento">Bento Grid</option>
              <option value="split">Split CV</option>
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <FieldHint
              label={`Font Scale (${Number(draft.typography?.baseScale || 1).toFixed(2)}x)`}
              hint="Adjusts base text size across the live preview and public site."
              example="1.0 = normal, 1.1 = larger"
            />
            <input
              type="range"
              min="0.9"
              max="1.15"
              step="0.05"
              value={draft.typography?.baseScale || 1}
              onChange={(e) => onChange((p) => ({ ...p, typography: { ...p.typography, baseScale: Number(e.target.value) } }))}
              className="w-full accent-[#009688]"
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
          Section Order &amp; Visibility
        </h2>
        <p className="mt-1 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
          Use the up/down arrows to reorder homepage sections, or click the eye icon to hide a section without deleting its content.
        </p>
        <ul className="mt-3 space-y-2">
          {draft.sections.map((section, index) => (
            <li key={section.id} className="flex items-center justify-between rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/10 dark:bg-[#0F111A]">
              <span className={section.visible ? 'font-medium' : 'line-through opacity-50'}>
                {index + 1}. {section.label}
              </span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => onMoveSection(index, -1)} disabled={index === 0} aria-label={`Move ${section.label} up`} className="cursor-pointer rounded border border-[#CFD8DC] p-1 disabled:opacity-30 dark:border-white/10">
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button type="button" onClick={() => onMoveSection(index, 1)} disabled={index === draft.sections.length - 1} aria-label={`Move ${section.label} down`} className="cursor-pointer rounded border border-[#CFD8DC] p-1 disabled:opacity-30 dark:border-white/10">
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button type="button" onClick={() => onToggleSection(section.id)} aria-label={`Toggle ${section.label} visibility`} className="cursor-pointer rounded border border-[#CFD8DC] p-1 dark:border-white/10">
                  {section.visible ? <Eye className="h-3 w-3 text-[#00897B]" /> : <EyeOff className="h-3 w-3 opacity-50" />}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default AppearanceOptions
