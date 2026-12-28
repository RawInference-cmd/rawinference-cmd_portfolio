import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { seedDatabase } from './seed.js'
import { getDb } from './db.js'
import { requireAuth } from './middleware/auth.js'
import authRouter from './routes/auth.js'
import publicRouter from './routes/public.js'
import themeRouter from './routes/theme.js'
import adminRouter from './routes/admin.js'
import syncRouter from './routes/sync.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.join(__dirname, '..')
const DIST_DIR = path.join(ROOT_DIR, 'dist')

seedDatabase()

const app = express()
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())

app.use('/api/auth', authRouter)
app.use('/api/admin/theme', themeRouter)
app.use('/api/admin', syncRouter)
app.use('/api/admin', adminRouter)
app.use('/api', publicRouter)

// Protected Phase 1 overview check endpoint (extended in Phases 2–4)
app.get('/api/admin/overview', requireAuth, (req, res) => {
  const db = getDb()
  const counts = {
    projects: db.prepare('SELECT COUNT(*) AS c FROM projects').get().c,
    certificates: db.prepare('SELECT COUNT(*) AS c FROM certificates').get().c,
    skills: db.prepare('SELECT COUNT(*) AS c FROM skills').get().c,
    experience: db
      .prepare("SELECT COUNT(*) AS c FROM timeline_items WHERE kind = 'experience'")
      .get().c,
    education: db
      .prepare("SELECT COUNT(*) AS c FROM timeline_items WHERE kind = 'education'")
      .get().c,
    notes: db.prepare('SELECT COUNT(*) AS c FROM notes').get().c,
    pendingSuggestions: db
      .prepare("SELECT COUNT(*) AS c FROM suggestions WHERE status = 'pending'")
      .get().c,
  }
  res.json({ ok: true, user: req.admin, counts })
})

// Serve production build when present
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next()
      return
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

const PORT = Number(process.env.PORT) || 3001
app.listen(PORT, '127.0.0.1', () => {
  console.log(`[server] rawinference-cmd API running at http://127.0.0.1:${PORT}`)
})
