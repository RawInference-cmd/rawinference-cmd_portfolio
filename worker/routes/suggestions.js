import { safeJsonParse } from '../db/client.js'
import { sanitizeSuggestionPayload } from './syncItems.js'
import { errorResponse, jsonResponse } from '../security.js'
import { parsePositiveId, readJsonBody } from './resources/helpers.js'

export async function commitSuggestionToLiveDb(db, suggestionRow, overridePayload) {
  const storedPayload = safeJsonParse(suggestionRow.payload_json, {})
  const mergedRaw = overridePayload ? { ...storedPayload, ...overridePayload } : storedPayload
  const itemType = suggestionRow.item_type
  const payload = sanitizeSuggestionPayload(itemType, mergedRaw)

  if (itemType === 'experience') {
    const id = `exp-${crypto.randomUUID().slice(0, 8)}`
    const countRow = await db.prepare('SELECT COUNT(*) AS c FROM timeline_items').first()
    await db
      .prepare(
        `INSERT INTO timeline_items (
          id, kind, role, organization, period, location, type, summary,
          highlights_json, stack_json, is_visible, sort_order
        ) VALUES (?, 'experience', ?, ?, ?, ?, 'Synced', ?, ?, ?, 1, ?)`
      )
      .bind(
        id,
        payload.role,
        payload.organization,
        payload.period,
        payload.location,
        payload.summary,
        JSON.stringify(payload.highlights),
        JSON.stringify(payload.stack),
        countRow?.c || 0
      )
      .run()
    return
  }

  if (itemType === 'skill') {
    const countRow = await db.prepare('SELECT COUNT(*) AS c FROM skills').first()
    await db
      .prepare(
        `INSERT INTO skills (category_id, name, level, score, icon_key, is_visible, sort_order)
         VALUES (?, ?, ?, ?, 'code', 1, ?)`
      )
      .bind(payload.categoryId, payload.name, payload.level, payload.score, countRow?.c || 0)
      .run()
    return
  }

  // Certificate: overwrite existing row if tagged
  if (payload.syncAction === 'overwrite' && payload.targetId) {
    const existing = await db
      .prepare('SELECT id FROM certificates WHERE id = ?')
      .bind(payload.targetId)
      .first()
    if (existing) {
      await db
        .prepare(
          `UPDATE certificates SET
            title = ?, issuer = ?, category = ?, badge_text = ?, issue_date = ?,
            credential_id = ?, verify_url = ?, image_url = ?, source_platform = ?,
            external_id = ?, summary = ?, highlights_json = ?
           WHERE id = ?`
        )
        .bind(
          payload.title,
          payload.issuer,
          payload.category,
          payload.badgeText || suggestionRow.platform.toUpperCase(),
          payload.issueDate,
          payload.credentialId,
          payload.verifyUrl,
          payload.imageUrl,
          suggestionRow.platform,
          payload.externalId || existing.id,
          payload.summary,
          JSON.stringify(payload.highlights),
          existing.id
        )
        .run()
      return
    }
  }

  const id = `cert-${crypto.randomUUID().slice(0, 8)}`
  const countRow = await db.prepare('SELECT COUNT(*) AS c FROM certificates').first()
  await db
    .prepare(
      `INSERT INTO certificates (
        id, title, issuer, category, badge_text, issue_date, credential_id,
        verify_url, image_url, source_platform, external_id, summary,
        highlights_json, visual_preset_json, is_visible, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    )
    .bind(
      id,
      payload.title,
      payload.issuer,
      payload.category,
      payload.badgeText || suggestionRow.platform.toUpperCase(),
      payload.issueDate,
      payload.credentialId,
      payload.verifyUrl,
      payload.imageUrl,
      suggestionRow.platform,
      payload.externalId || id,
      payload.summary,
      JSON.stringify(payload.highlights),
      JSON.stringify({}),
      countRow?.c || 0
    )
    .run()
}


export async function handleSuggestionRoutes(request, env) {
  const url = new URL(request.url)
  const pathname = url.pathname.replace(/\/+$/, '') || '/'
  const method = request.method.toUpperCase()
  const db = env.DB
  if (pathname === '/api/admin/suggestions' && method === 'GET') {
    const status = url.searchParams.get('status') || 'pending'
    const bound = await db
      .prepare('SELECT * FROM suggestions WHERE status = ? ORDER BY id DESC LIMIT 300')
      .bind(['pending', 'approved', 'dismissed'].includes(status) ? status : 'pending')
      .all()
    const items = (bound.results || []).map((r) => ({
      id: r.id,
      platform: r.platform,
      itemType: r.item_type,
      externalId: r.external_id,
      verifyUrl: r.verify_url,
      status: r.status,
      payload: safeJsonParse(r.payload_json, {}),
      createdAt: r.created_at,
    }))
    return jsonResponse({ items })
  }

  if (pathname === '/api/admin/suggestions/approve-all' && method === 'POST') {
    const pendingRes = await db
      .prepare("SELECT * FROM suggestions WHERE status = 'pending' AND item_type = 'certificate'")
      .all()
    const rows = pendingRes.results || []
    let approvedCount = 0
    for (const row of rows) {
      const upd = await db
        .prepare(
          "UPDATE suggestions SET status = 'approved', resolved_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'"
        )
        .bind(row.id)
        .run()
      if (upd?.meta?.changes === 1) {
        await commitSuggestionToLiveDb(db, row)
        approvedCount += 1
      }
    }
    return jsonResponse({ ok: true, approvedCount })
  }

  if (pathname === '/api/admin/suggestions/bulk' && method === 'POST') {
    const { action, ids } = await readJsonBody(request, 200 * 1024, ['action', 'ids'])
    if (!['approve', 'dismiss'].includes(action)) {
      return errorResponse('Invalid action.', 400)
    }
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500) {
      return errorResponse('ids must be a non-empty array (max 500).', 400)
    }
    const cleanIds = Array.from(new Set(ids.map((id) => parsePositiveId(id)).filter(Boolean)))
    if (cleanIds.length === 0) return errorResponse('No valid suggestion IDs.', 400)

    let affected = 0
    for (const id of cleanIds) {
      if (action === 'dismiss') {
        const upd = await db
          .prepare(
            "UPDATE suggestions SET status = 'dismissed', resolved_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'"
          )
          .bind(id)
          .run()
        if (upd?.meta?.changes === 1) affected += 1
      } else {
        const row = await db
          .prepare("SELECT * FROM suggestions WHERE id = ? AND status = 'pending'")
          .bind(id)
          .first()
        if (!row) continue
        const upd = await db
          .prepare(
            "UPDATE suggestions SET status = 'approved', resolved_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'"
          )
          .bind(id)
          .run()
        if (upd?.meta?.changes === 1) {
          await commitSuggestionToLiveDb(db, row)
          affected += 1
        }
      }
    }
    return jsonResponse({ ok: true, affected })
  }

  const approveMatch = pathname.match(/^\/api\/admin\/suggestions\/(\d+)\/approve$/)
  if (approveMatch && method === 'POST') {
    const id = parsePositiveId(approveMatch[1])
    if (!id) return errorResponse('Invalid suggestion ID.', 400)
    const body = await readJsonBody(request, 200 * 1024, ['payload'])
    const row = await db
      .prepare("SELECT * FROM suggestions WHERE id = ? AND status = 'pending'")
      .bind(id)
      .first()
    if (!row) return errorResponse('Suggestion not found or already resolved.', 404)
    const upd = await db
      .prepare(
        "UPDATE suggestions SET status = 'approved', resolved_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'"
      )
      .bind(id)
      .run()
    if (upd?.meta?.changes !== 1) {
      return errorResponse('Suggestion already resolved.', 409)
    }
    await commitSuggestionToLiveDb(db, row, body.payload)
    return jsonResponse({ ok: true })
  }

  const dismissMatch = pathname.match(/^\/api\/admin\/suggestions\/(\d+)\/dismiss$/)
  if (dismissMatch && method === 'POST') {
    const id = parsePositiveId(dismissMatch[1])
    if (!id) return errorResponse('Invalid suggestion ID.', 400)
    await db
      .prepare(
        "UPDATE suggestions SET status = 'dismissed', resolved_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'"
      )
      .bind(id)
      .run()
    return jsonResponse({ ok: true })
  }
  return null
}
