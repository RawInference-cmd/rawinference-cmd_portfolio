import { useEffect, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { apiRequest } from '../../lib/api'

export function ProfileEditor({ mode = 'profile', onChanged }) {
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    let cancelled = false
    apiRequest('/api/admin/profile')
      .then((res) => {
        if (!cancelled) setForm(res.profile)
      })
      .catch((err) => {
        if (!cancelled) setStatus(`[ERR] ${err.message}`)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!form) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#CFD8DC] bg-white p-6 text-xs text-[#607D8B] dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <Loader2 className="h-4 w-4 animate-spin text-[#009688]" />
        Loading profile...
      </div>
    )
  }

  const update = (key, value) => setForm((p) => ({ ...p, [key]: value }))
  const updateSeo = (key, value) =>
    setForm((p) => ({ ...p, seo: { ...(p.seo || {}), [key]: value } }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setStatus('')
    try {
      await apiRequest('/api/admin/profile', { method: 'PUT', body: form })
      setStatus('[ OK ] Saved to SQLite.')
      onChanged?.()
    } catch (err) {
      setStatus(`[ERR] ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]'

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-[#CFD8DC] bg-white p-5 sm:p-6 dark:border-[#82AAFF]/15 dark:bg-[#161925]"
    >
      {mode === 'profile' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-xs">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">Full Name</span>
            <input className={inputClass} value={form.name || ''} onChange={(e) => update('name', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">Brand / Handle</span>
            <input className={inputClass} value={form.handle || ''} onChange={(e) => update('handle', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">Role Headline</span>
            <input className={inputClass} value={form.role || ''} onChange={(e) => update('role', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">Location</span>
            <input className={inputClass} value={form.location || ''} onChange={(e) => update('location', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs sm:col-span-2">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">Availability Status</span>
            <input className={inputClass} value={form.availability || ''} onChange={(e) => update('availability', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs sm:col-span-2">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">Executive Summary</span>
            <textarea rows={3} className={inputClass} value={form.summary || ''} onChange={(e) => update('summary', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">Avatar URL</span>
            <input className={inputClass} value={form.avatarUrl || ''} onChange={(e) => update('avatarUrl', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">Resume / CV URL</span>
            <input className={inputClass} value={form.resumeUrl || ''} onChange={(e) => update('resumeUrl', e.target.value)} placeholder="https://..." />
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-xs">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">Contact Email</span>
            <input className={inputClass} value={form.email || ''} onChange={(e) => update('email', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">GitHub URL</span>
            <input className={inputClass} value={form.github || ''} onChange={(e) => update('github', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs sm:col-span-2">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">SEO Page Title</span>
            <input className={inputClass} value={form.seo?.title || ''} onChange={(e) => updateSeo('title', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs sm:col-span-2">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">SEO Meta Description</span>
            <textarea rows={2} className={inputClass} value={form.seo?.description || ''} onChange={(e) => updateSeo('description', e.target.value)} />
          </label>
          <label className="space-y-1 text-xs sm:col-span-2">
            <span className="text-[#607D8B] dark:text-[#8F93A2]">OpenGraph Image URL</span>
            <input className={inputClass} value={form.seo?.ogImage || ''} onChange={(e) => updateSeo('ogImage', e.target.value)} placeholder="https://..." />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-4 py-2 text-xs font-semibold text-white dark:bg-[#80CBC4] dark:text-[#0F111A]"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
        {status && <span className="text-xs text-[#00897B] dark:text-[#80CBC4]">{status}</span>}
      </div>
    </form>
  )
}

export default ProfileEditor
