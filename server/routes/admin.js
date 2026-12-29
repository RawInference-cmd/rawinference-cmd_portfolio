import express from 'express'
import crypto from 'node:crypto'
import { getDb, safeJsonParse } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { exportLiveSnapshot } from '../export-snapshot.js'

const router = express.Router()
router.use(requireAuth)

function slugify(str) {
  return String(str || 'item')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function makeId(prefix, seed) {
  const base = slugify(seed)
  return base || `${prefix}-${crypto.randomBytes(3).toString('hex')}`
}

// ── Profile & SEO ──────────────────────────────────────────────
router.get('/profile', (_req, res) => {
  const db = getDb()
  const row = db.prepare('SELECT * FROM profile WHERE id = 1').get()
  if (!row) {
    res.status(404).json({ error: 'Profile not found.' })
    return
  }
  res.json({
    profile: {
      name: row.name,
      handle: row.handle,
      brand: row.brand,
      brandPrompt: row.brand_prompt,
      legacyHandle: row.legacy_handle,
      role: row.role,
      location: row.location,
      availability: row.availability,
      tagline: row.tagline,
      summary: row.summary,
      bio: safeJsonParse(row.bio_json, []),
      email: row.email,
      github: row.github,
      website: row.website,
      avatarUrl: row.avatar_url,
      resumeUrl: row.resume_url,
      ctaPrimary: safeJsonParse(row.cta_primary_json, {}),
      ctaSecondary: safeJsonParse(row.cta_secondary_json, {}),
      seo: safeJsonParse(row.seo_json, {}),
    },
  })
})

router.put('/profile', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(`
    UPDATE profile SET
      name = ?, handle = ?, brand = ?, brand_prompt = ?, legacy_handle = ?,
      role = ?, location = ?, availability = ?, tagline = ?, summary = ?,
      bio_json = ?, email = ?, github = ?, website = ?, avatar_url = ?,
      resume_url = ?, cta_primary_json = ?, cta_secondary_json = ?,
      seo_json = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(
    String(b.name || ''),
    String(b.handle || ''),
    String(b.brand || b.handle || ''),
    String(b.brandPrompt || ''),
    String(b.legacyHandle || ''),
    String(b.role || ''),
    String(b.location || ''),
    String(b.availability || ''),
    String(b.tagline || ''),
    String(b.summary || ''),
    JSON.stringify(Array.isArray(b.bio) ? b.bio : []),
    String(b.email || ''),
    String(b.github || ''),
    String(b.website || ''),
    String(b.avatarUrl || ''),
    String(b.resumeUrl || ''),
    JSON.stringify(b.ctaPrimary || {}),
    JSON.stringify(b.ctaSecondary || {}),
    JSON.stringify(b.seo || {})
  )
  res.json({ ok: true })
})

// ── Reorder Helper ─────────────────────────────────────────────
const REORDER_TABLES = {
  socials: 'social_links',
  'skill-categories': 'skill_categories',
  skill_categories: 'skill_categories',
  skills: 'skills',
  timeline: 'timeline_items',
  projects: 'projects',
  certificates: 'certificates',
  notes: 'notes',
  languages: 'languages',
  stats: 'stats',
}

router.post('/reorder', (req, res) => {
  const { table, orderedIds } = req.body || {}
  if (
    typeof table !== 'string' ||
    !Object.hasOwn(REORDER_TABLES, table) ||
    !Array.isArray(orderedIds)
  ) {
    res.status(400).json({ error: 'Invalid table or orderedIds array.' })
    return
  }
  const sqlTable = REORDER_TABLES[table]
  const db = getDb()
  const stmt = db.prepare(`UPDATE ${sqlTable} SET sort_order = ? WHERE id = ?`)
  db.exec('BEGIN')
  try {
    orderedIds.slice(0, 500).forEach((id, idx) => stmt.run(idx, id))
    db.exec('COMMIT')
    res.json({ ok: true })
  } catch {
    db.exec('ROLLBACK')
    res.status(500).json({ error: 'Reorder failed.' })
  }
})

// ── Bulk Actions Helper ────────────────────────────────────────
router.post('/bulk', (req, res) => {
  const { table, action, ids } = req.body || {}
  if (typeof table !== 'string' || !Object.hasOwn(REORDER_TABLES, table)) {
    res.status(400).json({ error: 'Invalid table.' })
    return
  }
  if (!['delete', 'show', 'hide'].includes(action)) {
    res.status(400).json({ error: 'Invalid action. Use delete, show, or hide.' })
    return
  }
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500) {
    res.status(400).json({ error: 'ids must be a non-empty array (max 500).' })
    return
  }

  const sqlTable = REORDER_TABLES[table]
  const uniqueIds = [...new Set(ids.map((id) => (sqlTable === 'skills' ? Number(id) : String(id || '').trim())).filter((id) => (sqlTable === 'skills' ? Number.isInteger(id) && id > 0 : Boolean(id))))]
  if (uniqueIds.length === 0) {
    res.status(400).json({ error: 'No valid ids provided.' })
    return
  }

  const db = getDb()
  let stmt
  if (action === 'delete') {
    stmt = db.prepare(`DELETE FROM ${sqlTable} WHERE id = ?`)
  } else {
    const visibleVal = action === 'show' ? 1 : 0
    stmt = db.prepare(`UPDATE ${sqlTable} SET is_visible = ${visibleVal} WHERE id = ?`)
  }

  let affected = 0
  db.exec('BEGIN')
  try {
    for (const id of uniqueIds) {
      const info = stmt.run(id)
      affected += Number(info.changes || 0)
    }
    db.exec('COMMIT')
    res.json({ ok: true, affected })
  } catch {
    db.exec('ROLLBACK')
    res.status(500).json({ error: 'Bulk operation failed.' })
  }
})

// ── Social Links ───────────────────────────────────────────────
router.get('/socials', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM social_links ORDER BY sort_order ASC')
    .all()
    .map((r) => ({
      id: r.id,
      label: r.label,
      handle: r.handle,
      url: r.url,
      iconKey: r.icon_key,
      isVisible: Boolean(r.is_visible),
      sortOrder: r.sort_order,
    }))
  res.json({ items: rows })
})

router.post('/socials', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  const id = b.id || makeId('social', b.label)
  const order = db.prepare('SELECT COUNT(*) AS c FROM social_links').get().c
  db.prepare(
    'INSERT INTO social_links (id, label, handle, url, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, b.label || '', b.handle || '', b.url || '', b.iconKey || 'github', b.isVisible === false ? 0 : 1, order)
  res.status(201).json({ ok: true, id })
})

router.put('/socials/:id', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(
    'UPDATE social_links SET label = ?, handle = ?, url = ?, icon_key = ?, is_visible = ? WHERE id = ?'
  ).run(b.label || '', b.handle || '', b.url || '', b.iconKey || 'github', b.isVisible === false ? 0 : 1, req.params.id)
  res.json({ ok: true })
})

router.delete('/socials/:id', (req, res) => {
  getDb().prepare('DELETE FROM social_links WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ── Skill Categories & Skills ──────────────────────────────────
router.get(['/skill-categories', '/skill_categories'], (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM skill_categories ORDER BY sort_order ASC')
    .all()
    .map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      accentGradient: r.accent_gradient || '',
      iconKey: r.icon_key || 'layers',
      isVisible: Boolean(r.is_visible),
      sortOrder: r.sort_order,
    }))
  res.json({ items: rows })
})

router.post(['/skill-categories', '/skill_categories'], (req, res) => {
  const db = getDb()
  const b = req.body || {}
  const id = b.id || makeId('cat', b.title)
  const order = db.prepare('SELECT COUNT(*) AS c FROM skill_categories').get().c
  db.prepare(
    'INSERT INTO skill_categories (id, title, description, accent_gradient, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    b.title || '',
    b.description || '',
    b.accentGradient || '',
    b.iconKey || 'layers',
    b.isVisible === false ? 0 : 1,
    order
  )
  res.status(201).json({ ok: true, id })
})

router.put(['/skill-categories/:id', '/skill_categories/:id'], (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(
    'UPDATE skill_categories SET title = ?, description = ?, accent_gradient = ?, icon_key = ?, is_visible = ? WHERE id = ?'
  ).run(
    b.title || '',
    b.description || '',
    b.accentGradient || '',
    b.iconKey || 'layers',
    b.isVisible === false ? 0 : 1,
    req.params.id
  )
  res.json({ ok: true })
})

router.delete(['/skill-categories/:id', '/skill_categories/:id'], (req, res) => {
  getDb().prepare('DELETE FROM skill_categories WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

router.get('/skills', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM skills ORDER BY category_id ASC, sort_order ASC')
    .all()
    .map((r) => ({
      id: r.id,
      categoryId: r.category_id,
      name: r.name,
      level: r.level,
      score: r.score,
      iconKey: r.icon_key,
      isVisible: Boolean(r.is_visible),
      sortOrder: r.sort_order,
    }))
  res.json({ items: rows })
})

router.post('/skills', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  const order = db.prepare('SELECT COUNT(*) AS c FROM skills').get().c
  const result = db
    .prepare(
      'INSERT INTO skills (category_id, name, level, score, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      b.categoryId || 'frontend',
      b.name || '',
      b.level || 'Proficient',
      Number(b.score) || 75,
      b.iconKey || 'code',
      b.isVisible === false ? 0 : 1,
      order
    )
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) })
})

router.put('/skills/:id', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(
    'UPDATE skills SET category_id = ?, name = ?, level = ?, score = ?, icon_key = ?, is_visible = ? WHERE id = ?'
  ).run(
    b.categoryId || 'frontend',
    b.name || '',
    b.level || 'Proficient',
    Number(b.score) || 75,
    b.iconKey || 'code',
    b.isVisible === false ? 0 : 1,
    Number(req.params.id)
  )
  res.json({ ok: true })
})

router.delete('/skills/:id', (req, res) => {
  getDb().prepare('DELETE FROM skills WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

// ── Timeline (Experience & Education) ──────────────────────────
router.get('/timeline', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM timeline_items ORDER BY sort_order ASC')
    .all()
    .map((r) => ({
      id: r.id,
      kind: r.kind,
      role: r.role,
      organization: r.organization,
      period: r.period,
      location: r.location,
      type: r.type,
      summary: r.summary,
      highlights: safeJsonParse(r.highlights_json, []),
      stack: safeJsonParse(r.stack_json, []),
      isVisible: Boolean(r.is_visible),
      sortOrder: r.sort_order,
    }))
  res.json({ items: rows })
})

router.post('/timeline', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  const id = b.id || `${makeId('tl', b.role)}-${crypto.randomBytes(2).toString('hex')}`
  const order = db.prepare('SELECT COUNT(*) AS c FROM timeline_items').get().c
  db.prepare(`
    INSERT INTO timeline_items (
      id, kind, role, organization, period, location, type, summary,
      highlights_json, stack_json, is_visible, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    b.kind === 'education' ? 'education' : 'experience',
    b.role || '',
    b.organization || '',
    b.period || '',
    b.location || '',
    b.type || '',
    b.summary || '',
    JSON.stringify(Array.isArray(b.highlights) ? b.highlights : []),
    JSON.stringify(Array.isArray(b.stack) ? b.stack : []),
    b.isVisible === false ? 0 : 1,
    order
  )
  res.status(201).json({ ok: true, id })
})

router.put('/timeline/:id', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(`
    UPDATE timeline_items SET
      kind = ?, role = ?, organization = ?, period = ?, location = ?,
      type = ?, summary = ?, highlights_json = ?, stack_json = ?, is_visible = ?
    WHERE id = ?
  `).run(
    b.kind === 'education' ? 'education' : 'experience',
    b.role || '',
    b.organization || '',
    b.period || '',
    b.location || '',
    b.type || '',
    b.summary || '',
    JSON.stringify(Array.isArray(b.highlights) ? b.highlights : []),
    JSON.stringify(Array.isArray(b.stack) ? b.stack : []),
    b.isVisible === false ? 0 : 1,
    req.params.id
  )
  res.json({ ok: true })
})

