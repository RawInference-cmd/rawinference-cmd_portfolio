import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Pencil,
  Trash2,
} from 'lucide-react'
import { safeUrl } from '../../../lib/url'
import { normalizeIconKey, SkillIcon } from '../../../lib/skillIcons'

export function ResourceList({
  items,
  resource,
  title,
  titleKey,
  subtitleKey,
  badgeText,
  brokenThumbs,
  selectedIds,
  dragIndex,
  dropIndex,
  filtered,
  onBrokenThumb,
  onSelect,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  onMove,
  onToggleVisible,
  onEdit,
  onDelete,
  resolveSubtitle,
}) {
  return (
    <div className="space-y-2">
      {items.map((item, index) => {
        const thumbnail = safeUrl(item.coverImage || item.imageUrl || item.screenshots?.[0]?.src)
        const hasThumbnail = thumbnail && !brokenThumbs[item.id]
        const selected = selectedIds.has(item.id)
        const dropping = dropIndex === index && dragIndex !== null && dragIndex !== index
        const isDragging = dragIndex === index
        const hasIconBadge = resource === 'skills' || resource === 'skill-categories'
        const iconFallback = resource === 'skill-categories' ? 'layers' : 'code'
        const iconKey = hasIconBadge ? normalizeIconKey(item.iconKey ?? item.icon_key, iconFallback) : ''

        return (
          <div
            key={item.id}
            draggable={!filtered}
            onDragStart={(event) => onDragStart(event, index)}
            onDragOver={(event) => onDragOver(event, index)}
            onDragLeave={() => onDragLeave(index)}
            onDrop={(event) => onDrop(event, index)}
            onDragEnd={onDragEnd}
            className={`relative flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white px-3.5 py-3 text-xs transition dark:bg-[#161925] ${
              dropping ? 'border-[#009688] ring-2 ring-[#009688]/25 dark:border-[#80CBC4]' :
                selected ? 'border-[#009688]/60 bg-[#009688]/[0.03] dark:border-[#80CBC4]/50' :
                  'border-[#CFD8DC] dark:border-[#82AAFF]/15'
            } ${item.isVisible ? '' : 'opacity-55'} ${isDragging ? 'opacity-40' : ''}`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onSelect(item.id)}
                aria-label={`Select ${item[titleKey] || title}`}
                className="h-3.5 w-3.5 shrink-0 accent-[#009688]"
              />
              {!filtered && <GripVertical className="h-4 w-4 text-[#90A4AE]" title="Drag to reorder" />}
              {hasThumbnail && (
                <img
                  src={thumbnail}
                  alt={item[titleKey] || 'Preview'}
                  loading="lazy"
                  decoding="async"
                  onError={() => onBrokenThumb(item.id)}
                  className="h-10 w-10 shrink-0 rounded-lg border border-[#CFD8DC] object-cover dark:border-white/10"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-semibold">{item[titleKey]}</span>
                  {hasIconBadge ? (
                    <span className="inline-flex items-center gap-1 rounded border border-[#CFD8DC] px-1.5 py-0.5 text-[10px] text-[#00897B] dark:border-white/10 dark:text-[#80CBC4]">
                      <SkillIcon iconKey={iconKey} fallback={iconFallback} className="h-3 w-3" />
                      {iconKey}
                    </span>
                  ) : badgeText(item) ? (
                    <span className="rounded border border-[#CFD8DC] px-1.5 py-0.5 text-[10px] text-[#00897B]">
                      {badgeText(item)}
                    </span>
                  ) : null}
                  {item.featured && <span className="text-[10px] text-amber-700">Featured</span>}
                </div>
                {subtitleKey && (resolveSubtitle ? resolveSubtitle(item) : item[subtitleKey]) && (
                  <p className="mt-0.5 truncate text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                    {resolveSubtitle ? resolveSubtitle(item) : item[subtitleKey]}
                  </p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={() => onMove(index, -1)} disabled={filtered || index === 0} aria-label="Move up" className="rounded border border-[#CFD8DC] p-1.5 disabled:opacity-30 dark:border-white/10">
                <ArrowUp className="h-3 w-3" />
              </button>
              <button type="button" onClick={() => onMove(index, 1)} disabled={filtered || index === items.length - 1} aria-label="Move down" className="rounded border border-[#CFD8DC] p-1.5 disabled:opacity-30 dark:border-white/10">
                <ArrowDown className="h-3 w-3" />
              </button>
              <button type="button" onClick={() => onToggleVisible(item)} aria-label={item.isVisible ? 'Hide item' : 'Show item'} className="rounded border border-[#CFD8DC] p-1.5 dark:border-white/10">
                {item.isVisible ? <Eye className="h-3 w-3 text-[#00897B]" /> : <EyeOff className="h-3 w-3" />}
              </button>
              <button type="button" onClick={() => onEdit(item)} aria-label="Edit" className="rounded border border-[#CFD8DC] p-1.5 hover:text-[#1E88E5] dark:border-white/10">
                <Pencil className="h-3 w-3" />
              </button>
              <button type="button" onClick={() => onDelete(item)} aria-label="Delete" className="rounded border border-rose-200 p-1.5 text-rose-600 dark:border-rose-500/30 dark:text-rose-400">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default ResourceList
