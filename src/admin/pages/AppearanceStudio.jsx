import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react'
import { apiRequest } from '../../lib/api'
import { notifyPortfolioUpdated } from '../../lib/liveSync'
import { RADIUS_MAP, THEME_PRESETS } from '../../lib/themeRuntime'
import { AppearanceOptions } from './appearance/AppearanceOptions'
import { LivePreview } from './appearance/LivePreview'
import { PresetPicker } from './appearance/PresetPicker'
import { TokenEditor } from './appearance/TokenEditor'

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
          <PresetPicker
            presets={Object.values(THEME_PRESETS)}
            activePreset={draft.presetName}
            onSelect={applyPreset}
          />
          <TokenEditor
            draft={draft}
            onModeChange={(mode) => setDraft((prev) => ({ ...prev, mode }))}
            onTokenChange={updateToken}
          />
          <AppearanceOptions
            draft={draft}
            onChange={setDraft}
            onMoveSection={moveSection}
            onToggleSection={toggleSection}
          />
        </div>

        <LivePreview draft={draft} radius={previewRadius} cardBorder={cardBorder} />
      </div>
    </div>
  )
}

export default AppearanceStudio
