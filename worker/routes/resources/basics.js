import {
  clampString,
  jsonResponse,
  sanitizeHttpUrl,
} from '../../security.js'
import { makeId, readJsonBody } from './helpers.js'

export async function handleBasics(db, resource, itemId, method, request) {
  if (resource === 'socials') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM social_links ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          label: r.label,
          handle: r.handle,
          url: r.url,
          iconKey: r.icon_key,
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request, 200 * 1024, ['id', 'label', 'handle', 'url', 'iconKey', 'isVisible'])
      const id = b.id || makeId('social', b.label)
      const c = await db.prepare('SELECT COUNT(*) AS c FROM social_links').first()
      await db
        .prepare(
          'INSERT INTO social_links (id, label, handle, url, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(
          id,
          clampString(b.label || '', 100),
          clampString(b.handle || '', 100),
          sanitizeHttpUrl(b.url || '', { allowMailto: true }),
          clampString(b.iconKey || 'github', 40),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, ['label', 'handle', 'url', 'iconKey', 'isVisible'])
      await db
        .prepare(
          'UPDATE social_links SET label = ?, handle = ?, url = ?, icon_key = ?, is_visible = ? WHERE id = ?'
        )
        .bind(
          clampString(b.label || '', 100),
          clampString(b.handle || '', 100),
          sanitizeHttpUrl(b.url || '', { allowMailto: true }),
          clampString(b.iconKey || 'github', 40),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM social_links WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }

  if (resource === 'skill-categories' || resource === 'skill_categories') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM skill_categories ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          accentGradient: r.accent_gradient,
          iconKey: r.icon_key,
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request, 200 * 1024, ['id', 'title', 'description', 'accentGradient', 'iconKey', 'isVisible'])
      const id = b.id || makeId('cat', b.title)
      const c = await db.prepare('SELECT COUNT(*) AS c FROM skill_categories').first()
      await db
        .prepare(
          'INSERT INTO skill_categories (id, title, description, accent_gradient, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(
          id,
          clampString(b.title || '', 120),
          clampString(b.description || '', 400),
          clampString(b.accentGradient || '', 120),
          clampString(b.iconKey || 'layers', 40),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, ['title', 'description', 'accentGradient', 'iconKey', 'isVisible'])
      await db
        .prepare(
          'UPDATE skill_categories SET title = ?, description = ?, accent_gradient = ?, icon_key = ?, is_visible = ? WHERE id = ?'
        )
        .bind(
          clampString(b.title || '', 120),
          clampString(b.description || '', 400),
          clampString(b.accentGradient || '', 120),
          clampString(b.iconKey || 'layers', 40),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM skill_categories WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }
  return null
}
