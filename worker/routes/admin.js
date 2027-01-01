import { rowToProfile } from '../db/client.js'
import {
  clampString,
  errorResponse,
  jsonResponse,
  sanitizeHttpUrl,
  sanitizeMediaUrl,
} from '../security.js'
import { parsePositiveId, readJsonBody } from './resources/helpers.js'

export async function handleAdminRoutes(request, env) {
  const url = new URL(request.url)
  const pathname = url.pathname
  const method = request.method.toUpperCase()
  if (pathname === '/api/admin/export-snapshot' && method === 'POST') {
    return jsonResponse({
      ok: true,
      live: true,
      mediaCount: 0,
      message: 'Already live on Cloudflare D1! All changes are published immediately.',
    })
  }
  if (pathname !== '/api/admin/overview' || method !== 'GET') return null

  const queries = [
    ['projects', 'SELECT COUNT(*) AS c FROM projects'],
    ['certificates', 'SELECT COUNT(*) AS c FROM certificates'],
    ['skills', 'SELECT COUNT(*) AS c FROM skills'],
    ['skillCategories', 'SELECT COUNT(*) AS c FROM skill_categories'],
    ['experience', "SELECT COUNT(*) AS c FROM timeline_items WHERE kind = 'experience'"],
    ['education', "SELECT COUNT(*) AS c FROM timeline_items WHERE kind = 'education'"],
    ['notes', 'SELECT COUNT(*) AS c FROM notes'],
    ['languages', 'SELECT COUNT(*) AS c FROM languages'],
    ['stats', 'SELECT COUNT(*) AS c FROM stats'],
    ['pendingSuggestions', "SELECT COUNT(*) AS c FROM suggestions WHERE status = 'pending'"],
  ]
  const values = await Promise.all(
    queries.map(([, sql]) => env.DB.prepare(sql).first())
  )
  return jsonResponse({
    counts: Object.fromEntries(queries.map(([key], index) => [key, values[index]?.c || 0])),
  })
}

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

export async function handleAdminResourceRoutes(request, env) {
  const url = new URL(request.url)
  const pathname = url.pathname.replace(/\/+$/, '') || '/'
  const method = request.method.toUpperCase()
  const db = env.DB
  if (pathname === '/api/admin/profile') {
    if (method === 'GET') {
      const row = await db.prepare('SELECT * FROM profile WHERE id = 1').first()
      if (!row) return errorResponse('Profile not found.', 404)
      return jsonResponse({ profile: rowToProfile(row) })
    }
    if (method === 'PUT') {
      const b = await readJsonBody(request, 200 * 1024, [
        'name', 'handle', 'brand', 'brandPrompt', 'legacyHandle', 'role', 'location',
        'availability', 'tagline', 'summary', 'bio', 'email', 'github', 'website',
        'avatarUrl', 'resumeUrl', 'ctaPrimary', 'ctaSecondary', 'seo',
      ])
      await db
        .prepare(
          `UPDATE profile SET
            name = ?, handle = ?, brand = ?, brand_prompt = ?, legacy_handle = ?,
            role = ?, location = ?, availability = ?, tagline = ?, summary = ?,
            bio_json = ?, email = ?, github = ?, website = ?, avatar_url = ?,
            resume_url = ?, cta_primary_json = ?, cta_secondary_json = ?,
            seo_json = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = 1`
        )
        .bind(
          clampString(b.name || '', 150),
          clampString(b.handle || '', 100),
          clampString(b.brand || b.handle || '', 100),
          clampString(b.brandPrompt || '', 100),
          clampString(b.legacyHandle || '', 100),
          clampString(b.role || '', 160),
          clampString(b.location || '', 120),
          clampString(b.availability || '', 160),
          clampString(b.tagline || '', 300),
          clampString(b.summary || '', 1500),
          JSON.stringify(Array.isArray(b.bio) ? b.bio : []),
          clampString(b.email || '', 200),
          sanitizeHttpUrl(b.github || '', { allowRelative: false }),
          sanitizeHttpUrl(b.website || '', { allowRelative: true, allowHash: true }),
          sanitizeMediaUrl(b.avatarUrl || ''),
          sanitizeHttpUrl(b.resumeUrl || '', { allowRelative: true }),
          JSON.stringify(b.ctaPrimary || {}),
          JSON.stringify(b.ctaSecondary || {}),
          JSON.stringify(b.seo || {})
        )
        .run()
      return jsonResponse({ ok: true })
    }
  }

  if (pathname === '/api/admin/reorder' && method === 'POST') {
    const { table, orderedIds } = await readJsonBody(request, 200 * 1024, ['table', 'orderedIds'])
    if (
      typeof table !== 'string' ||
      !Object.hasOwn(REORDER_TABLES, table) ||
      !Array.isArray(orderedIds)
    ) {
      return errorResponse('Invalid table or orderedIds array.', 400)
    }
    const sqlTable = REORDER_TABLES[table]
    const stmts = orderedIds
      .slice(0, 500)
      .map((id, idx) =>
        db.prepare(`UPDATE ${sqlTable} SET sort_order = ? WHERE id = ?`).bind(idx, id)
      )
    if (stmts.length > 0) await db.batch(stmts)
    return jsonResponse({ ok: true })
  }

  if (pathname === '/api/admin/bulk' && method === 'POST') {
    const { table, action, ids } = await readJsonBody(request, 200 * 1024, ['table', 'action', 'ids'])
    if (typeof table !== 'string' || !Object.hasOwn(REORDER_TABLES, table)) {
      return errorResponse('Invalid table.', 400)
    }
    if (!['delete', 'show', 'hide'].includes(action)) {
      return errorResponse('Invalid bulk action.', 400)
    }
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500) {
      return errorResponse('ids must be a non-empty array (max 500).', 400)
    }
    const sqlTable = REORDER_TABLES[table]
    const cleanIds = Array.from(
      new Set(
        table === 'skills'
          ? ids.map((id) => parsePositiveId(id)).filter((id) => id !== null)
          : ids.map((id) => String(id || '').trim()).filter(Boolean)
      )
    )
    if (cleanIds.length === 0) return errorResponse('No valid IDs provided.', 400)

    const stmts = cleanIds.map((id) => {
      if (action === 'delete') return db.prepare(`DELETE FROM ${sqlTable} WHERE id = ?`).bind(id)
      const vis = action === 'show' ? 1 : 0
      return db.prepare(`UPDATE ${sqlTable} SET is_visible = ? WHERE id = ?`).bind(vis, id)
    })
    await db.batch(stmts)
    return jsonResponse({ ok: true, affected: cleanIds.length })
  }
  return null
}
