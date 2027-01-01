import { consumeRateLimit } from '../db/client.js'
import {
  ALLOWED_SYNC_HOSTS,
  clampString,
  errorResponse,
  jsonResponse,
  validateSyncUrl,
} from '../security.js'
import { readJsonBody } from './resources/helpers.js'
import { VALID_SYNC_MODES, stageItems } from './syncItems.js'
import { logSync } from './syncLogs.js'
import { fetchCloudSkillsBoost } from '../sync/adapters/cloudSkillsBoost.js'
import { fetchCredlyBadges } from '../sync/adapters/credly.js'
import { fetchGoogleDevProfile } from '../sync/adapters/googleDevProfile.js'
import { parseLinkedInPayload, probeLinkedInUrl } from '../sync/adapters/linkedinImport.js'

export async function checkSyncRateLimit(request, env, username) {
  const url = new URL(request.url)
  if (
    !['/api/admin/sync/run', '/api/admin/sync/import/linkedin'].includes(url.pathname) ||
    request.method !== 'POST'
  ) {
    return null
  }
  const key = `sync:${String(username || 'admin').slice(0, 80)}`
  if (await consumeRateLimit(env.DB, key, 10, 60)) return null
  return errorResponse('Sync rate limit exceeded. Please wait a minute.', 429)
}

export async function handleSyncRoutes(request, env) {
  const url = new URL(request.url)
  const pathname = url.pathname.replace(/\/+$/, '') || '/'
  const method = request.method.toUpperCase()
  const db = env.DB
  if (pathname === '/api/admin/sync/sources') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM sync_sources ORDER BY platform ASC').all()
      return jsonResponse({
        sources: (res.results || []).map((r) => ({
          platform: r.platform,
          profileUrl: r.profile_url,
          enabled: Boolean(r.enabled),
          lastSyncedAt: r.last_synced_at,
          lastStatus: r.last_status,
          lastMessage: r.last_message,
        })),
      })
    }
    if (method === 'PUT') {
      const b = await readJsonBody(request)
      if (!Array.isArray(b.sources)) {
        return errorResponse('sources array required.', 400)
      }
      const list = b.sources
      const stmts = []
      for (const s of list) {
        if (!s?.platform || !Object.hasOwn(ALLOWED_SYNC_HOSTS, s.platform)) continue
        const profileUrl = clampString(s.profileUrl || '', 500)
        if (profileUrl) {
          try {
            validateSyncUrl(profileUrl, s.platform)
          } catch (err) {
            return errorResponse(`Invalid ${s.platform} URL: ${err.message}`, 400)
          }
        }
        stmts.push(
          db
            .prepare(
              'UPDATE sync_sources SET profile_url = ?, enabled = ? WHERE platform = ?'
            )
            .bind(profileUrl, s.enabled === false ? 0 : 1, s.platform)
        )
      }
      if (stmts.length > 0) await db.batch(stmts)
      return jsonResponse({ ok: true })
    }
  }

  if (pathname === '/api/admin/sync/logs' && method === 'GET') {
    const res = await db
      .prepare('SELECT * FROM sync_logs ORDER BY id DESC LIMIT 50')
      .all()
    return jsonResponse({ logs: res.results || [] })
  }

  if (pathname === '/api/admin/sync/clear-history' && method === 'POST') {
    const result = await db
      .prepare("DELETE FROM suggestions WHERE status IN ('approved', 'dismissed')")
      .run()
    return jsonResponse({ ok: true, cleared: result?.meta?.changes || 0 })
  }

  if (pathname === '/api/admin/sync/run' && method === 'POST') {
    const b = await readJsonBody(request)
    const target = b.platform || 'all'
    const mode = VALID_SYNC_MODES.includes(b.mode) ? b.mode : 'skip'

    const sourcesRes = await db
      .prepare('SELECT * FROM sync_sources ORDER BY platform ASC')
      .all()
    const sources = (sourcesRes.results || []).filter((source) =>
      target === 'all'
        ? Boolean(source.enabled)
        : source.platform === target
    )

    const adapterMap = {
      credly: fetchCredlyBadges,
      gcp: fetchCloudSkillsBoost,
      gdev: fetchGoogleDevProfile,
      linkedin: probeLinkedInUrl,
    }

    const fetched = await Promise.all(
      sources.map(async (src) => {
        const fn = adapterMap[src.platform]
        if (!fn) {
          return { src, result: { status: 'error', items: [], message: 'Unsupported platform.' } }
        }
        try {
          const result = await fn(src.profile_url)
          return { src, result }
        } catch (err) {
          return { src, result: { status: 'error', items: [], message: err.message } }
        }
      })
    )

    const summary = []
    for (const { src, result } of fetched) {
      const counts = await stageItems(db, src.platform, result.items || [], mode)
      const detail = [result.message]
      if (counts.overwriteCount > 0) detail.push(`${counts.overwriteCount} overwrite`)
      if (counts.reimportedCount > 0) detail.push(`${counts.reimportedCount} re-staged deleted`)
      const msg = detail.filter(Boolean).join(' · ')
      await logSync(
        db,
        src.platform,
        result.status,
        result.items?.length || 0,
        counts.newCount,
        counts.dupCount,
        msg
      )
      summary.push({
        platform: src.platform,
        status: result.status,
        fetched: result.items?.length || 0,
        message: msg,
        newCount: counts.newCount,
        duplicateCount: counts.dupCount,
        overwriteCount: counts.overwriteCount,
        reimportedCount: counts.reimportedCount,
      })
    }

    const errorCount = summary.filter((s) => s.status === 'error').length
    const partialCount = summary.filter((s) => s.status === 'partial').length
    const overallStatus =
      summary.length > 0 && errorCount === summary.length
        ? 'error'
        : errorCount > 0 || partialCount > 0
          ? 'partial'
          : 'ok'
    return jsonResponse({ ok: true, status: overallStatus, mode, summary })
  }

  if (pathname === '/api/admin/sync/import/linkedin' && method === 'POST') {
    const b = await readJsonBody(request, 1024 * 1024)
    const items = parseLinkedInPayload(b.content || '', b.format || 'auto')
    if (items.length === 0) {
      return errorResponse(
        'No certifications, positions, or skills could be extracted from the provided text.',
        400
      )
    }
    const counts = await stageItems(db, 'linkedin', items, 'skip')
    const message = `Staged ${counts.newCount} new item(s) from LinkedIn import (${counts.dupCount} duplicate skipped).`
    await logSync(
      db,
      'linkedin',
      'ok',
      items.length,
      counts.newCount,
      counts.dupCount,
      message
    )
    return jsonResponse({ ok: true, ...counts, message })
  }

  return null
}
