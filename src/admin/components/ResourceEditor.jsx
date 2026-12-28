import { useCallback, useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { apiRequest } from '../../lib/api'

function toFormValues(item, fields) {
  const values = { isVisible: item?.isVisible !== false }
  for (const field of fields) {
    const raw = item?.[field.name]
    if (field.type === 'csv') {
      values[field.name] = Array.isArray(raw) ? raw.join(', ') : ''
    } else if (field.type === 'lines') {
      values[field.name] = Array.isArray(raw) ? raw.join('\n') : ''
    } else if (field.type === 'checkbox') {
      values[field.name] = Boolean(raw)
    } else if (field.type === 'number') {
      values[field.name] = raw ?? field.defaultValue ?? 0
    } else {
      values[field.name] = raw ?? field.defaultValue ?? ''
    }
  }
  return values
}

function fromFormValues(values, fields) {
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
    } else if (field.type === 'checkbox') {
      payload[field.name] = Boolean(raw)
    } else if (field.type === 'number') {
      payload[field.name] = Number(raw) || 0
    } else {
      payload[field.name] = raw
    }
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
  onChanged,
}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null | { id: null | string, values }
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiRequest(`/api/admin/${resource}`)
      setItems(res.items || [])
    } catch (err) {
      setStatus(`[ERR] ${err.message}`)
    } finally {
      setLoading(false)
    }
  }, [resource])

  useEffect(() => {
    let active = true
    apiRequest(`/api/admin/${resource}`)
      .then((res) => {
        if (active) setItems(res.items || [])
      })
      .catch((err) => {
        if (active) setStatus(`[ERR] ${err.message}`)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [resource])

  const openCreate = () => {
    setEditing({ id: null, values: toFormValues({}, fields) })
  }

  const openEdit = (item) => {
    setEditing({ id: item.id, values: toFormValues(item, fields) })
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (!editing) return
    setSaving(true)
    setStatus('')
    try {
      const body = fromFormValues(editing.values, fields)
      if (editing.id === null) {
        await apiRequest(`/api/admin/${resource}`, { method: 'POST', body })
        setStatus(`[ OK ] Created new ${title.toLowerCase()} item.`)
      } else {
        await apiRequest(`/api/admin/${resource}/${editing.id}`, { method: 'PUT', body })
        setStatus('[ OK ] Saved changes.')
      }
      setEditing(null)
      await load()
      onChanged?.()
    } catch (err) {
      setStatus(`[ERR] ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/admin/${resource}/${id}`, { method: 'DELETE' })
      setStatus('[ OK ] Deleted item.')
      await load()
      onChanged?.()
    } catch (err) {
      setStatus(`[ERR] ${err.message}`)
    }
  }

  const handleToggleVisible = async (item) => {
    try {
      const body = { ...item, isVisible: !item.isVisible }
      await apiRequest(`/api/admin/${resource}/${item.id}`, { method: 'PUT', body })
      await load()
      onChanged?.()
    } catch (err) {
      setStatus(`[ERR] ${err.message}`)
    }
  }

  const handleMove = async (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    setItems(next)
    try {
      await apiRequest('/api/admin/reorder', {
        method: 'POST',
        body: { table: resource, orderedIds: next.map((i) => i.id) },
      })
      onChanged?.()
    } catch (err) {
      setStatus(`[ERR] ${err.message}`)
      load()
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#607D8B] dark:text-[#8F93A2]">
          {items.length} records in SQLite
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#00796B] dark:bg-[#80CBC4] dark:text-[#0F111A]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add New</span>
        </button>
      </div>

      {status && (
        <p className="rounded-lg border border-[#CFD8DC] bg-white px-3 py-2 text-xs text-[#37474F] dark:border-white/10 dark:bg-[#161925] dark:text-[#EEFFFF]">
          {status}
        </p>
      )}

      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-[#CFD8DC] bg-white p-6 text-xs text-[#607D8B] dark:border-[#82AAFF]/15 dark:bg-[#161925]">
          <Loader2 className="h-4 w-4 animate-spin text-[#009688]" />
          Loading {title}...
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CFD8DC] bg-white px-4 py-3 text-xs transition dark:border-[#82AAFF]/15 dark:bg-[#161925] ${
                item.isVisible ? '' : 'opacity-55'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-semibold text-[#37474F] dark:text-white">
                    {item[titleKey]}
                  </span>
                  {badgeKey && item[badgeKey] && (
                    <span className="rounded border border-[#CFD8DC] bg-[#FAFAFA] px-1.5 py-0.5 text-[10px] text-[#00897B] dark:border-white/10 dark:bg-[#0F111A] dark:text-[#80CBC4]">
                      {item[badgeKey]}
                    </span>
                  )}
                </div>
                {subtitleKey && item[subtitleKey] && (
                  <p className="mt-0.5 truncate text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                    {item[subtitleKey]}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="cursor-pointer rounded border border-[#CFD8DC] p-1.5 disabled:opacity-30 dark:border-white/10"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label="Move down"
                  className="cursor-pointer rounded border border-[#CFD8DC] p-1.5 disabled:opacity-30 dark:border-white/10"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleVisible(item)}
                  aria-label="Toggle visibility"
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
                  onClick={() => handleDelete(item.id)}
                  aria-label="Delete"
                  className="cursor-pointer rounded border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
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
              <h3 className="text-xs font-bold uppercase tracking-wider">
                {editing.id === null ? `New ${title}` : `Edit ${title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded p-1 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto p-5">
              {fields.map((field) => {
                const value = editing.values[field.name]
                const setVal = (v) =>
                  setEditing((prev) => ({
                    ...prev,
                    values: { ...prev.values, [field.name]: v },
                  }))

                if (field.type === 'checkbox') {
                  return (
                    <label key={field.name} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={Boolean(value)}
                        onChange={(e) => setVal(e.target.checked)}
                        className="accent-[#009688]"
                      />
                      <span>{field.label}</span>
                    </label>
                  )
                }

                return (
                  <label key={field.name} className="block space-y-1 text-xs">
                    <span className="text-[11px] font-medium text-[#607D8B] dark:text-[#8F93A2]">
                      {field.label}
                    </span>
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
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-4 py-2 text-xs font-semibold text-white dark:bg-[#80CBC4] dark:text-[#0F111A]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default ResourceEditor
