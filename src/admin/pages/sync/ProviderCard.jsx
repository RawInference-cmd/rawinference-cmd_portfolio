import { RotateCcw } from 'lucide-react'

export function ProviderCard({ source, label, hint, example, disabled, onChange, onSync }) {
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div>
          <p className="font-semibold text-[#37474F] dark:text-[#EEFFFF]">{label}</p>
          <p className="text-[#607D8B] dark:text-[#8F93A2]">{hint}</p>
        </div>
        <span className="text-[#607D8B] dark:text-[#8F93A2]">
          {source.lastSyncedAt ? `Last synced: ${source.lastSyncedAt}` : 'Never synced'}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          type="url"
          value={source.profileUrl || ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={example}
          className="min-w-0 flex-1 rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0F111A]"
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSync(source.platform)}
          className="rounded-lg border border-[#CFD8DC] px-3 py-2 text-xs transition hover:border-[#009688] disabled:opacity-60 dark:border-white/15"
        >
          Sync
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSync(source.platform, 'force_all')}
          title="Force re-sync and stage updates/overwrite"
          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] font-medium text-amber-800 disabled:opacity-60 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
        >
          <RotateCcw className="h-3 w-3" />
          Force Re-sync
        </button>
      </div>
      {source.lastMessage && (
        <p className="text-[10px] text-[#607D8B] dark:text-[#8F93A2]">{source.lastMessage}</p>
      )}
    </div>
  )
}

export default ProviderCard