router.delete('/timeline/:id', (req, res) => {
  getDb().prepare('DELETE FROM timeline_items WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ── Projects ───────────────────────────────────────────────────
router.get('/projects', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM projects ORDER BY sort_order ASC')
    .all()
    .map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      category: r.category,
      shortDescription: r.short_description,
      description: r.description,
      highlights: safeJsonParse(r.highlights_json, []),
      techStack: safeJsonParse(r.tech_stack_json, []),
      liveUrl: r.live_url,
      repoUrl: r.repo_url,
      coverImage: r.cover_image || '',
      screenshots: safeJsonParse(r.screenshots_json, []),
      featured: Boolean(r.featured),
      isVisible: Boolean(r.is_visible),
      sortOrder: r.sort_order,
    }))
  res.json({ items: rows })
})

router.post('/projects', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  const id = b.id || `${makeId('proj', b.title)}-${crypto.randomBytes(2).toString('hex')}`
  const order = db.prepare('SELECT COUNT(*) AS c FROM projects').get().c
  db.prepare(`
    INSERT INTO projects (
      id, slug, title, category, short_description, description,
      highlights_json, tech_stack_json, live_url, repo_url, cover_image,
      screenshots_json, thumbnail_preset_json, featured, is_visible, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slugify(b.slug || b.title || id),
    b.title || '',
    b.category || 'Full-Stack SaaS',
    b.shortDescription || '',
    b.description || '',
    JSON.stringify(Array.isArray(b.highlights) ? b.highlights : []),
    JSON.stringify(Array.isArray(b.techStack) ? b.techStack : []),
    b.liveUrl || '',
    b.repoUrl || '',
    String(b.coverImage || ''),
    JSON.stringify(Array.isArray(b.screenshots) ? b.screenshots : []),
    JSON.stringify(
      b.thumbnailPreset || {
        gradient: 'from-[#00897B] via-[#1E88E5] to-[#37474F]',
        label: 'PROJECT',
      }
    ),
    b.featured ? 1 : 0,
    b.isVisible === false ? 0 : 1,
    order
  )
  res.status(201).json({ ok: true, id })
})

router.put('/projects/:id', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(`
    UPDATE projects SET
      title = ?, category = ?, short_description = ?, description = ?,
      highlights_json = ?, tech_stack_json = ?, live_url = ?, repo_url = ?,
      cover_image = ?, featured = ?, is_visible = ?
    WHERE id = ?
  `).run(
    b.title || '',
    b.category || 'Full-Stack SaaS',
    b.shortDescription || '',
    b.description || '',
    JSON.stringify(Array.isArray(b.highlights) ? b.highlights : []),
    JSON.stringify(Array.isArray(b.techStack) ? b.techStack : []),
    b.liveUrl || '',
    b.repoUrl || '',
    String(b.coverImage || ''),
    b.featured ? 1 : 0,
    b.isVisible === false ? 0 : 1,
    req.params.id
  )
  res.json({ ok: true })
})

router.delete('/projects/:id', (req, res) => {
  getDb().prepare('DELETE FROM projects WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ── Certificates & Badges ──────────────────────────────────────
router.get('/certificates', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM certificates ORDER BY sort_order ASC')
    .all()
    .map((r) => ({
      id: r.id,
      title: r.title,
      issuer: r.issuer,
      category: r.category,
      badgeText: r.badge_text,
      issueDate: r.issue_date,
      credentialId: r.credential_id,
      verifyUrl: r.verify_url,
      imageUrl: r.image_url,
      sourcePlatform: r.source_platform,
      summary: r.summary,
      highlights: safeJsonParse(r.highlights_json, []),
      isVisible: Boolean(r.is_visible),
      sortOrder: r.sort_order,
    }))
  res.json({ items: rows })
})

router.post('/certificates', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  const id = b.id || `${makeId('cert', b.title)}-${crypto.randomBytes(2).toString('hex')}`
  const order = db.prepare('SELECT COUNT(*) AS c FROM certificates').get().c
  db.prepare(`
    INSERT INTO certificates (
      id, title, issuer, category, badge_text, issue_date, credential_id,
      verify_url, image_url, source_platform, external_id, summary,
      highlights_json, visual_preset_json, is_visible, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    b.title || '',
    b.issuer || '',
    b.category || 'Cloud / AI',
    b.badgeText || '',
    b.issueDate || '',
    b.credentialId || '',
    b.verifyUrl || '',
    b.imageUrl || '',
    b.sourcePlatform || 'manual',
    b.externalId || id,
    b.summary || '',
    JSON.stringify(Array.isArray(b.highlights) ? b.highlights : []),
    JSON.stringify({}),
    b.isVisible === false ? 0 : 1,
    order
  )
  res.status(201).json({ ok: true, id })
})

