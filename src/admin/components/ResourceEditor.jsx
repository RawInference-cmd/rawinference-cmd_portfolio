import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { apiRequest } from '../../lib/api'
import { notifyPortfolioUpdated } from '../../lib/liveSync'
import { safeUrl } from '../../lib/url'
import { ConfirmDialog } from './ConfirmDialog'
import { FieldHint } from './FieldHint'
import { MediaUploadField } from './MediaUploadField'
import { ScreenshotsEditor } from './ScreenshotsEditor'
import { ToastBar } from './ToastBar'

function normalizeOption(opt) {
  if (opt && typeof opt === 'object') {
    return { value: opt.value, label: opt.label ?? String(opt.value) }
  }
  return { value: opt, label: String(opt) }
}

function getOptionLabel(fields, fieldName, rawValue) {
  const field = fields.find((f) => f.name === fieldName)
  if (!field || !Array.isArray(field.options)) return rawValue
  const match = field.options
    .map(normalizeOption)
    .find((opt) => opt.value === rawValue)
  return match ? match.label : rawValue
}

function getItemThumbnail(item) {
  if (!item) return ''
  if (item.coverImage) return item.coverImage
  if (item.imageUrl) return item.imageUrl
  if (Array.isArray(item.screenshots) && item.screenshots[0]?.src) {
    return item.screenshots[0].src
  }
  return ''
}

function toFormValues(item, fields, fixedFilter) {
  const values = { isVisible: item?.isVisible !== false }
  for (const field of fields) {
    const raw = item?.[field.name]
    if (field.type === 'csv') {
      values[field.name] = Array.isArray(raw) ? raw.join(', ') : ''
    } else if (field.type === 'lines') {
      values[field.name] = Array.isArray(raw) ? raw.join('\n') : ''
    } else if (field.type === 'screenshots') {
      values[field.name] = Array.isArray(raw) ? raw : []
    } else if (field.type === 'checkbox') {
      values[field.name] = Boolean(raw)
    } else if (field.type === 'number') {
      values[field.name] = raw ?? field.defaultValue ?? 0
    } else {
      values[field.name] = raw ?? field.defaultValue ?? ''
    }
  }
  if (fixedFilter?.field) {
    values[fixedFilter.field] = fixedFilter.value
  }
  return values
}

