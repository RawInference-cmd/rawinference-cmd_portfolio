import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  History,
  Loader2,
  RefreshCw,
  Save,
  X,
  XCircle,
} from 'lucide-react'
import { apiRequest } from '../../lib/api'
import { notifyPortfolioUpdated } from '../../lib/liveSync'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ManualImportPanel } from './sync/ManualImportPanel'
import { ProviderCard } from './sync/ProviderCard'
import { SyncPreviewTable } from './sync/SyncPreviewTable'

const PLATFORM_LABELS = {
  credly: 'Credly',
  gcp: 'Google Cloud Skills Boost',
  gdev: 'Google Developer Profile',
  linkedin: 'LinkedIn',
}

const PLATFORM_HINTS = {
  credly: {
    hint: 'Public Credly profile URL (fetches your verified badges JSON feed automatically).',
    example: 'https://www.credly.com/users/vfxrana',
  },
  gcp: {
    hint: 'Public Google Cloud Skills Boost / skills.google profile URL.',
    example: 'https://www.skills.google/public_profiles/0953bf9a-7ea8-424d-b8ea-1156797677bc',
  },
  gdev: {
    hint: 'Public Google Developer Profile link (uses local headless Chrome/Edge fallback if JS-rendered).',
    example: 'https://g.dev/vfxrana',
  },
  linkedin: {
    hint: 'Your public LinkedIn URL for reference (use the importer below for badges & roles).',
    example: 'https://www.linkedin.com/in/your-handle',
  },
}

const INPUT_CLASS =
  'w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]'

function sourceMessageClass(status) {
  if (status === 'ok') return 'text-[#00897B] dark:text-[#80CBC4]'
  if (status === 'partial') return 'text-amber-700 dark:text-amber-300'
  if (status === 'error') return 'text-rose-600 dark:text-rose-400'
  return 'text-[#607D8B] dark:text-[#8F93A2]'
}

