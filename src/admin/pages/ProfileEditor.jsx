import { useEffect, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { apiRequest } from '../../lib/api'
import { notifyPortfolioUpdated } from '../../lib/liveSync'
import { FieldHint } from '../components/FieldHint'
import { MediaUploadField } from '../components/MediaUploadField'

export function ProfileEditor({ mode = 'profile', onChanged }) {
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState({ type: '', text: '' })

  useEffect(() => {
    let cancelled = false
    apiRequest('/api/admin/profile')
      .then((res) => {
        if (!cancelled) setForm(res.profile)
      })
      .catch((err) => {
        if (!cancelled) setStatus({ type: 'error', text: err.message || 'Could not load profile.' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!form) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#CFD8DC] bg-white p-6 text-xs text-[#607D8B] dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <Loader2 className="h-4 w-4 animate-spin text-[#009688]" />
        Loading details...
      </div>
    )
  }

  const update = (key, value) => setForm((p) => ({ ...p, [key]: value }))
  const updateSeo = (key, value) =>
    setForm((p) => ({ ...p, seo: { ...(p.seo || {}), [key]: value } }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setStatus({ type: '', text: '' })
    try {
      await apiRequest('/api/admin/profile', { method: 'PUT', body: form })
      setStatus({ type: 'success', text: 'Changes saved successfully.' })
      notifyPortfolioUpdated()
      onChanged?.()
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Could not save changes.' })
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]'

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-[#CFD8DC] bg-white p-5 sm:p-6 dark:border-[#82AAFF]/15 dark:bg-[#161925]"
    >
      {mode === 'profile' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <FieldHint
                label="Full Name"
                required
                hint="Displayed as your main Hero heading and Print CV header."
                example="Rana Sen"
              />
              <input
                className={inputClass}
                value={form.name || ''}
                onChange={(e) => update('name', e.target.value)}
                placeholder="Rana Sen"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <FieldHint
                label="Brand / Handle"
                hint="Short username shown in the terminal prompt bar."
                example="rawinference-cmd"
              />
              <input
                className={inputClass}
                value={form.handle || ''}
                onChange={(e) => update('handle', e.target.value)}
                placeholder="rawinference-cmd"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <FieldHint
                label="Role Headline"
                hint="Your primary title shown right under your name."
                example="Full-Stack & AI Agentic Developer"
              />
              <input
                className={inputClass}
                value={form.role || ''}
                onChange={(e) => update('role', e.target.value)}
                placeholder="Full-Stack & AI Agentic Developer"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <FieldHint
                label="Location"
                hint="City/region shown in your profile metadata and CV."
                example="West Bengal, India"
              />
              <input
                className={inputClass}
                value={form.location || ''}
                onChange={(e) => update('location', e.target.value)}
                placeholder="West Bengal, India"
              />
            </label>
            <label className="block space-y-1 text-xs sm:col-span-2">
              <FieldHint
                label="Availability Status"
                hint="Shown in the status badge at the top of your Hero section."
                example="Open to Full-Stack & AI Agentic Opportunities"
              />
              <input
                className={inputClass}
                value={form.availability || ''}
                onChange={(e) => update('availability', e.target.value)}
                placeholder="Open to opportunities"
              />
            </label>
            <label className="block space-y-1 text-xs sm:col-span-2">
              <FieldHint
                label="About / Summary"
                hint="Short 2–3 sentence bio introducing your experience and focus."
                example="Full-Stack & AI Developer building scalable web apps and agent workflows."
              />
              <textarea
                rows={3}
                className={inputClass}
                value={form.summary || ''}
                onChange={(e) => update('summary', e.target.value)}
                placeholder="Write a brief intro about what you build..."
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-[#CFD8DC] pt-5 sm:grid-cols-2 dark:border-white/10">
            <MediaUploadField
              label="Profile Photo (Avatar)"
              value={form.avatarUrl || ''}
              onChange={(url) => update('avatarUrl', url)}
              accept="image/png,image/jpeg,image/webp,image/gif"
              kind="image"
              hint="Square portrait shown in the Hero frame and Print CV."
              example="portrait.webp (PNG, JPG, WebP, or GIF, max 5 MB)"
              helperText="Upload a square portrait (PNG, JPG, WebP, or GIF, up to 5 MB)."
            />
            <MediaUploadField
              label="Resume / CV (PDF)"
              value={form.resumeUrl || ''}
              onChange={(url) => update('resumeUrl', url)}
              accept="application/pdf"
              kind="pdf"
              hint="Adds a downloadable resume button in your Hero section."
              example="rana-sen-cv.pdf (max 5 MB)"
              helperText="Upload your latest resume PDF for visitors to download."
            />
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <FieldHint
                label="Contact Email"
                hint="Used in the Contact section, CLI email command, and Print CV."
                example="hello@rawinference-cmd.cv"
              />
              <input
                className={inputClass}
                value={form.email || ''}
                onChange={(e) => update('email', e.target.value)}
                placeholder="hello@example.com"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <FieldHint
                label="GitHub Profile Link"
                hint="Full URL to your GitHub profile."
                example="https://github.com/RawInference-cmd"
              />
              <input
                className={inputClass}
                value={form.github || ''}
                onChange={(e) => update('github', e.target.value)}
                placeholder="https://github.com/username"
              />
            </label>
            <label className="block space-y-1 text-xs sm:col-span-2">
              <FieldHint
                label="Page Title (for search & browser tab)"
                hint="Shown in browser tabs, Google search results, and link previews."
                example="Rana Sen — Full-Stack & AI Agentic Developer"
              />
              <input
                className={inputClass}
                value={form.seo?.title || ''}
                onChange={(e) => updateSeo('title', e.target.value)}
                placeholder="Your Name — Role"
              />
            </label>
            <label className="block space-y-1 text-xs sm:col-span-2">
              <FieldHint
                label="Search Description"
                hint="Short 150-character summary shown under the title in search engines."
                example="Portfolio and CV of Rana Sen, building React, Go, and AI agent apps."
              />
              <textarea
                rows={2}
                className={inputClass}
                value={form.seo?.description || ''}
                onChange={(e) => updateSeo('description', e.target.value)}
                placeholder="Brief description for search results and social previews"
              />
            </label>
          </div>

          <div className="border-t border-[#CFD8DC] pt-5 dark:border-white/10">
            <MediaUploadField
              label="Social Share Image (OpenGraph)"
              value={form.seo?.ogImage || ''}
              onChange={(url) => updateSeo('ogImage', url)}
              accept="image/png,image/jpeg,image/webp,image/gif"
              kind="image"
              hint="Card preview shown when sharing your link on LinkedIn, X, or WhatsApp."
              example="og-preview.png (1200×630 recommended)"
              helperText="Preview image shown when your portfolio link is shared on social apps (1200×630 recommended)."
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#00796B] disabled:opacity-60 dark:bg-[#80CBC4] dark:text-[#0F111A]"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
        {status.text && (
          <span
            className={`text-xs ${
              status.type === 'error'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[#00897B] dark:text-[#80CBC4]'
            }`}
          >
            {status.text}
          </span>
        )}
      </div>
    </form>
  )
}

export default ProfileEditor
