import { clampString, jsonResponse } from '../../security.js'
import { makeId, readJsonBody } from './helpers.js'

export async function handleMetadata(db, resource, itemId, method, request) {
  if (resource === 'languages') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM languages ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          name: r.name,
          level: r.level,
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request, 200 * 1024, ['id', 'name', 'level', 'isVisible'])
      const id = b.id || makeId('lang', b.name)
      const c = await db.prepare('SELECT COUNT(*) AS c FROM languages').first()
      await db
        .prepare(
          'INSERT INTO languages (id, name, level, is_visible, sort_order) VALUES (?, ?, ?, ?, ?)'
        )
        .bind(
          id,
          clampString(b.name || '', 80),
          clampString(b.level || 'Professional', 40),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, ['name', 'level', 'isVisible'])
      await db
        .prepare('UPDATE languages SET name = ?, level = ?, is_visible = ? WHERE id = ?')
        .bind(
          clampString(b.name || '', 80),
          clampString(b.level || 'Professional', 40),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM languages WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }

  if (resource === 'stats') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM stats ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          value: r.value,
          label: r.label,
          detail: r.detail,
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request, 200 * 1024, ['id', 'value', 'label', 'detail', 'isVisible'])
      const id = b.id || makeId('stat', b.label)
      const c = await db.prepare('SELECT COUNT(*) AS c FROM stats').first()
      await db
        .prepare(
          'INSERT INTO stats (id, value, label, detail, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .bind(
          id,
          clampString(b.value || '', 40),
          clampString(b.label || '', 80),
          clampString(b.detail || '', 240),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, ['value', 'label', 'detail', 'isVisible'])
      await db
        .prepare('UPDATE stats SET value = ?, label = ?, detail = ?, is_visible = ? WHERE id = ?')
        .bind(
          clampString(b.value || '', 40),
          clampString(b.label || '', 80),
          clampString(b.detail || '', 240),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM stats WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }
  return null
}
