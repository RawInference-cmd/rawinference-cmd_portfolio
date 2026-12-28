import express from 'express'
import { getDb, safeJsonParse } from '../db.js'
import { DEFAULT_THEME_CONFIG } from '../seed.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

function rowToTheme(row) {
  if (!row) return null
  return {
    id: row.id,
    presetName: row.preset_name,
    mode: row.mode,
    tokens: safeJsonParse(row.tokens_json, DEFAULT_THEME_CONFIG.tokens),
    typography: safeJsonParse(row.typography_json, DEFAULT_THEME_CONFIG.typography),
    ui: safeJsonParse(row.ui_json, DEFAULT_THEME_CONFIG.ui),
    layoutVariant: row.layout_variant,
    sections: safeJsonParse(row.sections_json, DEFAULT_THEME_CONFIG.sections),
    updatedAt: row.updated_at,
  }
}

router.use(requireAuth)

router.get('/draft', (_req, res) => {
  const db = getDb()
  const draft = rowToTheme(db.prepare("SELECT * FROM theme_config WHERE id = 'draft'").get())
  const published = rowToTheme(
    db.prepare("SELECT * FROM theme_config WHERE id = 'published'").get()
  )
  res.json({ draft, published })
})

function sanitizeHexTokens(raw) {
  const out = { ...DEFAULT_THEME_CONFIG.tokens }
  if (!raw || typeof raw !== 'object') return out
  for (const key of Object.keys(out)) {
    const val = raw[key]
    if (typeof val === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(val.trim())) {
      out[key] = val.trim()
    }
  }
  return out
}

router.put('/draft', (req, res) => {
  const db = getDb()
  const body = req.body || {}
  const presetName = String(body.presetName || 'Custom').slice(0, 60)
  const mode = body.mode === 'dark' ? 'dark' : 'light'
  const tokens = sanitizeHexTokens(body.tokens)
  const allowedFonts = ['JetBrains Mono', 'Inter', 'Space Grotesk', 'Plus Jakarta Sans']
  const typography = {
    headingFont: allowedFonts.includes(body.typography?.headingFont)
      ? body.typography.headingFont
      : 'JetBrains Mono',
    bodyFont: allowedFonts.includes(body.typography?.bodyFont)
      ? body.typography.bodyFont
      : 'JetBrains Mono',
    baseScale: Math.min(1.3, Math.max(0.8, Number(body.typography?.baseScale) || 1)),
  }
  const ui = {
    radius: ['sharp', 'rounded', 'pill'].includes(body.ui?.radius) ? body.ui.radius : 'rounded',
    cardStyle: ['bordered', 'glass', 'elevated'].includes(body.ui?.cardStyle)
      ? body.ui.cardStyle
      : 'bordered',
  }
  const layoutVariant = ['terminal', 'bento', 'split'].includes(body.layoutVariant)
    ? body.layoutVariant
    : 'terminal'
  const sections = Array.isArray(body.sections)
    ? body.sections.slice(0, 20).map((s, idx) => ({
        id: String(s?.id || `sec-${idx}`).slice(0, 40),
        label: String(s?.label || 'Section').slice(0, 40),
        visible: s?.visible !== false,
        order: idx,
      }))
    : DEFAULT_THEME_CONFIG.sections

  db.prepare(`
    UPDATE theme_config
    SET preset_name = ?, mode = ?, tokens_json = ?, typography_json = ?,
        ui_json = ?, layout_variant = ?, sections_json = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 'draft'
  `).run(
    presetName,
    mode,
    JSON.stringify(tokens),
    JSON.stringify(typography),
    JSON.stringify(ui),
    layoutVariant,
    JSON.stringify(sections)
  )

  const draft = rowToTheme(db.prepare("SELECT * FROM theme_config WHERE id = 'draft'").get())
  res.json({ ok: true, draft })
})

router.post('/publish', (_req, res) => {
  const db = getDb()
  const draftRow = db.prepare("SELECT * FROM theme_config WHERE id = 'draft'").get()
  if (!draftRow) {
    res.status(404).json({ error: 'Draft theme not found.' })
    return
  }

  db.prepare(`
    UPDATE theme_config
    SET preset_name = ?, mode = ?, tokens_json = ?, typography_json = ?,
        ui_json = ?, layout_variant = ?, sections_json = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 'published'
  `).run(
    draftRow.preset_name,
    draftRow.mode,
    draftRow.tokens_json,
    draftRow.typography_json,
    draftRow.ui_json,
    draftRow.layout_variant,
    draftRow.sections_json
  )

  const published = rowToTheme(
    db.prepare("SELECT * FROM theme_config WHERE id = 'published'").get()
  )
  res.json({ ok: true, published })
})

router.post('/reset', (_req, res) => {
  const db = getDb()
  const stmt = db.prepare(`
    UPDATE theme_config
    SET preset_name = ?, mode = ?, tokens_json = ?, typography_json = ?,
        ui_json = ?, layout_variant = ?, sections_json = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `)

  for (const id of ['draft', 'published']) {
    stmt.run(
      DEFAULT_THEME_CONFIG.preset_name,
      DEFAULT_THEME_CONFIG.mode,
      JSON.stringify(DEFAULT_THEME_CONFIG.tokens),
      JSON.stringify(DEFAULT_THEME_CONFIG.typography),
      JSON.stringify(DEFAULT_THEME_CONFIG.ui),
      DEFAULT_THEME_CONFIG.layout_variant,
      JSON.stringify(DEFAULT_THEME_CONFIG.sections),
      id
    )
  }

  const draft = rowToTheme(db.prepare("SELECT * FROM theme_config WHERE id = 'draft'").get())
  res.json({ ok: true, draft, published: draft })
})

export default router
