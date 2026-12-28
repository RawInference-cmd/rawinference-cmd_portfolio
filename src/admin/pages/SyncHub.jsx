import { useCallback, useEffect, useState } from 'react'
import {
  Check,
  CheckCheck,
  ExternalLink,
  Loader2,
  Pencil,
  RefreshCw,
  Save,
  Upload,
  X,
} from 'lucide-react'
import { apiRequest } from '../../lib/api'
import { safeUrl } from '../../lib/url'

const PLATFORM_LABELS = {
  credly: 'Credly',
  gcp: 'Google Cloud Skills Boost',
  gdev: 'Google Developer Profile',
  linkedin: 'LinkedIn',
}

export function SyncHub({ onChanged }) {
  const [sources, setSources] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [logs, setLogs] = useState([])
  const [syncing, setSyncing] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [importText, setImportText] = useState('')
  const [editing, setEditing] = useState(null)

  const refresh = useCallback(async () => {
    const [srcRes, sugRes, logRes] = await Promise.all([
      apiRequest('/api/admin/sync/sources'),
      apiRequest('/api/admin/suggestions?status=pending'),
      apiRequest('/api/admin/sync/logs'),
    ])
    setSources(srcRes.sources || [])
    setSuggestions(sugRes.items || [])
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
        if (active) setStatusMsg(`[ERR] ${err.message}`)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSaveSources = async () => {
    setStatusMsg('')
    try {
      await apiRequest('/api/admin/sync/sources', { method: 'PUT', body: { sources } })
      setStatusMsg('[ OK ] Source URLs saved.')
    } catch (err) {
      setStatusMsg(`[ERR] ${err.message}`)
    }
  }

  const handleSyncAll = async (platform = 'all') => {
    setSyncing(true)
    setStatusMsg('')
    try {
      await apiRequest('/api/admin/sync/sources', { method: 'PUT', body: { sources } })
      const res = await apiRequest('/api/admin/sync/run', {
        method: 'POST',
        body: { platform },
      })
      const added = (res.summary || []).reduce((sum, s) => sum + (s.newCount || 0), 0)
      setStatusMsg(`[ OK ] Sync finished — ${added} new suggestion(s) staged.`)
      await refresh()
      onChanged?.()
    } catch (err) {
      setStatusMsg(`[ERR] ${err.message}`)
    } finally {
      setSyncing(false)
    }
  }

  const handleImportLinkedIn = async () => {
    if (!importText.trim()) return
    setSyncing(true)
    setStatusMsg('')
    try {
      const res = await apiRequest('/api/admin/sync/import/linkedin', {
        method: 'POST',
        body: { content: importText, format: 'auto' },
      })
      setStatusMsg(`[ OK ] ${res.message}`)
      setImportText('')
      await refresh()
      onChanged?.()
    } catch (err) {
      setStatusMsg(`[ERR] ${err.message}`)
    } finally {
      setSyncing(false)
    }
  }

  const handleApprove = async (item, payload) => {
    await apiRequest(`/api/admin/suggestions/${item.id}/approve`, {
      method: 'POST',
      body: payload ? { payload } : {},
    })
    setEditing(null)
    await refresh()
    onChanged?.()
  }

  const handleDismiss = async (id) => {
    await apiRequest(`/api/admin/suggestions/${id}/dismiss`, { method: 'POST' })
    await refresh()
    onChanged?.()
  }

  const handleApproveAll = async () => {
    const res = await apiRequest('/api/admin/suggestions/approve-all', { method: 'POST' })
    setStatusMsg(`[ OK ] Approved ${res.approvedCount} new badge(s).`)
    await refresh()
    onChanged?.()
  }

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CFD8DC] bg-white p-4 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={syncing}
            onClick={() => handleSyncAll('all')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#00796B] disabled:opacity-60 dark:bg-[#80CBC4] dark:text-[#0F111A]"
          >
            {syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            <span>Sync All Profiles Now</span>
          </button>
          <button
            type="button"
            onClick={handleSaveSources}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CFD8DC] px-3 py-2 text-xs dark:border-white/15"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save URLs</span>
          </button>
        </div>

        {suggestions.some((s) => s.itemType === 'certificate') && (
          <button
            type="button"
            onClick={handleApproveAll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#A5D6A7] bg-[#E8F5E9] px-3 py-2 text-xs font-semibold text-[#2E7D32] dark:border-[#C3E88D]/30 dark:bg-[#C3E88D]/15 dark:text-[#C3E88D]"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Approve All New Badges</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <p className="rounded-lg border border-[#CFD8DC] bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#161925]">
          {statusMsg}
        </p>
      )}

      {/* Source URLs */}
      <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
          Public Profile Sources
        </h2>
        <div className="mt-3 space-y-3">
          {sources.map((src, idx) => (
            <div key={src.platform} className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold">
                  {PLATFORM_LABELS[src.platform] || src.platform}
                </span>
                <span className="text-[#607D8B] dark:text-[#8F93A2]">
                  {src.lastSyncedAt ? `Last synced: ${src.lastSyncedAt}` : 'Never synced'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="url"
                  value={src.profileUrl || ''}
                  onChange={(e) => {
                    const next = [...sources]
                    next[idx] = { ...src, profileUrl: e.target.value }
                    setSources(next)
                  }}
                  placeholder={`https://... (${src.platform} public profile URL)`}
                  className="min-w-0 flex-1 rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
                />
                <button
                  type="button"
                  disabled={syncing}
                  onClick={() => handleSyncAll(src.platform)}
                  className="cursor-pointer rounded-lg border border-[#CFD8DC] px-3 py-2 text-xs hover:border-[#009688] dark:border-white/15"
                >
                  Sync
                </button>
              </div>
              {src.lastMessage && (
                <p className="text-[10px] text-[#607D8B] dark:text-[#8F93A2]">
                  {src.lastMessage}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* LinkedIn Hybrid Importer */}
      <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
          LinkedIn Export Importer (JSON / PDF Text Fallback)
        </h2>
        <p className="mt-1 font-sans text-xs text-[#607D8B] dark:text-[#8F93A2]">
          Paste exported LinkedIn JSON (certifications, positions, skills) or copied profile PDF text to stage suggestions safely.
        </p>
        <textarea
          rows={4}
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          placeholder='{"certifications": [{"name": "AWS Cloud Practitioner", "authority": "AWS"}]}'
          className="mt-3 w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
        />
        <button
          type="button"
          disabled={syncing || !importText.trim()}
          onClick={handleImportLinkedIn}
          className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1E88E5] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Extract into Suggestion Queue</span>
        </button>
      </section>

      {/* Smart Suggestion Queue */}
      <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
          New Suggestions Found ({suggestions.length})
        </h2>
        {suggestions.length === 0 ? (
          <p className="mt-3 text-xs text-[#607D8B] dark:text-[#8F93A2]">
            Inbox is clear — run a sync or import LinkedIn data to stage new items.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {suggestions.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] p-3.5 text-xs dark:border-white/10 dark:bg-[#0F111A]"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-[#80CBC4]/50 bg-[#E0F2F1] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#00695C] dark:bg-[#80CBC4]/15 dark:text-[#80CBC4]">
                      {item.platform}
                    </span>
                    <span className="rounded border border-[#CFD8DC] px-1.5 py-0.5 text-[10px] uppercase dark:border-white/15">
                      {item.itemType}
                    </span>
                    <span className="font-semibold text-[#37474F] dark:text-white">
                      {item.payload?.title || item.payload?.role || item.payload?.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                    {item.payload?.issuer || item.payload?.organization || item.payload?.categoryId}
                    {item.payload?.issueDate ? ` · ${item.payload.issueDate}` : ''}
                  </p>
                  {safeUrl(item.verifyUrl) && (
                    <a
                      href={safeUrl(item.verifyUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] text-[#1E88E5] hover:underline dark:text-[#82AAFF]"
                    >
                      <span>Verify Link</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleApprove(item)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#009688] px-2.5 py-1.5 text-[11px] font-semibold text-white dark:bg-[#80CBC4] dark:text-[#0F111A]"
                  >
                    <Check className="h-3 w-3" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing({ item, payload: { ...item.payload } })}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#CFD8DC] px-2 py-1.5 text-[11px] dark:border-white/15"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDismiss(item.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-rose-200 px-2 py-1.5 text-[11px] text-rose-600 dark:border-rose-500/30 dark:text-rose-400"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Before Approve Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setEditing(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/25 dark:bg-[#161925]"
          >
            <h3 className="text-xs font-bold uppercase">Edit Before Adding</h3>
            <input
              type="text"
              value={editing.payload.title || editing.payload.role || editing.payload.name || ''}
              onChange={(e) => {
                const key =
                  editing.item.itemType === 'experience'
                    ? 'role'
                    : editing.item.itemType === 'skill'
                      ? 'name'
                      : 'title'
                setEditing((p) => ({ ...p, payload: { ...p.payload, [key]: e.target.value } }))
              }}
              className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-lg border border-[#CFD8DC] px-3 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleApprove(editing.item, editing.payload)}
                className="cursor-pointer rounded-lg bg-[#009688] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Approve &amp; Add
              </button>
            </div>
          </div>
        </div>
      )}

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
                <span>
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
