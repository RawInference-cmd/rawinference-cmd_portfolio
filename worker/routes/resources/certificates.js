import { safeJsonParse } from '../../db/client.js'
import {
  clampString,
  jsonResponse,
  sanitizeHttpUrl,
  sanitizeMediaUrl,
  sanitizeStringArray,
} from '../../security.js'
import { makeId, readJsonBody } from './helpers.js'

export async function handleCertificates(db, resource, itemId, method, request) {
  if (resource === 'certificates') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM certificates ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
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
          externalId: r.external_id,
          summary: r.summary,
          highlights: safeJsonParse(r.highlights_json, []),
          visualPreset: safeJsonParse(r.visual_preset_json, {}),
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request, 200 * 1024, [
        'id', 'title', 'issuer', 'category', 'badgeText', 'issueDate', 'credentialId',
        'verifyUrl', 'imageUrl', 'sourcePlatform', 'externalId', 'summary', 'highlights',
        'visualPreset', 'isVisible',
      ])
      const id = b.id || makeId('cert', b.title)
      const c = await db.prepare('SELECT COUNT(*) AS c FROM certificates').first()
      await db
        .prepare(
          `INSERT INTO certificates (
            id, title, issuer, category, badge_text, issue_date, credential_id,
            verify_url, image_url, source_platform, external_id, summary,
            highlights_json, visual_preset_json, is_visible, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          clampString(b.title || '', 200),
          clampString(b.issuer || '', 150),
          clampString(b.category || 'Cloud / AI', 80),
          clampString(b.badgeText || '', 40),
          clampString(b.issueDate || '', 40),
          clampString(b.credentialId || '', 120),
          sanitizeHttpUrl(b.verifyUrl || '', { allowRelative: false }),
          sanitizeMediaUrl(b.imageUrl || ''),
          clampString(b.sourcePlatform || 'manual', 40),
          clampString(b.externalId || id, 120),
          clampString(b.summary || '', 800),
          JSON.stringify(sanitizeStringArray(b.highlights, 12, 220)),
          JSON.stringify(b.visualPreset || {}),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request, 200 * 1024, [
        'title', 'issuer', 'category', 'badgeText', 'issueDate', 'credentialId',
        'verifyUrl', 'imageUrl', 'sourcePlatform', 'externalId', 'summary', 'highlights',
        'visualPreset', 'isVisible',
      ])
      await db
        .prepare(
          `UPDATE certificates SET
            title = ?, issuer = ?, category = ?, badge_text = ?, issue_date = ?,
            credential_id = ?, verify_url = ?, image_url = ?, source_platform = ?,
            external_id = ?, summary = ?, highlights_json = ?, visual_preset_json = ?,
            is_visible = ?
           WHERE id = ?`
        )
        .bind(
          clampString(b.title || '', 200),
          clampString(b.issuer || '', 150),
          clampString(b.category || 'Cloud / AI', 80),
          clampString(b.badgeText || '', 40),
          clampString(b.issueDate || '', 40),
          clampString(b.credentialId || '', 120),
          sanitizeHttpUrl(b.verifyUrl || '', { allowRelative: false }),
          sanitizeMediaUrl(b.imageUrl || ''),
          clampString(b.sourcePlatform || 'manual', 40),
          clampString(b.externalId || itemId, 120),
          clampString(b.summary || '', 800),
          JSON.stringify(sanitizeStringArray(b.highlights, 12, 220)),
          JSON.stringify(b.visualPreset || {}),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM certificates WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }
  return null
}
