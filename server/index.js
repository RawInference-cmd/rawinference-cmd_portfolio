import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { seedDatabase } from './seed.js'
import { getDb } from './db.js'
import { requireAuth, requireSameOrigin } from './middleware/auth.js'
import authRouter from './routes/auth.js'
import publicRouter from './routes/public.js'
import themeRouter from './routes/theme.js'
import adminRouter from './routes/admin.js'
import syncRouter from './routes/sync.js'
import uploadRouter, { UPLOADS_DIR } from './routes/upload.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.join(__dirname, '..')
const DIST_DIR = path.join(ROOT_DIR, 'dist')

seedDatabase()
fs.mkdirSync(UPLOADS_DIR, { recursive: true })

const app = express()
app.disable('x-powered-by')

// Baseline HTTP security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  if (process.env.NODE_ENV === 'production') {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data: blob:; object-src 'self'; frame-src 'self'; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'self';"
    )
  }
  next()
})

app.use(cookieParser())
// Serve uploaded media safely with nosniff
app.use(
  '/uploads',
  (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    next()
  },
  express.static(UPLOADS_DIR, { index: false, dotfiles: 'ignore' })
)
// Mount upload router BEFORE global 100kb express.json() so binary uploads up to 5MB succeed
app.use('/api/admin', requireSameOrigin, uploadRouter)
// Tight global body limit; raise only on the authenticated LinkedIn import route
app.use('/api/admin/sync/import/linkedin', express.json({ limit: '1mb' }))
app.use(express.json({ limit: '100kb' }))
app.use('/api', requireSameOrigin)

app.use('/api/auth', authRouter)
app.use('/api/admin/theme', themeRouter)
app.use('/api/admin', syncRouter)
app.use('/api/admin', adminRouter)
app.use('/api', publicRouter)

app.get('/api/admin/overview', requireAuth, (req, res) => {
  const db = getDb()
  const counts = {
    projects: db.prepare('SELECT COUNT(*) AS c FROM projects').get().c,
    certificates: db.prepare('SELECT COUNT(*) AS c FROM certificates').get().c,
    skills: db.prepare('SELECT COUNT(*) AS c FROM skills').get().c,
    skillCategories: db.prepare('SELECT COUNT(*) AS c FROM skill_categories').get().c,
    experience: db
      .prepare("SELECT COUNT(*) AS c FROM timeline_items WHERE kind = 'experience'")
      .get().c,
    education: db
      .prepare("SELECT COUNT(*) AS c FROM timeline_items WHERE kind = 'education'")
      .get().c,
    notes: db.prepare('SELECT COUNT(*) AS c FROM notes').get().c,
    languages: db.prepare('SELECT COUNT(*) AS c FROM languages').get().c,
    stats: db.prepare('SELECT COUNT(*) AS c FROM stats').get().c,
    pendingSuggestions: db
      .prepare("SELECT COUNT(*) AS c FROM suggestions WHERE status = 'pending'")
      .get().c,
  }
  res.json({ ok: true, user: req.admin, counts })
})

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      next()
      return
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

// Global error handler preventing stack/internal detail leaks
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON payload.' })
    return
  }
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request payload too large.' })
    return
  }
  console.error('[server] Unhandled error:', err?.message || err)
  res.status(500).json({ error: 'Internal server error.' })
})

const PORT = Number(process.env.PORT) || 3001
const HOST = process.env.HOST || '127.0.0.1'
const server = app.listen(PORT, HOST, () => {
  console.log(`[server] rawinference-cmd API running at http://${HOST}:${PORT}`)
})

let shuttingDown = false
function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`[server] Received ${signal}, shutting down gracefully...`)

  const forceTimer = setTimeout(() => {
    console.error('[server] Forced exit after shutdown timeout.')
    process.exit(1)
  }, 5000)
  forceTimer.unref()

  server.close(() => {
    try {
      getDb().close()
    } catch (err) {
      console.error('[server] Error closing SQLite:', err?.message || err)
    }
    clearTimeout(forceTimer)
    process.exit(0)
  })
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
