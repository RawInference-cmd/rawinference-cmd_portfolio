import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react'
import { apiRequest } from '../../lib/api'
import { notifyPortfolioUpdated } from '../../lib/liveSync'
import { FONT_OPTIONS, RADIUS_MAP, THEME_PRESETS } from '../../lib/themeRuntime'
import { FieldHint } from '../components/FieldHint'

const TOKEN_FIELDS = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'accent', label: 'Accent' },
  { key: 'background', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'text', label: 'Text' },
]

export function AppearanceStudio() {
  const [draft, setDraft] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    let cancelled = false
    apiRequest('/api/admin/theme/draft')
      .then((res) => {
        if (!cancelled) setDraft(res.draft)
      })
      .catch((err) => {
        if (!cancelled) setStatus(err.message || 'Could not load theme settings.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading || !draft) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#CFD8DC] bg-white p-6 text-xs text-[#607D8B] dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <Loader2 className="h-4 w-4 animate-spin text-[#009688]" />
        Loading Appearance Studio...
      </div>
    )
  }

  const applyPreset = (name) => {
    const preset = THEME_PRESETS[name]
    if (!preset) return
    setDraft((prev) => ({
      ...prev,
      presetName: preset.presetName,
      mode: preset.mode,
      tokens: { ...preset.tokens },
    }))
    setStatus(`Previewing "${name}". Click Publish Changes to make it live.`)
  }

  const updateToken = (key, value) => {
    setDraft((prev) => ({
      ...prev,
      presetName: 'Custom',
      tokens: { ...prev.tokens, [key]: value },
    }))
  }

  const moveSection = (index, direction) => {
    setDraft((prev) => {
      const next = [...prev.sections]
      const target = index + direction
      if (target < 0 || target >= next.length) return prev
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return {
        ...prev,
        sections: next.map((s, idx) => ({ ...s, order: idx })),
      }
    })
  }

  const toggleSection = (id) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)),
    }))
  }

  const handleSaveDraft = async () => {
    setSaving(true)
    setStatus('')
    try {
      const res = await apiRequest('/api/admin/theme/draft', { method: 'PUT', body: draft })
      setDraft(res.draft)
      setStatus('Draft saved. Visitors will see it once you click Publish Changes.')
    } catch (err) {
      setStatus(err.message || 'Could not save draft.')
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async () => {
    setSaving(true)
    setStatus('')
    try {
      await apiRequest('/api/admin/theme/draft', { method: 'PUT', body: draft })
      await apiRequest('/api/admin/theme/publish', { method: 'POST' })
      notifyPortfolioUpdated()
      setStatus('Published! Your live portfolio now uses this theme.')
    } catch (err) {
      setStatus(err.message || 'Could not publish changes.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setSaving(true)
    setStatus('')
    try {
      const res = await apiRequest('/api/admin/theme/reset', { method: 'POST' })
      setDraft(res.draft)
      notifyPortfolioUpdated()
      setStatus('Theme reset to the default Material Ocean Dark look.')
    } catch (err) {
      setStatus(err.message || 'Could not reset theme.')
    } finally {
      setSaving(false)
    }
  }

  const previewRadius = RADIUS_MAP[draft.ui?.radius] || '10px'
  const cardBorder =
    draft.ui?.cardStyle === 'elevated'
      ? '0 8px 24px rgba(0,0,0,0.14)'
      : draft.ui?.cardStyle === 'glass'
        ? 'inset 0 0 0 1px rgba(255,255,255,0.22)'
        : 'none'

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CFD8DC] bg-white p-4 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveDraft}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CFD8DC] px-3 py-2 text-xs font-medium transition hover:border-[#009688] dark:border-white/15"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#00796B] dark:bg-[#80CBC4] dark:text-[#0F111A]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Publish Changes</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Default</span>
          </button>
        </div>

        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-[#1E88E5] hover:underline dark:text-[#82AAFF]"
        >
          <span>Open Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {status && (
        <p className="inline-flex items-center gap-2 rounded-lg border border-[#A5D6A7] bg-[#E8F5E9] px-3 py-2 text-xs text-[#2E7D32] dark:border-[#C3E88D]/30 dark:bg-[#C3E88D]/10 dark:text-[#C3E88D]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{status}</span>
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Controls Column */}
        <div className="space-y-5">
          {/* Presets */}
          <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
              Theme Presets
            </h2>
            <p className="mt-1 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
              Pick a starting palette (e.g. <code>Material Ocean Dark</code> or <code>Material Lighter</code>), then fine-tune colors below. Click <strong>Publish Changes</strong> to update the live site.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {Object.values(THEME_PRESETS).map((preset) => {
                const active = draft.presetName === preset.presetName
                return (
                  <button
                    key={preset.presetName}
                    type="button"
                    onClick={() => applyPreset(preset.presetName)}
                    className={`cursor-pointer rounded-lg border p-3 text-left text-xs transition ${
                      active
                        ? 'border-[#009688] ring-2 ring-[#009688]/25'
                        : 'border-[#CFD8DC] hover:border-[#009688]/50 dark:border-white/10'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-1">
                      <div className="flex gap-1">
                        <span
                          className="h-3 w-3 rounded-full border border-black/10"
                          style={{ backgroundColor: preset.tokens.background }}
                        />
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: preset.tokens.primary }}
                        />
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: preset.tokens.secondary }}
                        />
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: preset.tokens.accent }}
                        />
                      </div>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase ${
                          preset.mode === 'dark'
                            ? 'bg-slate-900 text-slate-100 dark:bg-white/15 dark:text-[#80CBC4]'
                            : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-400/15 dark:text-amber-300'
                        }`}
                      >
                        {preset.mode}
                      </span>
                    </div>
                    <span className="font-semibold">{preset.presetName}</span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Color Tokens */}
          <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
                Color Tokens ({draft.presetName})
              </h2>
              <div className="inline-flex rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] p-0.5 text-[10px] font-semibold dark:border-white/10 dark:bg-[#0F111A]">
                {['dark', 'light'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, mode: m }))}
                    className={`cursor-pointer rounded-md px-2.5 py-1 uppercase transition ${
                      draft.mode === m
                        ? 'bg-[#009688] text-white dark:bg-[#80CBC4] dark:text-[#0F111A]'
                        : 'text-[#607D8B] hover:text-[#37474F] dark:text-[#8F93A2] dark:hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-1 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
              Toggle <strong>Dark / Light</strong> mode and click any swatch to customize hex values (e.g. Primary <code>#80CBC4</code> for dark or <code>#009688</code> for light).
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {TOKEN_FIELDS.map(({ key, label }) => (
                <label key={key} className="block space-y-1 text-[11px]">
                  <span className="text-[#607D8B] dark:text-[#8F93A2]">{label}</span>
                  <div className="flex items-center gap-2 rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-2 py-1.5 dark:border-white/10 dark:bg-[#0F111A]">
                    <input
                      type="color"
                      value={draft.tokens?.[key] || '#009688'}
                      onChange={(e) => updateToken(key, e.target.value)}
                      className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="text-[11px]">{draft.tokens?.[key]}</span>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Typography & UI Style */}
          <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
              Typography &amp; Layout Style
            </h2>
            <p className="mt-1 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
              Choose fonts, corner roundness, card appearance, and page layout.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                <FieldHint
                  label="Heading Font"
                  hint="Font family used for section headers and titles."
                  example="JetBrains Mono"
                />
                <select
                  value={draft.typography?.headingFont || 'JetBrains Mono'}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      typography: { ...p.typography, headingFont: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.label} value={f.label}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs">
                <FieldHint
                  label="Body Font"
                  hint="Font family used for descriptions and terminal output."
                  example="JetBrains Mono"
                />
                <select
                  value={draft.typography?.bodyFont || 'JetBrains Mono'}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      typography: { ...p.typography, bodyFont: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.label} value={f.label}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs">
                <FieldHint
                  label="Border Radius"
                  hint="Controls corner roundness across cards and buttons."
                  example="Rounded (10px)"
                />
                <select
                  value={draft.ui?.radius || 'rounded'}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, ui: { ...p.ui, radius: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
                >
                  <option value="sharp">Sharp (2px)</option>
                  <option value="rounded">Rounded (10px)</option>
                  <option value="pill">Pill (20px)</option>
                </select>
              </label>

              <label className="block space-y-1 text-xs">
                <FieldHint
                  label="Card Style"
                  hint="Visual treatment for portfolio cards and modals."
                  example="Bordered"
                />
                <select
                  value={draft.ui?.cardStyle || 'bordered'}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, ui: { ...p.ui, cardStyle: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
                >
                  <option value="bordered">Bordered</option>
                  <option value="glass">Glassmorphism</option>
                  <option value="elevated">Elevated Shadow</option>
                </select>
              </label>

              <label className="block space-y-1 text-xs">
                <FieldHint
                  label="Layout Variant"
                  hint="Switches overall page presentation style."
                  example="Terminal CLI"
                />
                <select
                  value={draft.layoutVariant || 'terminal'}
                  onChange={(e) => setDraft((p) => ({ ...p, layoutVariant: e.target.value }))}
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
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      typography: { ...p.typography, baseScale: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#009688]"
                />
              </label>
            </div>
          </section>

          {/* Section Order & Visibility */}
          <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
              Section Order &amp; Visibility
            </h2>
            <p className="mt-1 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
              Use the up/down arrows to reorder homepage sections, or click the eye icon to hide a section without deleting its content.
            </p>
            <ul className="mt-3 space-y-2">
              {draft.sections.map((section, idx) => (
                <li
                  key={section.id}
                  className="flex items-center justify-between rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/10 dark:bg-[#0F111A]"
                >
                  <span className={section.visible ? 'font-medium' : 'line-through opacity-50'}>
                    {idx + 1}. {section.label}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${section.label} up`}
                      className="cursor-pointer rounded border border-[#CFD8DC] p-1 disabled:opacity-30 dark:border-white/10"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === draft.sections.length - 1}
                      aria-label={`Move ${section.label} down`}
                      className="cursor-pointer rounded border border-[#CFD8DC] p-1 disabled:opacity-30 dark:border-white/10"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSection(section.id)}
                      aria-label={`Toggle ${section.label} visibility`}
                      className="cursor-pointer rounded border border-[#CFD8DC] p-1 dark:border-white/10"
                    >
                      {section.visible ? (
                        <Eye className="h-3 w-3 text-[#00897B]" />
                      ) : (
                        <EyeOff className="h-3 w-3 opacity-50" />
                      )}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Real-Time Live Preview Pane */}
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
                borderRadius: previewRadius,
                fontSize: `${Number(draft.typography?.baseScale || 1) * 12}px`,
              }}
            >
              <div
                className="flex items-center justify-between border border-black/10 px-3 py-2"
                style={{
                  backgroundColor: draft.tokens?.surface,
                  borderRadius: previewRadius,
                  boxShadow: cardBorder,
                }}
              >
                <span className="font-bold" style={{ color: draft.tokens?.primary }}>
                  &gt;_ rawinference-cmd
                </span>
                <span
                  className="px-2 py-0.5 text-[9px] font-semibold text-white"
                  style={{
                    backgroundColor: draft.tokens?.secondary,
                    borderRadius: previewRadius,
                  }}
                >
                  {draft.mode.toUpperCase()}
                </span>
              </div>

              <div
                className="space-y-2 border border-black/10 p-3.5"
                style={{
                  backgroundColor: draft.tokens?.surface,
                  borderRadius: previewRadius,
                  boxShadow: cardBorder,
                }}
              >
                <p className="text-[10px] font-semibold" style={{ color: draft.tokens?.accent }}>
                  $ neofetch --profile
                </p>
                <h3 className="text-base font-bold">Rana Sen</h3>
                <p className="text-[11px] opacity-80">
                  Full-Stack &amp; AI Agentic Developer
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {draft.sections
                    .filter((s) => s.visible)
                    .map((s) => (
                      <span
                        key={s.id}
                        className="border border-current/20 px-1.5 py-0.5 text-[9px]"
                        style={{
                          color: draft.tokens?.primary,
                          borderRadius: previewRadius,
                        }}
                      >
                        {s.label}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default AppearanceStudio
