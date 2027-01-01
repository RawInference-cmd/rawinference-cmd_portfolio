import { FieldHint } from '../FieldHint'
import { MediaUploadField } from '../MediaUploadField'
import { ScreenshotsEditor } from '../ScreenshotsEditor'
import { normalizeIconKey, SkillIcon } from '../../../lib/skillIcons'

function optionValue(option) {
  return option && typeof option === 'object'
    ? { value: option.value, label: option.label ?? String(option.value) }
    : { value: option, label: String(option) }
}

export function FieldRenderer({ field, value, onChange }) {
  if (field.type === 'checkbox') {
    return (
      <label className="flex items-start gap-2.5 rounded-lg border border-[#CFD8DC]/70 bg-[#FAFAFA] px-3 py-2 text-xs dark:border-white/10 dark:bg-[#0F111A]/60">
        <input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 shrink-0 accent-[#009688]" />
        <FieldHint label={field.label} hint={field.hint} example={field.example} required={field.required} />
      </label>
    )
  }

  if (field.type === 'media') {
    return (
      <MediaUploadField
        label={field.label}
        hint={field.hint}
        example={field.example}
        required={field.required}
        value={value}
        onChange={onChange}
        kind={field.kind || 'image'}
        helperText={field.helperText}
      />
    )
  }

  if (field.type === 'screenshots') {
    return (
      <ScreenshotsEditor
        label={field.label}
        hint={field.hint}
        example={field.example}
        required={field.required}
        value={value}
        onChange={onChange}
        helperText={field.helperText}
      />
    )
  }

  if (field.type === 'icon') {
    const fallback = field.iconFallback || 'code'
    const iconKey = normalizeIconKey(value, fallback)
    return (
      <label className="block space-y-1.5 text-xs">
        <FieldHint label={field.label} hint={field.hint} example={field.example} required={field.required} />
        <div className="flex items-center gap-2">
          <select
            value={iconKey}
            onChange={(event) => onChange(normalizeIconKey(event.target.value, fallback))}
            required={field.required}
            className="min-w-0 flex-1 rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]"
          >
            {(field.options || []).map((rawOption) => {
              const option = optionValue(rawOption)
              return <option key={option.value} value={option.value}>{option.label}</option>
            })}
          </select>
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] text-[#00897B] dark:border-white/15 dark:bg-[#0F111A] dark:text-[#80CBC4]">
            <SkillIcon iconKey={iconKey} fallback={fallback} className="h-5 w-5" />
          </span>
        </div>
      </label>
    )
  }

  return (
    <label className="block space-y-1.5 text-xs">
      <FieldHint label={field.label} hint={field.hint} example={field.example} required={field.required} />
      {field.type === 'textarea' || field.type === 'lines' ? (
        <textarea
          rows={field.rows || 3}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]"
        />
      ) : field.type === 'select' ? (
        <select
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
          required={field.required}
          className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]"
        >
          {field.placeholder && (
            <option value="" disabled>
              {field.placeholder}
            </option>
          )}
          {(field.options || []).map((rawOption) => {
            const option = optionValue(rawOption)
            return <option key={option.value} value={option.value}>{option.label}</option>
          })}
        </select>
      ) : (
        <input
          type={field.type === 'number' ? 'number' : 'text'}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]"
        />
      )}
      {field.helperText && <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">{field.helperText}</p>}
    </label>
  )
}

export default FieldRenderer
