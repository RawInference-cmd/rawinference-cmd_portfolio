import { safeJsonParse } from '../../db/client.js'
import {
  clampString,
  jsonResponse,
  sanitizeStringArray,
} from '../../security.js'
import { makeId, readJsonBody } from './helpers.js'

export async function handleTimeline(db, resource, itemId, method, request) {
  if (resource === 'timeline') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM timeline_items ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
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
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request, 200 * 1024, ['id', 'kind', 'role', 'organization', 'period', 'location', 'type', 'summary', 'highlights', 'stack', 'isVisible'])
      const id = b.id || `${makeId('tl', b.role)}-${crypto.randomUUID().slice(0, 4)}`
      const c = await db.prepare('SELECT COUNT(*) AS c FROM timeline_items').first()
      await db
        .prepare(
          `INSERT INTO timeline_items (
            id, kind, role, organization, period, location, type, summary,
            highlights_json, stack_json, is_visible, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          b.kind === 'education' ? 'education' : 'experience',
          clampString(b.role || '', 160),
          clampString(b.organization || '', 160),
          clampString(b.period || '', 80),
          clampString(b.location || '', 120),
          clampString(b.type || '', 60),
          clampString(b.summary || '', 800),
          JSON.stringify(sanitizeStringArray(b.highlights, 15, 260)),
          JSON.stringify(sanitizeStringArray(b.stack, 25, 60)),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, ['kind', 'role', 'organization', 'period', 'location', 'type', 'summary', 'highlights', 'stack', 'isVisible'])
      await db
        .prepare(
          `UPDATE timeline_items SET
            kind = ?, role = ?, organization = ?, period = ?, location = ?, type = ?,
            summary = ?, highlights_json = ?, stack_json = ?, is_visible = ?
           WHERE id = ?`
        )
        .bind(
          b.kind === 'education' ? 'education' : 'experience',
          clampString(b.role || '', 160),
          clampString(b.organization || '', 160),
          clampString(b.period || '', 80),
          clampString(b.location || '', 120),
          clampString(b.type || '', 60),
          clampString(b.summary || '', 800),
          JSON.stringify(sanitizeStringArray(b.highlights, 15, 260)),
          JSON.stringify(sanitizeStringArray(b.stack, 25, 60)),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM timeline_items WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }
  return null
}
