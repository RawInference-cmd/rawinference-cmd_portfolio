import { ExternalLink, FileText, Image, Trash2 } from 'lucide-react'
import { FieldHint } from './FieldHint'

const STATIC_WEBP = [
  { url: '/media/c475c454-d2a0-449d-beb0-4e71ca6c6399.webp', label: 'Portfolio avatar' },
]

function validateMediaUrl(value, kind) {
  if (!value) return ''
  const staticImage = STATIC_WEBP.some((image) => image.url === value)
  if (kind !== 'pdf' && staticImage) return ''
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password) {
      return 'Use a secure HTTPS URL.'
    }
    const path = url.pathname.toLowerCase()
    if (kind === 'pdf' && !path.endsWith('.pdf')) {
      return 'Use a direct HTTPS link to a PDF file.'
    }
    return ''
  } catch {
    return 'Enter a valid HTTPS URL.'
  }
}

export function MediaUploadField({
  label,
  hint,
  example,
  required = false,
  value = '',
  onChange,
  kind = 'image',
  helperText,
}) {
  const error = validateMediaUrl(value, kind)
  const validValue = !error && value
  const isStaticImage = STATIC_WEBP.some((image) => image.url === value)

  return (
    <div className="space-y-2 text-xs">
      <FieldHint label={label} hint={hint} example={example} required={required} />
      {kind !== 'pdf' && (
        <label className="flex items-center gap-2 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
          <Image className="h-3.5 w-3.5" />
          Static WebP image
          <select
            value={STATIC_WEBP.some((image) => image.url === value) ? value : ''}
            onChange={(event) => onChange?.(event.target.value)}
            className="rounded border border-[#CFD8DC] bg-white px-2 py-1 text-[11px] dark:border-white/15 dark:bg-[#0F111A]"
          >
            <option value="">Choose an image</option>
            {STATIC_WEBP.map((image) => (
              <option key={image.url} value={image.url}>{image.label}</option>
            ))}
          </select>
        </label>
      )}
      <label className="block">
        <span className="sr-only">{kind === 'pdf' ? 'HTTPS PDF URL' : 'HTTPS image URL'}</span>
        <input
          type={isStaticImage ? 'text' : 'url'}
          value={value || ''}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder={kind === 'pdf' ? 'https://example.com/resume.pdf' : 'https://example.com/image.webp'}
          pattern={isStaticImage ? undefined : kind === 'pdf' ? '^https://.+\\.pdf([?#].*)?$' : '^https://.+'}
          title={kind === 'pdf' ? 'Use a secure HTTPS PDF URL.' : 'Use a secure HTTPS image URL.'}
          required={required}
          className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A]"
        />
      </label>
      {error && value && (
        <p role="alert" className="text-[11px] text-rose-600 dark:text-rose-400">{error}</p>
      )}
      {validValue && kind === 'pdf' && (
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-rose-600" />
          <a href={value} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-[#00897B] hover:underline dark:text-[#80CBC4]">
            Open PDF <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}
      {validValue && kind !== 'pdf' && (
        <div className="flex items-center gap-3">
          <img
            src={value}
            alt={`${label || 'Image'} preview`}
            loading="lazy"
            decoding="async"
            className="h-14 w-20 rounded-md border border-[#CFD8DC] bg-white object-cover dark:border-white/10 dark:bg-[#161925]"
          />
          <button
            type="button"
            onClick={() => onChange?.('')}
            aria-label="Remove image URL"
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] text-rose-600 dark:border-rose-500/30 dark:text-rose-400"
          >
            <Trash2 className="h-3 w-3" /> Remove
          </button>
        </div>
      )}
      {helperText && !error && <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">{helperText}</p>}
    </div>
  )
}

export default MediaUploadField
