import { useState } from 'react'
import { Award, Check, CheckCheck, ExternalLink, Pencil, X } from 'lucide-react'
import { safeUrl } from '../../../lib/url'

function PreviewImage({ src, alt }) {
  const [failed, setFailed] = useState(false)
  const url = safeUrl(src)
  if (!url || failed) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#CFD8DC] text-[#90A4AE] dark:border-white/10">
        <Award className="h-4 w-4" />
      </div>
    )
  }
  return (
    <img
      src={url}
      alt={alt || 'Imported preview'}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-10 w-10 shrink-0 rounded-lg border border-[#CFD8DC] object-contain dark:border-white/10"
    />
  )
}

export function SyncPreviewTable({
  suggestions,
  selectedIds,
  allSelected,
  bulkBusy,
  syncing,
  onSelect,
  onSelectAll,
  onBulkAction,
  onApprove,
  onEdit,
  onDismiss,
}) {
  return (
    <section className="rounded-xl border border-[#CFD8DC] bg-white p-5 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
          New Suggestions Found ({suggestions.length})
        </h2>
        {suggestions.length > 0 && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-[11px]">
            <input type="checkbox" checked={allSelected} onChange={onSelectAll} />
            Select all
          </label>
        )}
      </div>
      {selectedIds.size > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mr-auto text-xs">{selectedIds.size} selected</span>
          <button type="button" disabled={bulkBusy} onClick={() => onBulkAction('approve')} className="inline-flex items-center gap-1 rounded bg-[#009688] px-2.5 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50">
            <CheckCheck className="h-3 w-3" /> Approve Selected
          </button>
          <button type="button" disabled={bulkBusy} onClick={() => onBulkAction('dismiss')} className="inline-flex items-center gap-1 rounded border border-rose-300 px-2.5 py-1.5 text-[11px] text-rose-700 disabled:opacity-50">
            <X className="h-3 w-3" /> Dismiss Selected
          </button>
        </div>
      )}
      {suggestions.length === 0 ? (
        <p className="mt-3 text-xs text-[#607D8B] dark:text-[#8F93A2]">
          Inbox is clear — run a sync or import JSON / CSV to stage new items.
        </p>
      ) : (
        <div className="mt-3 divide-y divide-[#ECEFF1] dark:divide-white/5">
          {suggestions.map((item) => {
            const title = item.payload?.title || item.payload?.role || item.payload?.name || 'Untitled suggestion'
            const verifyUrl = safeUrl(item.verifyUrl)
            return (
              <div key={item.id} className="flex flex-wrap items-center gap-3 py-3 text-xs">
                <input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => onSelect(item.id)} aria-label={`Select ${title}`} />
                {item.itemType === 'certificate' && <PreviewImage src={item.payload?.imageUrl} alt={title} />}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{title}</p>
                  <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                    {item.platform} · {item.itemType} · {item.payload?.issuer || item.payload?.organization || ''}
                  </p>
                  {verifyUrl && (
                    <a href={verifyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[10px] text-[#1E88E5]">
                      Verify <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <button type="button" disabled={bulkBusy || syncing} onClick={() => onApprove(item)} aria-label={`Approve ${title}`} className="rounded bg-[#009688] p-2 text-white disabled:opacity-50">
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button type="button" disabled={bulkBusy || syncing} onClick={() => onEdit(item)} aria-label={`Edit ${title}`} className="rounded border border-[#CFD8DC] p-2 dark:border-white/15">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button type="button" disabled={bulkBusy || syncing} onClick={() => onDismiss(item.id)} aria-label={`Dismiss ${title}`} className="rounded border border-rose-200 p-2 text-rose-600 disabled:opacity-50">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default SyncPreviewTable
