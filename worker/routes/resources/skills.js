import { clampString, jsonResponse } from '../../security.js'
import { readJsonBody } from './helpers.js'

function normalizeSkillIconKey(rawKey, fallback) {
  const key = String(rawKey ?? '').trim().toLowerCase()
  if (!key || key === 'code (default)') return fallback
  return key.replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || fallback
}

async function categoryDeleteConflict(db, categoryId) {
  const [category, assignedSkills] = await Promise.all([
    db.prepare('SELECT title FROM skill_categories WHERE id = ?').bind(categoryId).first(),
    db.prepare('SELECT COUNT(*) AS count FROM skills WHERE category_id = ?').bind(categoryId).first(),
  ])
  const count = Number(assignedSkills?.count || 0)
  if (count === 0 || !category) return null

  return jsonResponse(
    {
      error: `Cannot delete category "${category.title}": ${count} skill${count === 1 ? '' : 's'} are still assigned to it. Reassign or delete those skills first.`,
    },
    409
  )
}

async function guardBulkCategoryDelete(db, request) {
  const body = await readJsonBody(request.clone(), 200 * 1024, ['table', 'action', 'ids'])
  if (body.table !== 'skill-categories' || body.action !== 'delete' || !Array.isArray(body.ids)) {
    return null
  }

  for (const categoryId of body.ids) {
    const conflict = await categoryDeleteConflict(db, clampString(categoryId || '', 60))
    if (conflict) return conflict
  }
  return null
}

export async function handleSkills(db, resource, itemId, method, request) {
  if (method === 'POST' && new URL(request.url).pathname.endsWith('/bulk')) {
    const conflict = await guardBulkCategoryDelete(db, request)
    if (conflict) return conflict
  }

  if (resource === 'skill-categories' && method === 'DELETE' && itemId) {
    const conflict = await categoryDeleteConflict(db, clampString(itemId, 60))
    if (conflict) return conflict
  }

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
      const b = await readJsonBody(request, 200 * 1024, ['categoryId', 'name', 'level', 'score', 'iconKey', 'icon_key', 'isVisible'])
      const catId = clampString(b.categoryId || '', 60)
      const category = catId
        ? await db.prepare('SELECT id FROM skill_categories WHERE id = ?').bind(catId).first()
        : null
      if (!category) {
        return jsonResponse({ error: 'Select an existing skill category before saving this skill.' }, 400)
      }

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
          clampString(normalizeSkillIconKey(b.iconKey ?? b.icon_key, 'code'), 40),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id: res?.meta?.last_row_id || 0 }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, ['categoryId', 'name', 'level', 'score', 'iconKey', 'icon_key', 'isVisible'])
      const catId = clampString(b.categoryId || '', 60)
      const category = catId
        ? await db.prepare('SELECT id FROM skill_categories WHERE id = ?').bind(catId).first()
        : null
      if (!category) {
        return jsonResponse({ error: 'Select an existing skill category before saving this skill.' }, 400)
      }
      await db
        .prepare(
          'UPDATE skills SET category_id = ?, name = ?, level = ?, score = ?, icon_key = ?, is_visible = ? WHERE id = ?'
        )
        .bind(
          catId,
          clampString(b.name || '', 100),
          clampString(b.level || 'Proficient', 40),
          Math.min(100, Math.max(0, Number(b.score) || 75)),
          clampString(normalizeSkillIconKey(b.iconKey ?? b.icon_key, 'code'), 40),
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
