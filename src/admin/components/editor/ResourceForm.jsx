import { Save, X } from 'lucide-react'
import { FieldRenderer } from './FieldRenderer'

export function ResourceForm({ editing, title, fields, saving, onChange, onClose, onSubmit }) {
  if (!editing) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs" onClick={onClose}>
      <form
        onSubmit={onSubmit}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#CFD8DC] bg-white shadow-2xl dark:border-[#82AAFF]/25 dark:bg-[#161925]"
      >
        <div className="flex items-center justify-between border-b border-[#CFD8DC] px-5 py-3.5 dark:border-white/10">
          <h3 className="text-xs font-bold tracking-wider uppercase">
            {editing.id === null ? `New ${title}` : `Edit ${title}`}
          </h3>
          <button type="button" onClick={onClose} aria-label="Close modal" className="rounded p-1 hover:bg-slate-100 dark:hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3.5 overflow-y-auto p-5">
          {fields.map((field) => (
            <FieldRenderer
              key={field.name}
              field={field}
              value={editing.values[field.name]}
              onChange={(value) => onChange(field.name, value)}
            />
          ))}
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#CFD8DC] px-5 py-3 dark:border-white/10">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#CFD8DC] px-3.5 py-2 text-xs dark:border-white/15">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[#009688] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 dark:bg-[#80CBC4] dark:text-[#0F111A]">
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ResourceForm
