import { useRef, useState } from 'react'
import {
  ExternalLink,
  FileText,
  Link2,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react'
import { FieldHint } from './FieldHint'
import { safeUrl } from '../../lib/url'

function getFileLabel(url) {
  if (!url) return ''
  try {
    const clean = url.split('?')[0].split('#')[0]
    const parts = clean.split('/')
    return decodeURIComponent(parts[parts.length - 1] || url)
  } catch {
    return url
  }
}

export function MediaUploadField({
  label,
  hint,
  example,
  required = false,
  value = '',
  onChange,
  accept = 'image/png,image/jpeg,image/webp,image/gif',
  kind = 'image',
  helperText,
}) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [showUrlInput, setShowUrlInput] = useState(false)

  const safeValueUrl = safeUrl(value)
  const isPdf =
    kind === 'pdf' ||
    accept === 'application/pdf' ||
    String(value || '').toLowerCase().endsWith('.pdf')

  const uploadFile = async (file) => {
    if (!file) return
    setError('')

    if (accept) {
      const allowed = accept
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
      const mime = (file.type || '').toLowerCase()
      const matches = allowed.some((rule) => {
        if (rule.endsWith('/*')) return mime.startsWith(rule.slice(0, -1))
        if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule)
        return mime === rule
      })
      if (!matches) {
        setError(
          kind === 'pdf'
            ? 'Please choose a PDF file.'
            : 'Please choose a valid image file (PNG, JPG, WebP, or GIF).',
        )
        return
      }
    }

    setUploading(true)
    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': file.type },
        body: file,
      })

      let data = null
      const contentType = res.headers.get('content-type') || ''
      if (contentType.includes('application/json')) {
        data = await res.json()
      }

      if (!res.ok) {
        throw new Error(data?.error || `Upload failed (${res.status})`)
      }

      const uploadedUrl = data?.url || data?.path || ''
      if (!uploadedUrl) {
        throw new Error('Upload succeeded, but no file URL was returned.')
      }

      onChange?.(uploadedUrl)
      setShowUrlInput(false)
    } catch (err) {
      setError(err.message || 'Could not upload file. Please try again.')
    } finally {
      setUploading(false)
      if (inputRef.current) {
        inputRef.current.value = ''
      }
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setDragging(false)
    const file = event.dataTransfer?.files?.[0]
    if (file) {
      void uploadFile(file)
    }
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      void uploadFile(file)
    }
  }

  return (
    <div className="space-y-1.5 text-xs">
      <div className="flex items-start justify-between gap-2">
        {label ? (
          <FieldHint
            label={label}
            hint={hint}
            example={example}
            required={required}
          />
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => setShowUrlInput((prev) => !prev)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] font-medium text-[#00897B] transition hover:underline dark:text-[#80CBC4]"
        >
          <Link2 className="h-3 w-3" />
          <span>{showUrlInput ? 'Hide URL input' : 'or paste URL'}</span>
        </button>
      </div>

      {value ? (
        <div className="flex items-center gap-3 rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] p-2.5 dark:border-white/15 dark:bg-[#0F111A]">
          {isPdf ? (
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[#37474F] dark:text-white">
                  {getFileLabel(value)}
                </p>
                {safeValueUrl ? (
                  <a
                    href={safeValueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#00897B] hover:underline dark:text-[#80CBC4]"
                  >
                    <span>Open PDF</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                ) : (
                  <span className="text-[11px] text-rose-600 dark:text-rose-400">
                    Invalid URL protocol
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {safeValueUrl ? (
                <img
                  src={safeValueUrl}
                  alt={label || 'Uploaded preview'}
                  className="h-14 w-20 shrink-0 rounded-md border border-[#CFD8DC] bg-white object-cover dark:border-white/10 dark:bg-[#161925]"
                />
              ) : (
                <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-[10px] font-medium text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400">
                  Invalid
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[#37474F] dark:text-white">
                  {getFileLabel(value)}
                </p>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={uploading}
                  className="mt-1 cursor-pointer text-[11px] font-medium text-[#00897B] hover:underline disabled:opacity-50 dark:text-[#80CBC4]"
                >
                  {uploading ? 'Uploading...' : 'Replace file'}
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setError('')
              onChange?.('')
            }}
            disabled={uploading}
            aria-label="Remove file"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="h-3 w-3" />
            <span>Remove</span>
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition ${
            dragging
              ? 'border-[#009688] bg-[#009688]/5 dark:border-[#80CBC4] dark:bg-[#80CBC4]/10'
              : 'border-[#CFD8DC] bg-[#FAFAFA] hover:border-[#009688]/60 dark:border-white/15 dark:bg-[#0F111A] dark:hover:border-[#80CBC4]/50'
          }`}
        >
          {uploading ? (
            <div className="flex items-center gap-2 py-2 text-xs text-[#00897B] dark:text-[#80CBC4]">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Uploading...</span>
            </div>
          ) : (
            <>
              <Upload className="h-5 w-5 text-[#607D8B] dark:text-[#8F93A2]" />
              <p className="mt-2 text-xs text-[#37474F] dark:text-[#EEFFFF]">
                Drag and drop {kind === 'pdf' ? 'a PDF' : 'an image'} here, or
              </p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CFD8DC] bg-white px-3 py-1.5 text-xs font-medium text-[#37474F] transition hover:border-[#009688] hover:text-[#00897B] dark:border-white/15 dark:bg-[#161925] dark:text-[#EEFFFF] dark:hover:border-[#80CBC4] dark:hover:text-[#80CBC4]"
              >
                Browse File
              </button>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />

      {showUrlInput && (
        <input
          type="text"
          value={value || ''}
          onChange={(e) => {
            setError('')
            onChange?.(e.target.value)
          }}
          placeholder={
            kind === 'pdf'
              ? 'https://example.com/resume.pdf or /uploads/...'
              : 'https://example.com/image.png or /uploads/...'
          }
          className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2 text-xs text-[#37474F] focus:border-[#009688] focus:outline-none dark:border-white/15 dark:bg-[#0F111A] dark:text-[#EEFFFF] dark:focus:border-[#80CBC4]"
        />
      )}

      {error && (
        <p role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      {helperText && !error && (
        <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">{helperText}</p>
      )}
    </div>
  )
}

export default MediaUploadField