router.put('/certificates/:id', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(`
    UPDATE certificates SET
      title = ?, issuer = ?, category = ?, badge_text = ?, issue_date = ?,
      credential_id = ?, verify_url = ?, image_url = ?, source_platform = ?,
      summary = ?, highlights_json = ?, is_visible = ?
    WHERE id = ?
  `).run(
    b.title || '',
    b.issuer || '',
    b.category || '',
    b.badgeText || '',
    b.issueDate || '',
    b.credentialId || '',
    b.verifyUrl || '',
    b.imageUrl || '',
    b.sourcePlatform || 'manual',
    b.summary || '',
    JSON.stringify(Array.isArray(b.highlights) ? b.highlights : []),
    b.isVisible === false ? 0 : 1,
    req.params.id
  )
  res.json({ ok: true })
})

router.delete('/certificates/:id', (req, res) => {
  getDb().prepare('DELETE FROM certificates WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ── Notes / Blog ───────────────────────────────────────────────
router.get('/notes', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM notes ORDER BY sort_order ASC')
    .all()
    .map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      date: r.date,
      readTime: r.read_time,
      tags: safeJsonParse(r.tags_json, []),
      summary: r.summary,
      content: safeJsonParse(r.content_json, []),
      coverImage: r.cover_image || '',
      isVisible: Boolean(r.is_visible),
      sortOrder: r.sort_order,
    }))
  res.json({ items: rows })
})