export function SyncHub({ onChanged }) {
  const [sources, setSources] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [logs, setLogs] = useState([])
  const [syncing, setSyncing] = useState(false)
  const [syncMode, setSyncMode] = useState('skip')
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false)
  const [clearingHistory, setClearingHistory] = useState(false)
  const [bulkBusy, setBulkBusy] = useState(false)
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [banner, setBanner] = useState(null)
  const [editing, setEditing] = useState(null)

  const refresh = useCallback(async () => {
    const [srcRes, sugRes, logRes] = await Promise.all([
      apiRequest('/api/admin/sync/sources'),
      apiRequest('/api/admin/suggestions?status=pending'),
      apiRequest('/api/admin/sync/logs'),
    ])
    setSources(srcRes.sources || [])
    const nextSuggestions = sugRes.items || []
    setSuggestions(nextSuggestions)
    const validIds = new Set(nextSuggestions.map((item) => item.id))
    setSelectedIds((prev) => {
      if (prev.size === 0) return prev
      const next = new Set()
      prev.forEach((id) => {
        if (validIds.has(id)) next.add(id)
      })
      return next
    })
    setLogs(logRes.logs || [])
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/admin/sync/sources'),
      apiRequest('/api/admin/suggestions?status=pending'),
      apiRequest('/api/admin/sync/logs'),
    ])
      .then(([srcRes, sugRes, logRes]) => {
        if (!active) return
        setSources(srcRes.sources || [])
        setSuggestions(sugRes.items || [])
        setLogs(logRes.logs || [])
      })
      .catch((err) => {
        if (active) {
          setBanner({ type: 'error', title: err.message || 'Could not load sync data.', details: [] })
        }
      })
    return () => {
      active = false
    }
  }, [])

  const handleSaveSources = async () => {
    setBanner(null)
    try {
      await apiRequest('/api/admin/sync/sources', { method: 'PUT', body: { sources } })
      setBanner({ type: 'success', title: 'Source URLs saved.', details: [] })
    } catch (err) {
      setBanner({ type: 'error', title: err.message || 'Could not save source URLs.', details: [] })
    }
  }

  const handleSyncAll = async (platform = 'all', modeOverride) => {
    const modeToUse = modeOverride || syncMode
    setSyncing(true)
    setBanner(null)
    try {
      await apiRequest('/api/admin/sync/sources', { method: 'PUT', body: { sources } })
      const res = await apiRequest('/api/admin/sync/run', {
        method: 'POST',
        body: { platform, mode: modeToUse },
      })
      const summary = Array.isArray(res.summary) ? res.summary : []
      const newCount = summary.reduce((sum, s) => sum + (s.newCount || 0), 0)
      const overwriteCount = summary.reduce((sum, s) => sum + (s.overwriteCount || 0), 0)
      const reimportedCount = summary.reduce((sum, s) => sum + (s.reimportedCount || 0), 0)
      const duplicateCount = summary.reduce((sum, s) => sum + (s.duplicateCount || 0), 0)
      const failed = summary.filter((s) => s.status === 'error')
      const partial = summary.filter((s) => s.status === 'partial')

      const countParts = [`${newCount} new`]
      if (overwriteCount > 0) countParts.push(`${overwriteCount} overwrite`)
      if (reimportedCount > 0) countParts.push(`${reimportedCount} re-staged deleted`)
      countParts.push(`${duplicateCount} skipped`)
      const countsLabel = countParts.join(', ')

      if (failed.length > 0 && failed.length === summary.length) {
        setBanner({
          type: 'error',
          title: `Sync failed for ${failed.length} platform${failed.length === 1 ? '' : 's'}.`,
          details: failed.map(
            (s) => `${PLATFORM_LABELS[s.platform] || s.platform}: ${s.message || 'Unknown error'}`
          ),
        })
      } else if (failed.length > 0 || partial.length > 0) {
        const issues = [...failed, ...partial]
        setBanner({
          type: 'warning',
          title: `Sync finished with warnings (${countsLabel}).`,
          details: issues.map(
            (s) => `${PLATFORM_LABELS[s.platform] || s.platform}: ${s.message || s.status}`
          ),
        })
      } else {
        setBanner({
          type: 'success',
          title: `Sync complete — ${countsLabel}.`,
          details: [],
        })
      }

      await refresh()
      onChanged?.()
    } catch (err) {
      setBanner({ type: 'error', title: err.message || 'Sync request failed.', details: [] })
    } finally {
      setSyncing(false)
    }
  }

  const handleClearHistory = async () => {
    setClearingHistory(true)
    setBanner(null)
    try {
      const res = await apiRequest('/api/admin/sync/clear-history', { method: 'POST' })
      const cleared = res?.cleared ?? 0
      setClearConfirmOpen(false)
      setBanner({
        type: 'success',
        title: `Cleared ${cleared} approved/dismissed history record(s). Live certificates and pending queue are untouched.`,
        details: [],
      })
      await refresh()
      onChanged?.()
    } catch (err) {
      setClearConfirmOpen(false)
      setBanner({
        type: 'error',
        title: err.data?.error || err.message || 'Could not clear sync history.',
        details: [],
      })
    } finally {
      setClearingHistory(false)
    }
  }

  const handleApprove = async (item, payload) => {
    if (bulkBusy) return
    setBulkBusy(true)
    try {
      await apiRequest(`/api/admin/suggestions/${item.id}/approve`, {
        method: 'POST',
        body: payload ? { payload } : {},
      })
      setEditing(null)
      notifyPortfolioUpdated()
      await refresh()
      onChanged?.()
    } catch (err) {
      setBanner({
        type: 'error',
        title: err.data?.error || err.message || 'Could not approve suggestion.',
        details: [],
      })
    } finally {
      setBulkBusy(false)
    }
  }

  const handleDismiss = async (id) => {
    if (bulkBusy) return
    setBulkBusy(true)
    try {
      await apiRequest(`/api/admin/suggestions/${id}/dismiss`, { method: 'POST' })
      await refresh()
      onChanged?.()
    } catch (err) {
      setBanner({ type: 'error', title: err.message || 'Could not dismiss suggestion.', details: [] })
    } finally {
      setBulkBusy(false)
    }
  }

  const handleApproveAll = async () => {
    if (bulkBusy) return
    setBulkBusy(true)
    try {
      const res = await apiRequest('/api/admin/suggestions/approve-all', { method: 'POST' })
      notifyPortfolioUpdated()
      setBanner({
        type: 'success',
        title: `Approved ${res.approvedCount} new badge(s).`,
        details: [],
      })
      await refresh()
      onChanged?.()
    } catch (err) {
      setBanner({
        type: 'error',
        title: err.data?.error || err.message || 'Could not approve badges.',
        details: [],
      })
    } finally {
      setBulkBusy(false)
    }
  }

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const allSelected = suggestions.length > 0 && selectedIds.size === suggestions.length

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(suggestions.map((item) => item.id)))
    }
  }

  const handleBulkAction = async (action) => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    setBulkBusy(true)
    setBanner(null)
    try {
      const res = await apiRequest('/api/admin/suggestions/bulk', {
        method: 'POST',
        body: { action, ids },
      })
      const affected = res?.affected ?? ids.length
      setSelectedIds(new Set())
      if (action === 'approve') {
        notifyPortfolioUpdated()
      }
      setBanner({
        type: 'success',
        title:
          action === 'approve'
            ? `Approved ${affected} selected suggestion(s).`
            : `Dismissed ${affected} selected suggestion(s).`,
        details: [],
      })
      await refresh()
      onChanged?.()
    } catch (err) {
      setBanner({
        type: 'error',
        title: err.data?.error || err.message || `Could not ${action} selected suggestions.`,
        details: [],
      })
    } finally {
      setBulkBusy(false)
    }
  }

  const updateEditingField = (key, value) => {
    setEditing((prev) => ({
      ...prev,
      payload: { ...prev.payload, [key]: value },
    }))
  }

  const bannerStyles =
    banner?.type === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'
      : banner?.type === 'warning'
        ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200'
        : 'border-[#A5D6A7] bg-[#E8F5E9] text-[#2E7D32] dark:border-[#C3E88D]/30 dark:bg-[#C3E88D]/10 dark:text-[#C3E88D]'

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CFD8DC] bg-white p-4 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncing}
            onClick={() => handleSyncAll('all')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#00796B] disabled:opacity-60 dark:bg-[#80CBC4] dark:text-[#0F111A]"
          >
            {syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            <span>Sync All Profiles Now</span>
          </button>
          <select
            aria-label="Sync mode"
            value={syncMode}
            onChange={(e) => setSyncMode(e.target.value)}
            disabled={syncing}
            className="rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-2.5 py-2 text-xs focus:border-[#009688] focus:outline-none disabled:opacity-60 dark:border-white/15 dark:bg-[#0F111A]"
          >
            <option value="skip">Skip already synced (default)</option>
            <option value="reimport_deleted">Re-stage / Overwrite live &amp; deleted</option>
            <option value="force_all">Force Overwrite all (incl. dismissed)</option>
          </select>
          <button
            type="button"
            disabled={syncing}
            onClick={handleSaveSources}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CFD8DC] px-3 py-2 text-xs transition hover:border-[#009688] disabled:opacity-60 dark:border-white/15"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save URLs</span>
          </button>
          <button
            type="button"
            disabled={syncing || clearingHistory}
            onClick={() => setClearConfirmOpen(true)}
            title="Removes approved/dismissed history records; keeps live certificates & pending queue intact."
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CFD8DC] px-3 py-2 text-xs text-[#607D8B] transition hover:border-amber-400 hover:text-amber-700 disabled:opacity-60 dark:border-white/15 dark:text-[#8F93A2] dark:hover:text-amber-300"
          >
            <History className="h-3.5 w-3.5" />
            <span>Clear Sync History</span>
          </button>
        </div>

        {suggestions.some((s) => s.itemType === 'certificate') && (
          <button
            type="button"
            disabled={syncing || bulkBusy}
            onClick={handleApproveAll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#A5D6A7] bg-[#E8F5E9] px-3 py-2 text-xs font-semibold text-[#2E7D32] disabled:opacity-60 dark:border-[#C3E88D]/30 dark:bg-[#C3E88D]/15 dark:text-[#C3E88D]"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Approve All New Badges</span>
          </button>
        )}
      </div>

      <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
        <strong>Sync Mode:</strong> <em>Skip already synced</em> only stages new items or deleted earlier badges ·{' '}
        <em>Re-stage / Overwrite</em> queues updates for existing live items ·{' '}
        <em>Force Overwrite all</em> re-imports dismissed items too.{' '}
        <strong>Clear Sync History</strong> only clears approved/dismissed logs (never deletes live certificates).
      </p>

      {/* Syncing Progress Hint */}
      {syncing && (
        <div className="flex items-center gap-2 rounded-lg border border-[#80CBC4]/50 bg-[#E0F2F1] px-3.5 py-2.5 text-xs text-[#00695C] dark:border-[#80CBC4]/30 dark:bg-[#80CBC4]/10 dark:text-[#80CBC4]">
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
          <span>Syncing profiles… (Credly &amp; Google Skills can take up to 35 seconds)</span>
        </div>
      )}

      {/* Accurate Sync Status Banner */}
      {banner && (
        <div className={`space-y-1.5 rounded-lg border px-3.5 py-2.5 text-xs ${bannerStyles}`}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              {banner.type === 'error' ? (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : banner.type === 'warning' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span className="font-semibold">{banner.title}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss message"
              className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {banner.details?.length > 0 && (
            <ul className="ml-6 list-disc space-y-0.5 text-[11px] opacity-90">
              {banner.details.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Source URLs */}
      <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
          Public Profile Sources
        </h2>
        <div className="mt-3 space-y-3">
          {sources.map((src, idx) => {
            const meta = PLATFORM_HINTS[src.platform] || {
              hint: `Public ${src.platform} profile URL.`,
              example: 'https://...',
            }
            return (
              <ProviderCard
                key={src.platform}
                source={src}
                label={PLATFORM_LABELS[src.platform] || src.platform}
                hint={meta.hint}
                example={meta.example}
                disabled={syncing}
                onChange={(profileUrl) => {
                  const next = [...sources]
                  next[idx] = { ...src, profileUrl }
                  setSources(next)
                }}
                onSync={handleSyncAll}
              />
            )
          })}
        </div>
      </section>

      <ManualImportPanel
        onImported={async () => {
          await refresh()
          onChanged?.()
        }}
      />

      <SyncPreviewTable
        suggestions={suggestions}
        selectedIds={selectedIds}
        allSelected={allSelected}
        bulkBusy={bulkBusy}
        syncing={syncing}
        onSelect={toggleSelect}
        onSelectAll={toggleSelectAll}
        onBulkAction={handleBulkAction}
        onApprove={handleApprove}
        onEdit={(item) => setEditing({ item, payload: { ...item.payload } })}
        onDismiss={handleDismiss}
      />

      {/* Full Edit Before Approve Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setEditing(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#CFD8DC] bg-white shadow-2xl dark:border-[#82AAFF]/25 dark:bg-[#161925]"
          >
            <div className="flex items-center justify-between border-b border-[#CFD8DC] px-5 py-3.5 dark:border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider">
                Edit {editing.item.itemType} Before Adding
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded p-1 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto p-5 text-xs">
              {editing.item.itemType === 'experience' ? (
                <>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Role</span>
                    <input
                      type="text"
                      value={editing.payload.role || ''}
                      onChange={(e) => updateEditingField('role', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Organization</span>
                    <input
                      type="text"
                      value={editing.payload.organization || ''}
                      onChange={(e) => updateEditingField('organization', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Period</span>
                      <input
                        type="text"
                        value={editing.payload.period || ''}
                        onChange={(e) => updateEditingField('period', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Location</span>
                      <input
                        type="text"
                        value={editing.payload.location || ''}
                        onChange={(e) => updateEditingField('location', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </label>
                  </div>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Summary</span>
                    <textarea
                      rows={3}
                      value={editing.payload.summary || ''}
                      onChange={(e) => updateEditingField('summary', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                </>
              ) : editing.item.itemType === 'skill' ? (
                <>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Skill Name</span>
                    <input
                      type="text"
                      value={editing.payload.name || ''}
                      onChange={(e) => updateEditingField('name', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Category</span>
                    <select
                      value={editing.payload.categoryId || 'frontend'}
                      onChange={(e) => updateEditingField('categoryId', e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="frontend">Frontend &amp; UI</option>
                      <option value="backend-db">Backend &amp; Databases</option>
                      <option value="ai-agents">AI &amp; Agentic Workflows</option>
                      <option value="cloud-devops">Cloud &amp; DevOps</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Proficiency Level</span>
                    <select
                      value={editing.payload.level || 'Proficient'}
                      onChange={(e) => updateEditingField('level', e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="Advanced">Advanced</option>
                      <option value="Proficient">Proficient</option>
                      <option value="Working">Working Knowledge</option>
                    </select>
                  </label>
                </>
              ) : (
                <>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Title</span>
                    <input
                      type="text"
                      value={editing.payload.title || ''}
                      onChange={(e) => updateEditingField('title', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Issuer</span>
                      <input
                        type="text"
                        value={editing.payload.issuer || ''}
                        onChange={(e) => updateEditingField('issuer', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Category</span>
                      <input
                        type="text"
                        value={editing.payload.category || ''}
                        onChange={(e) => updateEditingField('category', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Badge Label</span>
                      <input
                        type="text"
                        value={editing.payload.badgeText || ''}
                        onChange={(e) => updateEditingField('badgeText', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Issue Date</span>
                      <input
                        type="text"
                        value={editing.payload.issueDate || ''}
                        onChange={(e) => updateEditingField('issueDate', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </label>
                  </div>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Verification URL</span>
                    <input
                      type="url"
                      value={editing.payload.verifyUrl || ''}
                      onChange={(e) => updateEditingField('verifyUrl', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Badge Image URL</span>
                    <input
                      type="url"
                      value={editing.payload.imageUrl || ''}
                      onChange={(e) => updateEditingField('imageUrl', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">Summary</span>
                    <textarea
                      rows={3}
                      value={editing.payload.summary || ''}
                      onChange={(e) => updateEditingField('summary', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                </>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-[#CFD8DC] px-5 py-3 dark:border-white/10">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-lg border border-[#CFD8DC] px-3.5 py-2 text-xs dark:border-white/15"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleApprove(editing.item, editing.payload)}
                className="cursor-pointer rounded-lg bg-[#009688] px-3.5 py-2 text-xs font-semibold text-white dark:bg-[#80CBC4] dark:text-[#0F111A]"
              >
                Approve &amp; Add
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={clearConfirmOpen}
        title="Clear Sync History?"
        description="This removes approved and dismissed sync history records so previously synced items can be re-imported cleanly. Your live certificates and pending suggestions will stay untouched."
        confirmLabel="Clear History"
        cancelLabel="Cancel"
        danger={false}
        loading={clearingHistory}
        onConfirm={handleClearHistory}
        onCancel={() => setClearConfirmOpen(false)}
      />

      {/* Sync Logs */}
      {logs.length > 0 && (
        <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
            Recent Sync Logs
          </h2>
          <div className="mt-2 space-y-1.5 text-[11px]">
            {logs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEFF1] pb-1.5 dark:border-white/5"
              >
                <span className={sourceMessageClass(log.status)}>
                  <strong className="uppercase">{log.platform}</strong> [{log.status}] —{' '}
                  {log.message}
                </span>
                <span className="text-[#607D8B] dark:text-[#8F93A2]">{log.created_at}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default SyncHub
