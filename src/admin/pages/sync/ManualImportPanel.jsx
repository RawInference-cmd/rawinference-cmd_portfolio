import { useState } from 'react'
import { FileUp, Loader2, Upload } from 'lucide-react'
import { apiRequest } from '../../../lib/api'

export function ManualImportPanel({ onImported }) {
  const [content, setContent] = useState('')
  const [format, setFormat] = useState('json')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!['json', 'csv'].includes(extension)) {
      setError(true)
      setMessage('Choose a JSON or CSV file.')
      return
    }
    setFormat(extension)
    try {
      setContent(await file.text())
      setMessage(`Loaded ${file.name}. Review the content before importing.`)
      setError(false)
    } catch {
      setError(true)
      setMessage(`Could not read ${file.name}.`)
    }
  }

  const handleImport = async () => {
    if (!content.trim()) return
    setBusy(true)
    setMessage('')
    setError(false)
    try {
      const result = await apiRequest('/api/admin/sync/import/manual', {
        method: 'POST',
        body: { content, format },
      })
      setContent('')
      setMessage(result.message || 'Import staged in the suggestion queue.')
    } catch (err) {
      setError(true)
      setMessage(err.message || 'Manual import failed.')
      setBusy(false)
      return
    }
    try {
      await onImported?.()
    } catch (err) {
      setError(true)
      setMessage(`Import completed, but the queue could not refresh: ${err.message || 'refresh failed.'}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
            Manual JSON / CSV Import
          </h2>
          <p className="mt-1 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
            Import records into the suggestion queue; review and approve them before publishing.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CFD8DC] px-3 py-2 text-xs dark:border-white/15">
          <FileUp className="h-3.5 w-3.5" />
          Choose file
          <input type="file" accept=".json,.csv,application/json,text/csv" onChange={handleFile} className="sr-only" />
        </label>
      </div>
      <select
        aria-label="Import format"
        value={format}
        onChange={(event) => setFormat(event.target.value)}
        className="rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
      >
        <option value="json">JSON</option>
        <option value="csv">CSV</option>
      </select>
      <textarea
        rows={5}
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder={format === 'json' ? '{"certificates": []}' : 'title,issuer,issueDate'}
        className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role={message ? (error ? 'alert' : 'status') : undefined} className={`text-[11px] ${error ? 'text-rose-600 dark:text-rose-400' : 'text-[#607D8B] dark:text-[#8F93A2]'}`}>
          {message}
        </p>
        <button
          type="button"
          disabled={busy || !content.trim()}
          onClick={handleImport}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E88E5] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          Import to Queue
        </button>
      </div>
    </section>
  )
}

export default ManualImportPanel
