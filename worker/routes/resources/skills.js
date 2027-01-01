import { clampString, jsonResponse } from '../../security.js'
import { readJsonBody } from './helpers.js'

export async function handleSkills(db, resource, itemId, method, request) {
  if (resource === 'skills') {
    if (method === 'GET') {
      const res = await db
        .prepare('SELECT * FROM skills ORDER BY category_id ASC, sort_order ASC')
        .all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          categoryId: r.category_id,
          name: r.name,
          level: r.level,
          score: r.score,
          iconKey: r.icon_key,
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request, 200 * 1024, ['categoryId', 'name', 'level', 'score', 'iconKey', 'isVisible'])
      const catId = clampString(b.categoryId || 'frontend', 60)

      // Ensure category exists to prevent foreign key constraint violations
      await db.prepare(
        `INSERT OR IGNORE INTO skill_categories (id, title, description, accent_gradient, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, 1, 0)`
      ).bind(catId, catId, 'Category auto-created', 'linear-gradient(135deg, #3B82F6 0%, #10B981 100%)', 'code').run()

      const c = await db.prepare('SELECT COUNT(*) AS c FROM skills').first()
      const res = await db
        .prepare(
          'INSERT INTO skills (category_id, name, level, score, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(
          catId,
          clampString(b.name || '', 100),
          clampString(b.level || 'Proficient', 40),
          Math.min(100, Math.max(0, Number(b.score) || 75)),
          clampString(b.iconKey || 'code', 40),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id: res?.meta?.last_row_id || 0 }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, ['categoryId', 'name', 'level', 'score', 'iconKey', 'isVisible'])
      await db
        .prepare(
          'UPDATE skills SET category_id = ?, name = ?, level = ?, score = ?, icon_key = ?, is_visible = ? WHERE id = ?'
        )
        .bind(
          clampString(b.categoryId || 'frontend', 60),
          clampString(b.name || '', 100),
          clampString(b.level || 'Proficient', 40),
          Math.min(100, Math.max(0, Number(b.score) || 75)),
          clampString(b.iconKey || 'code', 40),
          b.isVisible === false ? 0 : 1,
          Number(itemId)
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM skills WHERE id = ?').bind(Number(itemId)).run()
      return jsonResponse({ ok: true })
    }
  }
  return null
}