router.post('/notes', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  const slug = slugify(b.slug || b.title || 'note')
  const id = `${slug}-${crypto.randomBytes(2).toString('hex')}`
  const order = db.prepare('SELECT COUNT(*) AS c FROM notes').get().c
  db.prepare(`
    INSERT INTO notes (
      id, slug, title, date, read_time, tags_json, summary, content_json, cover_image, is_visible, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slug,
    b.title || '',
    b.date || new Date().toISOString().slice(0, 10),
    b.readTime || '3 min read',
    JSON.stringify(Array.isArray(b.tags) ? b.tags : []),
    b.summary || '',
    JSON.stringify(Array.isArray(b.content) ? b.content : []),
    String(b.coverImage || ''),
    b.isVisible === false ? 0 : 1,
    order
  )
  res.status(201).json({ ok: true, id, slug })
})

router.put('/notes/:id', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(`
    UPDATE notes SET
      slug = ?, title = ?, date = ?, read_time = ?, tags_json = ?,
      summary = ?, content_json = ?, cover_image = ?, is_visible = ?
    WHERE id = ?
  `).run(
    slugify(b.slug || b.title || req.params.id),
    b.title || '',
    b.date || '',
    b.readTime || '3 min read',
    JSON.stringify(Array.isArray(b.tags) ? b.tags : []),
    b.summary || '',
    JSON.stringify(Array.isArray(b.content) ? b.content : []),
    String(b.coverImage || ''),
    b.isVisible === false ? 0 : 1,
    req.params.id
  )
  res.json({ ok: true })
})

router.delete('/notes/:id', (req, res) => {
  getDb().prepare('DELETE FROM notes WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ── Languages ──────────────────────────────────────────────────
router.get('/languages', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM languages ORDER BY sort_order ASC')
    .all()
    .map((r) => ({
      id: r.id,
      name: r.name,
      level: r.level,
      isVisible: Boolean(r.is_visible),
      sortOrder: r.sort_order,
    }))
  res.json({ items: rows })
})

router.post('/languages', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  const id = b.id || makeId('lang', b.name)
  const order = db.prepare('SELECT COUNT(*) AS c FROM languages').get().c
  db.prepare(
    'INSERT INTO languages (id, name, level, is_visible, sort_order) VALUES (?, ?, ?, ?, ?)'
  ).run(id, b.name || '', b.level || 'Fluent', b.isVisible === false ? 0 : 1, order)
  res.status(201).json({ ok: true, id })
})

router.put('/languages/:id', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(
    'UPDATE languages SET name = ?, level = ?, is_visible = ? WHERE id = ?'
  ).run(b.name || '', b.level || 'Fluent', b.isVisible === false ? 0 : 1, req.params.id)
  res.json({ ok: true })
})

router.delete('/languages/:id', (req, res) => {
  getDb().prepare('DELETE FROM languages WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ── Stats ──────────────────────────────────────────────────────
router.get('/stats', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM stats ORDER BY sort_order ASC')
    .all()
    .map((r) => ({
      id: r.id,
      value: r.value,
      label: r.label,
      detail: r.detail || '',
      isVisible: Boolean(r.is_visible),
      sortOrder: r.sort_order,
    }))
  res.json({ items: rows })
})

router.post('/stats', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  const id = b.id || makeId('stat', b.label || b.value)
  const order = db.prepare('SELECT COUNT(*) AS c FROM stats').get().c
  db.prepare(
    'INSERT INTO stats (id, value, label, detail, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, b.value || '', b.label || '', b.detail || '', b.isVisible === false ? 0 : 1, order)
  res.status(201).json({ ok: true, id })
})

router.put('/stats/:id', (req, res) => {
  const db = getDb()
  const b = req.body || {}
  db.prepare(
    'UPDATE stats SET value = ?, label = ?, detail = ?, is_visible = ? WHERE id = ?'
  ).run(b.value || '', b.label || '', b.detail || '', b.isVisible === false ? 0 : 1, req.params.id)
  res.json({ ok: true })
})

router.delete('/stats/:id', (req, res) => {
  getDb().prepare('DELETE FROM stats WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ── Live Snapshot Export (for static Cloudflare deploys) ───────
router.post('/export-snapshot', (_req, res) => {
  try {
    const result = exportLiveSnapshot()
    res.json(result)
  } catch (err) {
    console.error('[server] Snapshot export failed:', err?.message || err)
    res.status(500).json({ error: 'Failed to export live snapshot.' })
  }
})

export default router
