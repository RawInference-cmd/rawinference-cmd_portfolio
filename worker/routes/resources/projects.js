import { safeJsonParse } from '../../db/client.js'
import {
  clampString,
  jsonResponse,
  sanitizeHttpUrl,
  sanitizeMediaUrl,
  sanitizeMediaList,
  sanitizeStringArray,
} from '../../security.js'
import { makeId, readJsonBody } from './helpers.js'

export async function handleProjects(db, resource, itemId, method, request) {
  if (resource === 'projects') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM projects ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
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
          visualPreset: safeJsonParse(r.thumbnail_preset_json, {}),
          featured: Boolean(r.featured),
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request, 200 * 1024, [
        'id', 'slug', 'title', 'category', 'shortDescription', 'description', 'highlights',
        'techStack', 'liveUrl', 'repoUrl', 'coverImage', 'screenshots', 'visualPreset',
        'thumbnailPreset', 'featured', 'isVisible',
      ])
      const id = b.id || makeId('proj', b.title)
      const slug = b.slug || id
      const c = await db.prepare('SELECT COUNT(*) AS c FROM projects').first()
      await db
        .prepare(
          `INSERT INTO projects (
            id, slug, title, category, short_description, description, highlights_json,
            tech_stack_json, live_url, repo_url, cover_image, screenshots_json,
            thumbnail_preset_json, featured, is_visible, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          clampString(slug, 180),
          clampString(b.title || '', 180),
          clampString(b.category || 'Full-Stack SaaS', 80),
          clampString(b.shortDescription || '', 400),
          clampString(b.description || '', 2500),
          JSON.stringify(sanitizeStringArray(b.highlights, 15, 260)),
          JSON.stringify(sanitizeStringArray(b.techStack, 25, 60)),
          sanitizeHttpUrl(b.liveUrl || '', { allowRelative: false }),
          sanitizeHttpUrl(b.repoUrl || '', { allowRelative: false }),
          sanitizeMediaUrl(b.coverImage || ''),
          JSON.stringify(sanitizeMediaList(b.screenshots)),
          JSON.stringify(
            b.visualPreset ||
              b.thumbnailPreset || {
                gradient: 'from-[#00897B] via-[#1E88E5] to-[#37474F]',
                label: 'PROJECT',
              }
          ),
          b.featured ? 1 : 0,
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, [
        'slug', 'title', 'category', 'shortDescription', 'description', 'highlights',
        'techStack', 'liveUrl', 'repoUrl', 'coverImage', 'screenshots', 'visualPreset',
        'thumbnailPreset', 'featured', 'isVisible',
      ])
      const slug = b.slug || itemId
      await db
        .prepare(
          `UPDATE projects SET
            slug = ?, title = ?, category = ?, short_description = ?, description = ?,
            highlights_json = ?, tech_stack_json = ?, live_url = ?, repo_url = ?,
            cover_image = ?, screenshots_json = ?, thumbnail_preset_json = ?,
            featured = ?, is_visible = ?
           WHERE id = ?`
        )
        .bind(
          clampString(slug, 180),
          clampString(b.title || '', 180),
          clampString(b.category || 'Full-Stack SaaS', 80),
          clampString(b.shortDescription || '', 400),
          clampString(b.description || '', 2500),
          JSON.stringify(sanitizeStringArray(b.highlights, 15, 260)),
          JSON.stringify(sanitizeStringArray(b.techStack, 25, 60)),
          sanitizeHttpUrl(b.liveUrl || '', { allowRelative: false }),
          sanitizeHttpUrl(b.repoUrl || '', { allowRelative: false }),
          sanitizeMediaUrl(b.coverImage || ''),
          JSON.stringify(sanitizeMediaList(b.screenshots)),
          JSON.stringify(b.visualPreset || b.thumbnailPreset || {}),
          b.featured ? 1 : 0,
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM projects WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }
  return null
}