function fromFormValues(values, fields, fixedFilter) {
  const payload = { isVisible: values.isVisible !== false }
  for (const field of fields) {
    const raw = values[field.name]
    if (field.type === 'csv') {
      payload[field.name] = String(raw || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    } else if (field.type === 'lines') {
      payload[field.name] = String(raw || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    } else if (field.type === 'screenshots') {
      payload[field.name] = Array.isArray(raw) ? raw : []
    } else if (field.type === 'checkbox') {
      payload[field.name] = Boolean(raw)
    } else if (field.type === 'number') {
      payload[field.name] = Number(raw) || 0
    } else {
      payload[field.name] = raw
    }
  }
  if (fixedFilter?.field) {
    payload[fixedFilter.field] = fixedFilter.value
  }
  return payload
}

export function ResourceEditor({
  resource,
  title,
  fields,
  titleKey = 'title',
  subtitleKey,
  badgeKey,
  filterField,
  fixedFilter,
  onChanged,
}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null | { id: null | string, values }
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [confirmItem, setConfirmItem] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [dragIndex, setDragIndex] = useState(null)
  const [dropIndex, setDropIndex] = useState(null)
  const [brokenThumbs, setBrokenThumbs] = useState({})
  const [rawSelectedIds, setRawSelectedIds] = useState(() => new Set())
  const [bulkBusy, setBulkBusy] = useState(false)
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false)

  const notify = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() })
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiRequest(`/api/admin/${resource}`)
      setItems(res.items || [])
    } catch (err) {
      notify('error', err.message || 'Could not load items.')
    } finally {
      setLoading(false)
    }
  }, [resource, notify])

  useEffect(() => {
    let active = true
    apiRequest(`/api/admin/${resource}`)
      .then((res) => {
        if (!active) return
        setItems(res.items || [])
        setQuery('')
        setActiveFilter('all')
        setBrokenThumbs({})
        setRawSelectedIds(new Set())
      })
      .catch((err) => {
        if (active) notify('error', err.message || 'Could not load items.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [resource, fixedFilter?.field, fixedFilter?.value, notify])

  const scopedItems = useMemo(() => {
    if (!fixedFilter?.field) return items
    return items.filter((item) => item[fixedFilter.field] === fixedFilter.value)
  }, [items, fixedFilter])

  const filterOptions = useMemo(() => {
    if (!filterField) return []
    const fieldDef = fields.find((f) => f.name === filterField)
    if (fieldDef && Array.isArray(fieldDef.options)) {
      return fieldDef.options.map(normalizeOption)
    }
    const unique = Array.from(
      new Set(scopedItems.map((i) => i[filterField]).filter(Boolean)),
    )
    return unique.map((v) => ({ value: v, label: String(v) }))
  }, [filterField, fields, scopedItems])

  const isFiltered = query.trim().length > 0 || activeFilter !== 'all'

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return scopedItems.filter((item) => {
      if (filterField && activeFilter !== 'all' && item[filterField] !== activeFilter) {
        return false
      }
      if (!q) return true
      const haystack = [
        item[titleKey],
        subtitleKey ? item[subtitleKey] : '',
        badgeKey ? item[badgeKey] : '',
        badgeKey ? getOptionLabel(fields, badgeKey, item[badgeKey]) : '',
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [scopedItems, filterField, activeFilter, query, titleKey, subtitleKey, badgeKey, fields])

  const selectedIds = useMemo(() => {
    if (rawSelectedIds.size === 0) return rawSelectedIds
    const visibleSet = new Set(visibleItems.map((i) => i.id))
    const pruned = new Set()
    for (const id of rawSelectedIds) {
      if (visibleSet.has(id)) pruned.add(id)
    }
    return pruned
  }, [rawSelectedIds, visibleItems])

  const allVisibleSelected =
    visibleItems.length > 0 && selectedIds.size === visibleItems.length

  const toggleSelectOne = (id) => {
    setRawSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setRawSelectedIds(new Set())
    } else {
      setRawSelectedIds(new Set(visibleItems.map((i) => i.id)))
    }
  }

  const clearSelection = () => {
    setRawSelectedIds(new Set())
  }

  const runBulkAction = async (action) => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    setBulkBusy(true)
    try {
      const res = await apiRequest('/api/admin/bulk', {
        method: 'POST',
        body: { table: resource, action, ids },
      })
      const count = res?.affected ?? ids.length
      if (action === 'delete') {
        notify('success', `Deleted ${count} ${count === 1 ? 'item' : 'items'}.`)
      } else if (action === 'show') {
        notify('success', `Made ${count} ${count === 1 ? 'item' : 'items'} visible.`)
      } else {
        notify('success', `Hidden ${count} ${count === 1 ? 'item' : 'items'} from site.`)
      }
      setRawSelectedIds(new Set())
      setConfirmBulkDelete(false)
      await load()
      onChanged?.()
      notifyPortfolioUpdated()
    } catch (err) {
      notify('error', err.message || 'Bulk action failed.')
    } finally {
      setBulkBusy(false)
    }
  }

  const openCreate = () => {
    setEditing({ id: null, values: toFormValues({}, fields, fixedFilter) })
  }

  const openEdit = (item) => {
    setEditing({ id: item.id, values: toFormValues(item, fields, fixedFilter) })
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (!editing) return
    setSaving(true)
    try {
      const body = fromFormValues(editing.values, fields, fixedFilter)
      if (editing.id === null) {
        await apiRequest(`/api/admin/${resource}`, { method: 'POST', body })
        notify('success', `Added new ${title.toLowerCase()}.`)
      } else {
        await apiRequest(`/api/admin/${resource}/${editing.id}`, { method: 'PUT', body })
        notify('success', 'Changes saved.')
      }
      setEditing(null)
      await load()
      onChanged?.()
      notifyPortfolioUpdated()
    } catch (err) {
      notify('error', err.message || 'Could not save changes.')
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!confirmItem) return
    setDeleting(true)
    try {
      await apiRequest(`/api/admin/${resource}/${confirmItem.id}`, {
        method: 'DELETE',
      })
      notify('success', `Deleted "${confirmItem[titleKey] || title}".`)
      setConfirmItem(null)
      await load()
      onChanged?.()
      notifyPortfolioUpdated()
    } catch (err) {
      notify('error', err.message || 'Could not delete item.')
    } finally {
      setDeleting(false)
    }
  }

  const handleToggleVisible = async (item) => {
    try {
      const nextVisible = !item.isVisible
      const body = { ...item, isVisible: nextVisible }
      await apiRequest(`/api/admin/${resource}/${item.id}`, { method: 'PUT', body })
      notify('success', nextVisible ? 'Item is now visible.' : 'Item hidden from site.')
      await load()
      onChanged?.()
      notifyPortfolioUpdated()
    } catch (err) {
      notify('error', err.message || 'Could not update visibility.')
    }
  }

  const persistReorder = async (nextScoped) => {
    const previousItems = items
    let nextAll = nextScoped
    if (fixedFilter?.field) {
      const others = items.filter((item) => item[fixedFilter.field] !== fixedFilter.value)
      nextAll = [...nextScoped, ...others]
    }
    setItems(nextAll)
    try {
      await apiRequest('/api/admin/reorder', {
        method: 'POST',
        body: { table: resource, orderedIds: nextAll.map((i) => i.id) },
      })
      onChanged?.()
      notifyPortfolioUpdated()
    } catch (err) {
      setItems(previousItems)
      notify('error', err.message || 'Could not save new order.')
    }
  }

  const handleMove = async (index, direction) => {
    if (isFiltered) return
    const target = index + direction
    if (target < 0 || target >= scopedItems.length) return
    const next = [...scopedItems]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    await persistReorder(next)
  }

  const handleDragStart = (event, index) => {
    if (isFiltered) {
      event.preventDefault()
      return
    }
    setDragIndex(index)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }

  const handleDragOver = (event, index) => {
    if (isFiltered || dragIndex === null) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (dropIndex !== index) {
      setDropIndex(index)
    }
  }

  const handleDropRow = async (event, index) => {
    event.preventDefault()
    if (isFiltered) return
    const from = dragIndex ?? Number(event.dataTransfer.getData('text/plain'))
    setDragIndex(null)
    setDropIndex(null)
    if (!Number.isInteger(from) || from === index || from < 0 || from >= scopedItems.length) {
      return
    }
    const next = [...scopedItems]
    const [moved] = next.splice(from, 1)
    next.splice(index, 0, moved)
    await persistReorder(next)
  }

  const handleDragEnd = () => {
    setDragIndex(null)
    setDropIndex(null)
  }

  const editableFields = useMemo(() => {
    if (!fixedFilter?.field) return fields
    return fields.filter((f) => f.name !== fixedFilter.field)
  }, [fields, fixedFilter])

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#607D8B] dark:text-[#8F93A2]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}...`}
              aria-label={`Search ${title}`}
              className="w-full rounded-lg border border-[#CFD8DC] bg-white py-1.5 pr-7 pl-8 text-xs text-[#37474F] focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#161925] dark:text-[#EEFFFF] dark:focus:border-[#80CBC4]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-[#607D8B] hover:text-[#37474F] dark:text-[#8F93A2] dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {filterField && filterOptions.length > 0 && (
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              aria-label={`Filter ${title}`}
              className="rounded-lg border border-[#CFD8DC] bg-white px-2.5 py-1.5 text-xs text-[#37474F] focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#161925] dark:text-[#EEFFFF] dark:focus:border-[#80CBC4]"
            >
              <option value="all">All categories</option>
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          <p className="text-xs text-[#607D8B] dark:text-[#8F93A2]">
            {isFiltered
              ? `${visibleItems.length} of ${scopedItems.length} items`
              : `${scopedItems.length} ${scopedItems.length === 1 ? 'item' : 'items'}`}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#00796B] dark:bg-[#80CBC4] dark:text-[#0F111A]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add New</span>
        </button>
      </div>

      {isFiltered && scopedItems.length > 1 && (
        <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
          Clear the search or filter to drag and reorder items.
        </p>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-[#CFD8DC] bg-white p-6 text-xs text-[#607D8B] dark:border-[#82AAFF]/15 dark:bg-[#161925]">
          <Loader2 className="h-4 w-4 animate-spin text-[#009688]" />
          Loading {title}...
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CFD8DC] bg-white p-8 text-center text-xs text-[#607D8B] dark:border-white/15 dark:bg-[#161925] dark:text-[#8F93A2]">
          {isFiltered
            ? 'No matching items found.'
            : `No ${title.toLowerCase()} items yet. Click "Add New" to create your first one.`}
        </div>
      ) : (
        <div className="space-y-2">
          {/* Select all / Bulk Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CFD8DC] bg-[#FAFAFA] px-3.5 py-2 text-xs dark:border-[#82AAFF]/15 dark:bg-[#0F111A]">
            <label className="flex cursor-pointer items-center gap-2 font-medium text-[#37474F] select-none dark:text-[#EEFFFF]">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleSelectAll}
                aria-label="Select all visible items"
                className="h-3.5 w-3.5 cursor-pointer accent-[#009688] dark:accent-[#80CBC4]"
              />
              <span>
                {selectedIds.size > 0
                  ? `${selectedIds.size} selected`
                  : 'Select all'}
              </span>
            </label>

            {selectedIds.size > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => runBulkAction('show')}
                  disabled={bulkBusy}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#CFD8DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#00897B] transition hover:border-[#009688] disabled:opacity-50 dark:border-white/15 dark:bg-[#161925] dark:text-[#80CBC4]"
                >
                  <Eye className="h-3 w-3" />
                  <span>Show</span>
                </button>
                <button
                  type="button"
                  onClick={() => runBulkAction('hide')}
                  disabled={bulkBusy}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#CFD8DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#607D8B] transition hover:border-[#607D8B] disabled:opacity-50 dark:border-white/15 dark:bg-[#161925] dark:text-[#8F93A2]"
                >
                  <EyeOff className="h-3 w-3" />
                  <span>Hide</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmBulkDelete(true)}
                  disabled={bulkBusy}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-600 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Delete</span>
                </button>
                <button
                  type="button"
                  onClick={clearSelection}
                  disabled={bulkBusy}
                  className="cursor-pointer px-2 py-1 text-[11px] font-medium text-[#607D8B] hover:text-[#37474F] disabled:opacity-50 dark:text-[#8F93A2] dark:hover:text-white"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {visibleItems.map((item, idx) => {
            const thumb = safeUrl(getItemThumbnail(item))
            const showThumb = thumb && !brokenThumbs[item.id]
            const isDragging = dragIndex === idx
            const isSelected = selectedIds.has(item.id)
            const isDropTarget =
              dropIndex === idx && dragIndex !== null && dragIndex !== idx
            const badgeText =
              badgeKey && item[badgeKey]
                ? getOptionLabel(fields, badgeKey, item[badgeKey])
                : ''

            return (
              <div
                key={item.id}
                draggable={!isFiltered}
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragLeave={() => {
                  if (dropIndex === idx) setDropIndex(null)
                }}
                onDrop={(e) => handleDropRow(e, idx)}
                onDragEnd={handleDragEnd}
                className={`relative flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white px-3.5 py-3 text-xs transition dark:bg-[#161925] ${
                  isDropTarget
                    ? 'border-[#009688] ring-2 ring-[#009688]/25 dark:border-[#80CBC4] dark:ring-[#80CBC4]/25'
                    : isSelected
                      ? 'border-[#009688]/60 bg-[#009688]/[0.03] dark:border-[#80CBC4]/50 dark:bg-[#80CBC4]/[0.04]'
                      : 'border-[#CFD8DC] dark:border-[#82AAFF]/15'
                } ${item.isVisible ? '' : 'opacity-55'} ${
                  isDragging ? 'opacity-40' : ''
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectOne(item.id)}
                    onClick={(e) => e.stopPropagation()}
                    onDragStart={(e) => e.stopPropagation()}
                    draggable={false}
                    aria-label={`Select ${item[titleKey] || title}`}
                    className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#009688] dark:accent-[#80CBC4]"
                  />

                  {!isFiltered && (
                    <span
                      title="Drag to reorder"
                      className="hidden cursor-grab text-[#90A4AE] active:cursor-grabbing sm:inline-flex dark:text-[#676E95]"
                    >
                      <GripVertical className="h-4 w-4" />
                    </span>
                  )}

                  {showThumb && (
                    <img
                      src={thumb}
                      alt={item[titleKey] || 'Preview'}
                      onError={() =>
                        setBrokenThumbs((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="h-10 w-10 shrink-0 rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] object-cover dark:border-white/10 dark:bg-[#0F111A]"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate font-semibold text-[#37474F] dark:text-white">
                        {item[titleKey]}
                      </span>
                      {badgeText && (
                        <span className="rounded border border-[#CFD8DC] bg-[#FAFAFA] px-1.5 py-0.5 text-[10px] text-[#00897B] dark:border-white/10 dark:bg-[#0F111A] dark:text-[#80CBC4]">
                          {badgeText}
                        </span>
                      )}
                      {item.featured && (
                        <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                          Featured
                        </span>
                      )}
                    </div>
                    {subtitleKey && item[subtitleKey] && (
                      <p className="mt-0.5 truncate text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                        {item[subtitleKey]}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(idx, -1)}
                    disabled={isFiltered || idx === 0}
                    aria-label="Move up"
                    className="cursor-pointer rounded border border-[#CFD8DC] p-1.5 disabled:opacity-30 dark:border-white/10"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, 1)}
                    disabled={isFiltered || idx === visibleItems.length - 1}
                    aria-label="Move down"
                    className="cursor-pointer rounded border border-[#CFD8DC] p-1.5 disabled:opacity-30 dark:border-white/10"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleVisible(item)}
                    aria-label={item.isVisible ? 'Hide item' : 'Show item'}
                    title={item.isVisible ? 'Visible on site' : 'Hidden from site'}
                    className="cursor-pointer rounded border border-[#CFD8DC] p-1.5 dark:border-white/10"
                  >
                    {item.isVisible ? (
                      <Eye className="h-3 w-3 text-[#00897B]" />
                    ) : (
                      <EyeOff className="h-3 w-3" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label="Edit"
                    className="cursor-pointer rounded border border-[#CFD8DC] p-1.5 hover:border-[#1E88E5] hover:text-[#1E88E5] dark:border-white/10"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmItem(item)}
                    aria-label="Delete"
                    className="cursor-pointer rounded border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Edit / Create Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#CFD8DC] bg-white shadow-2xl dark:border-[#82AAFF]/25 dark:bg-[#161925]"
          >
            <div className="flex items-center justify-between border-b border-[#CFD8DC] px-5 py-3.5 dark:border-white/10">
              <h3 className="text-xs font-bold tracking-wider uppercase">
                {editing.id === null ? `New ${title}` : `Edit ${title}`}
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

            <div className="space-y-3.5 overflow-y-auto p-5">
              {editableFields.map((field) => {
                const value = editing.values[field.name]
                const setVal = (v) =>
                  setEditing((prev) => ({
                    ...prev,
                    values: { ...prev.values, [field.name]: v },
                  }))

                if (field.type === 'checkbox') {
                  return (
                    <label
                      key={field.name}
                      className="flex items-start gap-2.5 rounded-lg border border-[#CFD8DC]/70 bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/10 dark:bg-[#0F111A]/60"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(value)}
                        onChange={(e) => setVal(e.target.checked)}
                        className="mt-0.5 shrink-0 accent-[#009688]"
                      />
                      <FieldHint
                        label={field.label}
                        hint={field.hint}
                        example={field.example}
                        required={field.required}
                      />
                    </label>
                  )
                }

                if (field.type === 'media') {
                  return (
                    <MediaUploadField
                      key={field.name}
                      label={field.label}
                      hint={field.hint}
                      example={field.example}
                      required={field.required}
                      value={value}
                      onChange={setVal}
                      accept={field.accept}
                      kind={field.kind || 'image'}
                      helperText={field.helperText}
                    />
                  )
                }

                if (field.type === 'screenshots') {
                  return (
                    <ScreenshotsEditor
                      key={field.name}
                      label={field.label}
                      hint={field.hint}
                      example={field.example}
                      required={field.required}
                      value={value}
                      onChange={setVal}
                      helperText={field.helperText}
                    />
                  )
                }

                return (
                  <label key={field.name} className="block space-y-1.5 text-xs">
                    <FieldHint
                      label={field.label}
                      hint={field.hint}
                      example={field.example}
                      required={field.required}
                    />
                    {field.type === 'textarea' || field.type === 'lines' ? (
                      <textarea
                        rows={field.rows || 3}
                        value={value}
                        onChange={(e) => setVal(e.target.value)}
                        placeholder={field.placeholder}
                        className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]"
                      />
                    ) : field.type === 'select' ? (
                      <select
                        value={value}
                        onChange={(e) => setVal(e.target.value)}
                        className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]"
                      >
                        {(field.options || []).map((rawOpt) => {
                          const opt = normalizeOption(rawOpt)
                          return (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          )
                        })}
                      </select>
                    ) : (
                      <input
                        type={field.type === 'number' ? 'number' : 'text'}
                        value={value}
                        onChange={(e) => setVal(e.target.value)}
                        placeholder={field.placeholder}
                        required={field.required}
                        className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]"
                      />
                    )}
                    {field.helperText && (
                      <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                        {field.helperText}
                      </p>
                    )}
                  </label>
                )
              })}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#CFD8DC] px-5 py-3 dark:border-white/10">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-lg border border-[#CFD8DC] px-3.5 py-2 text-xs dark:border-white/15"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 dark:bg-[#80CBC4] dark:text-[#0F111A]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmItem)}
        title={`Delete ${title.toLowerCase()}?`}
        description={
          confirmItem
            ? `"${confirmItem[titleKey] || 'This item'}" will be permanently removed.`
            : 'This action cannot be undone.'
        }
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setConfirmItem(null)}
        onConfirm={handleConfirmDelete}
      />

      <ConfirmDialog
        open={confirmBulkDelete}
        title={`Delete ${selectedIds.size} selected ${selectedIds.size === 1 ? 'item' : 'items'}?`}
        description="These items will be permanently removed. This action cannot be undone."
        confirmLabel={`Delete ${selectedIds.size}`}
        loading={bulkBusy}
        onCancel={() => setConfirmBulkDelete(false)}
        onConfirm={() => runBulkAction('delete')}
      />

      <ToastBar toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}

export default ResourceEditor
