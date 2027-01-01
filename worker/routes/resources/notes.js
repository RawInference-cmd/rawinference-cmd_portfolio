import { safeJsonParse, slugify } from '../../db/client.js'
import {
  clampString,
  jsonResponse,
  sanitizeMediaUrl,
  sanitizeStringArray,
} from '../../security.js'
import { makeId, readJsonBody } from './helpers.js'

export async function handleNotes(db, resource, itemId, method, request) {
  if (resource === 'notes') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM notes ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          date: r.date,
          readTime: r.read_time,
          tags: safeJsonParse(r.tags_json, []),
          summary: r.summary,
          coverImage: r.cover_image || '',
          content: safeJsonParse(r.content_json, []),
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request, 200 * 1024, [
        'id', 'slug', 'title', 'date', 'readTime', 'tags', 'summary', 'coverImage',
        'content', 'isVisible',
      ])
      const id = b.id || makeId('note', b.title)
      const c = await db.prepare('SELECT COUNT(*) AS c FROM notes').first()
      await db
        .prepare(
          `INSERT INTO notes (
            id, slug, title, date, read_time, tags_json, summary, cover_image,
            content_json, is_visible, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          clampString(b.slug || slugify(b.title), 140),
          clampString(b.title || '', 200),
          clampString(b.date || '', 40),
          clampString(b.readTime || '3 min read', 40),
          JSON.stringify(sanitizeStringArray(b.tags, 12, 40)),
          clampString(b.summary || '', 500),
          sanitizeMediaUrl(b.coverImage || ''),
          JSON.stringify(Array.isArray(b.content) ? b.content : []),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, [
        'slug', 'title', 'date', 'readTime', 'tags', 'summary', 'coverImage', 'content',
        'isVisible',
      ])
      await db
        .prepare(
          `UPDATE notes SET
            slug = ?, title = ?, date = ?, read_time = ?, tags_json = ?,
            summary = ?, cover_image = ?, content_json = ?, is_visible = ?
           WHERE id = ?`
        )
        .bind(
          clampString(b.slug || slugify(b.title), 140),
          clampString(b.title || '', 200),
          clampString(b.date || '', 40),
          clampString(b.readTime || '3 min read', 40),
          JSON.stringify(sanitizeStringArray(b.tags, 12, 40)),
          clampString(b.summary || '', 500),
          sanitizeMediaUrl(b.coverImage || ''),
          JSON.stringify(Array.isArray(b.content) ? b.content : []),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM notes WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }
  return null
}
