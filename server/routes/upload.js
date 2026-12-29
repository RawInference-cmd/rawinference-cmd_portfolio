import express from 'express'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { requireAuth } from '../middleware/auth.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const UPLOADS_DIR = path.join(__dirname, '..', 'uploads')

const ALLOWED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
]

const FILENAME_REGEX = /^[a-f0-9-]+\.(png|jpg|jpeg|webp|gif|pdf)$/i

const EXT_TO_MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
}

function detectMagicType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: '.png' }
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' }
  }

  // GIF: GIF87a or GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return { mime: 'image/gif', ext: '.gif' }
  }

  // WEBP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: '.webp' }
  }

  // PDF: %PDF-
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  ) {
    return { mime: 'application/pdf', ext: '.pdf' }
  }

  return null
}

function ensureUploadsDir() {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}

const router = express.Router()

router.post(
  '/upload',
  requireAuth,
  express.raw({ type: ALLOWED_TYPES, limit: '5mb' }),
  (req, res) => {
    const buffer = req.body
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      res.status(400).json({
        error: 'No valid binary file received. Supported types: PNG, JPEG, WEBP, GIF, PDF (max 5MB).',
      })
      return
    }

    const detected = detectMagicType(buffer)
    if (!detected) {
      res.status(415).json({
        error: 'Unsupported or disguised file format. File signature validation failed.',
      })
      return
    }

    const rawContentType = String(req.headers['content-type'] || '')
      .split(';')[0]
      .trim()
      .toLowerCase()
    if (rawContentType && rawContentType !== detected.mime) {
      res.status(415).json({
        error: 'Content-Type does not match file signature.',
      })
      return
    }

    ensureUploadsDir()
    const filename = `${crypto.randomUUID()}${detected.ext}`
    const targetPath = path.resolve(UPLOADS_DIR, filename)
    if (!targetPath.startsWith(path.resolve(UPLOADS_DIR) + path.sep)) {
      res.status(400).json({ error: 'Invalid filename.' })
      return
    }

    fs.writeFileSync(targetPath, buffer)
    res.status(201).json({
      ok: true,
      url: `/uploads/${filename}`,
      filename,
      mime: detected.mime,
      size: buffer.length,
    })
  }
)

router.get('/uploads', requireAuth, (_req, res) => {
  ensureUploadsDir()
  const entries = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true })
  const items = entries
    .filter((entry) => entry.isFile() && FILENAME_REGEX.test(entry.name))
    .map((entry) => {
      const fullPath = path.join(UPLOADS_DIR, entry.name)
      const stat = fs.statSync(fullPath)
      const ext = path.extname(entry.name).toLowerCase()
      return {
        filename: entry.name,
        url: `/uploads/${entry.name}`,
        mime: EXT_TO_MIME[ext] || 'application/octet-stream',
        size: stat.size,
        createdAt: stat.birthtime.toISOString(),
      }
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))

  res.json({ items })
})

router.delete('/uploads/:filename', requireAuth, (req, res) => {
  const { filename } = req.params
  if (!FILENAME_REGEX.test(filename)) {
    res.status(400).json({ error: 'Invalid filename.' })
    return
  }

  ensureUploadsDir()
  const resolvedDir = path.resolve(UPLOADS_DIR)
  const targetPath = path.resolve(UPLOADS_DIR, filename)
  if (!targetPath.startsWith(resolvedDir + path.sep)) {
    res.status(400).json({ error: 'Invalid file path.' })
    return
  }

  if (!fs.existsSync(targetPath)) {
    res.status(404).json({ error: 'File not found.' })
    return
  }
  const targetStat = fs.lstatSync(targetPath)
  if (!targetStat.isFile() || targetStat.isSymbolicLink()) {
    res.status(400).json({ error: 'Invalid file target.' })
    return
  }

  fs.unlinkSync(targetPath)
  res.json({ ok: true, filename })
})

export default router
