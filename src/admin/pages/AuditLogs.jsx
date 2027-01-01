import { useEffect, useState } from 'react'
import { AlertCircle, ChevronLeft, ChevronRight, Loader2, RefreshCw } from 'lucide-react'
import { apiRequest } from '../../lib/api'

const PAGE_SIZE = 25

export function AuditLogs() {
  const [page, setPage] = useState(0)
  const [logs, setLogs] = useState([])
  const [total, setTotal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    apiRequest(`/api/admin/audit-logs?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`)
      .then((data) => {
        if (!active) return
        const entries = data.logs ?? data.items ?? []
        setLogs(Array.isArray(entries) ? entries : [])
        setTotal(Number.isFinite(data.total) ? data.total : null)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load audit logs.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [page, refreshKey])

  const canGoNext = total === null ? logs.length === PAGE_SIZE : (page + 1) * PAGE_SIZE < total
  const changePage = (nextPage) => {
    setLoading(true)
    setError('')
    setPage(nextPage)
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#607D8B] dark:text-[#8F93A2]">
          Read-only record of administrative actions.
        </p>
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            setLoading(true)
            setError('')
            setRefreshKey((key) => key + 1)
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD8DC] px-3 py-2 text-xs disabled:opacity-50 dark:border-white/15"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4" />
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#CFD8DC] bg-white dark:border-[#82AAFF]/15 dark:bg-[#161925]">
        {loading ? (
          <div className="flex items-center gap-2 p-6 text-xs text-[#607D8B] dark:text-[#8F93A2]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading audit logs...
          </div>
        ) : (
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-[#CFD8DC] text-[#607D8B] dark:border-white/10 dark:text-[#8F93A2]">
              <tr>
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Target</th>
                <th className="px-4 py-3 font-semibold">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFF1] dark:divide-white/5">
              {logs.map((log, index) => (
                <tr key={log.id ?? `${log.created_at}-${index}`}>
                  <td className="whitespace-nowrap px-4 py-3 text-[#607D8B] dark:text-[#8F93A2]">
                    {log.created_at || log.timestamp || '—'}
                  </td>
                  <td className="px-4 py-3">{log.username || log.actor || '—'}</td>
                  <td className="px-4 py-3 font-medium">{log.action || '—'}</td>
                  <td className="px-4 py-3">{log.resource || log.target || '—'}</td>
                  <td className="px-4 py-3">{log.ip_address || log.ip || '—'}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-[#607D8B] dark:text-[#8F93A2]">
                    No audit records on this page.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-[#607D8B] dark:text-[#8F93A2]">
        <span>
          {total === null ? `Page ${page + 1}` : `${page * PAGE_SIZE + (logs.length ? 1 : 0)}–${page * PAGE_SIZE + logs.length} of ${total}`}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={loading || page === 0}
            onClick={() => changePage(page - 1)}
            className="inline-flex items-center gap-1 rounded border border-[#CFD8DC] px-2.5 py-1.5 disabled:opacity-40 dark:border-white/15"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <button
            type="button"
            disabled={loading || !canGoNext}
            onClick={() => changePage(page + 1)}
            className="inline-flex items-center gap-1 rounded border border-[#CFD8DC] px-2.5 py-1.5 disabled:opacity-40 dark:border-white/15"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  )
}

export default AuditLogs
