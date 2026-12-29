import { useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  ImagePlus,
  Loader2,
  Trash2,
} from 'lucide-react'
import { FieldHint } from './FieldHint'
import { safeUrl } from '../../lib/url'

const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif'

export function ScreenshotsEditor({
  label = 'Gallery Screenshots',
  hint,
  example,
  required = false,
  value = [],
  onChange,
  helperText,
}) {
  const inputRef = useRef(null)
  const items = Array.isArray(value) ? value : []
  const [draggingZone, setDraggingZone] = useState(false)
  const [uploadingCount, setUploadingCount] = useState(0)
  const [error, setError] = useState('')
  const [dragIndex, setDragIndex] = useState(null)
  const [dropIndex, setDropIndex] = useState(null)

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((file) =>
      file.type.startsWith('image/'),
    )
    if (files.length === 0) {
      setError('Please choose one or more image files (PNG, JPG, WebP, or GIF).')
      return
    }

    setError('')
    setUploadingCount(files.length)
    const uploaded = []
    const failed = []

    for (const file of files) {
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

        const src = data?.url || data?.path || ''
        if (!src) {
          throw new Error('No image URL returned.')
        }

        const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
        uploaded.push({
          src,
          alt: baseName || 'Project screenshot',
          caption: '',
        })
      } catch (err) {
        failed.push(`${file.name}: ${err.message}`)
      }
    }

    setUploadingCount(0)
    if (inputRef.current) {
      inputRef.current.value = ''
    }

    if (uploaded.length > 0) {
      onChange?.([...items, ...uploaded])
    }
    if (failed.length > 0) {
      setError(`Some uploads failed — ${failed.join(' | ')}`)
    }
  }

  const handleZoneDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setDraggingZone(false)
    if (event.dataTransfer?.files?.length) {
      void uploadFiles(event.dataTransfer.files)
    }
  }

  const updateItem = (index, patch) => {
    const next = items.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item,
    )
    onChange?.(next)
  }

  const removeItem = (index) => {
    onChange?.(items.filter((_, idx) => idx !== index))
  }

  const moveItem = (from, to) => {
    if (from === to || to < 0 || to >= items.length) return
    const next = [...items]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    onChange?.(next)
  }

  const handleDragStart = (event, index) => {
    setDragIndex(index)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }

  const handleDragOver = (event, index) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (dropIndex !== index) {
      setDropIndex(index)
    }
  }

  const handleDropItem = (event, index) => {
    event.preventDefault()
    const from = dragIndex ?? Number(event.dataTransfer.getData('text/plain'))
    setDragIndex(null)
    setDropIndex(null)
    if (Number.isInteger(from) && from >= 0 && from < items.length) {
      moveItem(from, index)
    }
  }

  const handleDragEnd = () => {
    setDragIndex(null)
    setDropIndex(null)
  }

  return (
    <div className="space-y-2 text-xs">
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
        <span className="shrink-0 text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
          {items.length} {items.length === 1 ? 'image' : 'images'}
        </span>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDraggingZone(true)
        }}
        onDragLeave={() => setDraggingZone(false)}
        onDrop={handleZoneDrop}
        className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-4 text-center transition ${
          draggingZone
            ? 'border-[#009688] bg-[#009688]/5 dark:border-[#80CBC4] dark:bg-[#80CBC4]/10'
            : 'border-[#CFD8DC] bg-[#FAFAFA] hover:border-[#009688]/60 dark:border-white/15 dark:bg-[#0F111A] dark:hover:border-[#80CBC4]/50'
        }`}
      >
        {uploadingCount > 0 ? (
          <div className="flex items-center gap-2 py-1 text-xs text-[#00897B] dark:text-[#80CBC4]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>
              Uploading {uploadingCount}{' '}
              {uploadingCount === 1 ? 'image' : 'images'}...
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <ImagePlus className="h-4 w-4 text-[#607D8B] dark:text-[#8F93A2]" />
            <span className="text-xs text-[#37474F] dark:text-[#EEFFFF]">
              Drop multiple images here or
            </span>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="cursor-pointer rounded-md border border-[#CFD8DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#37474F] transition hover:border-[#009688] hover:text-[#00897B] dark:border-white/15 dark:bg-[#161925] dark:text-[#EEFFFF] dark:hover:border-[#80CBC4] dark:hover:text-[#80CBC4]"
            >
              Browse Images
            </button>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        onChange={(e) => {
          if (e.target.files?.length) {
            void uploadFiles(e.target.files)
          }
        }}
        className="hidden"
      />

      {/* Thumbnail Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {items.map((item, idx) => {
            const isDragging = dragIndex === idx
            const isDropTarget = dropIndex === idx && dragIndex !== null && dragIndex !== idx
            return (
              <div
                key={`${item.src}-${idx}`}
                draggable
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragLeave={() => {
                  if (dropIndex === idx) setDropIndex(null)
                }}
                onDrop={(e) => handleDropItem(e, idx)}
                onDragEnd={handleDragEnd}
                className={`group overflow-hidden rounded-lg border bg-white transition dark:bg-[#0F111A] ${
                  isDropTarget
                    ? 'border-[#009688] ring-2 ring-[#009688]/30 dark:border-[#80CBC4] dark:ring-[#80CBC4]/30'
                    : 'border-[#CFD8DC] dark:border-white/15'
                } ${isDragging ? 'opacity-50' : ''}`}
              >
                <div className="relative aspect-video bg-[#ECEFF1] dark:bg-[#161925]">
                  {safeUrl(item.src) ? (
                    <img
                      src={safeUrl(item.src)}
                      alt={item.alt || item.caption || `Screenshot ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      Invalid image URL
                    </div>
                  )}
                  <div className="absolute top-1.5 left-1.5 flex cursor-grab items-center gap-0.5 rounded bg-slate-950/65 px-1.5 py-0.5 text-[10px] font-medium text-white active:cursor-grabbing">
                    <GripVertical className="h-3 w-3" />
                    <span>{idx + 1}</span>
                  </div>
                  <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, idx - 1)}
                      disabled={idx === 0}
                      aria-label="Move image up"
                      className="cursor-pointer rounded bg-slate-950/65 p-1 text-white transition hover:bg-slate-950 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, idx + 1)}
                      disabled={idx === items.length - 1}
                      aria-label="Move image down"
                      className="cursor-pointer rounded bg-slate-950/65 p-1 text-white transition hover:bg-slate-950 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      aria-label="Remove screenshot"
                      className="cursor-pointer rounded bg-rose-600/90 p-1 text-white transition hover:bg-rose-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="p-2">
                  <input
                    type="text"
                    value={item.caption || ''}
                    onChange={(e) =>
                      updateItem(idx, {
                        caption: e.target.value,
                        alt: item.alt || e.target.value || `Screenshot ${idx + 1}`,
                      })
                    }
                    placeholder="Add a caption..."
                    className="w-full rounded border border-[#CFD8DC] bg-[#FAFAFA] px-2.5 py-1.5 text-[11px] text-[#37474F] focus:border-[#009688] focus:outline-none dark:border-white/10 dark:bg-[#161925] dark:text-[#EEFFFF] dark:focus:border-[#80CBC4]"
                  />
                </div>
              </div>
            )
          })}
        </div>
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

export default ScreenshotsEditor
