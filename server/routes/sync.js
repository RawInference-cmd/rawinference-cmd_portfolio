import express from 'express'
import crypto from 'node:crypto'
import { getDb, safeJsonParse } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import {
  ALLOWED_SYNC_HOSTS,
  clampString,
  sanitizeHttpUrl,
  sanitizeStringArray,
  validateSyncUrl,
} from '../security.js'
import {
  buildFingerprint,
  findLiveCertId,
  loadSyncState,
  normalizeText,
} from '../sync/dedupe.js'
import { fetchCredlyBadges } from '../sync/adapters/credly.js'
import { fetchCloudSkillsBoost } from '../sync/adapters/cloudSkillsBoost.js'
import { fetchGoogleDevProfile } from '../sync/adapters/googleDevProfile.js'
import { parseLinkedInPayload, probeLinkedInUrl } from '../sync/adapters/linkedinImport.js'

const router = express.Router()
router.use(requireAuth)

const SYNC_RATE_WINDOW_MS = 60 * 1000
const SYNC_MAX_RUNS = 10
const syncRate = new Map()

function checkSyncRateLimit(req, res, next) {
  const key = req.admin?.username || 'admin'
  const now = Date.now()
  const rec = syncRate.get(key)
  if (!rec || now - rec.windowStart > SYNC_RATE_WINDOW_MS) {
    syncRate.set(key, { windowStart: now, count: 1 })
    next()
    return
  }
  if (rec.count >= SYNC_MAX_RUNS) {
    res.status(429).json({ error: 'Sync rate limit exceeded. Please wait a minute.' })
    return
  }
  rec.count += 1
  syncRate.set(key, rec)
  next()
}

function sanitizeSuggestionPayload(itemType, raw) {
  const p = raw || {}
  if (itemType === 'experience') {
    return {
      role: clampString(p.role || p.title || 'Role', 150),
      organization: clampString(p.organization || p.issuer || 'Organization', 150),
      period: clampString(p.period || '', 80),
      location: clampString(p.location || '', 120),
      summary: clampString(p.summary || '', 600),
      highlights: sanitizeStringArray(p.highlights, 12, 240),
      stack: sanitizeStringArray(p.stack, 20, 60),
    }
  }
  if (itemType === 'skill') {
    return {
      name: clampString(p.name || p.title || 'Skill', 80),
      categoryId: ['frontend', 'backend-db', 'ai-agents', 'cloud-devops'].includes(p.categoryId)
        ? p.categoryId
        : 'backend-db',
      level: ['Advanced', 'Proficient', 'Working'].includes(p.level) ? p.level : 'Proficient',
      score: Math.min(100, Math.max(0, Number(p.score) || 75)),
    }
  }
  const syncAction = ['new', 'reimport_deleted', 'overwrite'].includes(p.syncAction)
    ? p.syncAction
    : undefined
  const targetId = p.targetId ? clampString(p.targetId, 120) : undefined

  return {
    title: clampString(p.title || 'Untitled Credential', 200),
    issuer: clampString(p.issuer || 'Verified Issuer', 150),
    category: clampString(p.category || 'Verified Badge', 80),
    badgeText: clampString(p.badgeText || '', 40),
    issueDate: clampString(p.issueDate || '', 40),
    credentialId: clampString(p.credentialId || '', 120),
    verifyUrl: sanitizeHttpUrl(p.verifyUrl || ''),
    imageUrl: sanitizeHttpUrl(p.imageUrl || ''),
    externalId: clampString(p.externalId || '', 120),
    summary: clampString(p.summary || '', 600),
    highlights: sanitizeStringArray(p.highlights, 10, 200),
    ...(syncAction ? { syncAction } : {}),
    ...(targetId ? { targetId } : {}),
  }
}

const VALID_SYNC_MODES = ['skip', 'reimport_deleted', 'force_all']

function stageItems(db, platform, items, mode = 'skip') {
  const safeMode = VALID_SYNC_MODES.includes(mode) ? mode : 'skip'
  const state = loadSyncState(db)
  let newCount = 0
  let dupCount = 0
  let overwriteCount = 0
  let reimportedCount = 0

  const insert = db.prepare(`
    INSERT OR IGNORE INTO suggestions (
      platform, item_type, fingerprint, external_id, verify_url, payload_json, status
    ) VALUES (?, ?, ?, ?, ?, ?, 'pending')
  `)
  const reopen = db.prepare(`
    UPDATE suggestions
    SET status = 'pending', resolved_at = NULL, payload_json = ?, verify_url = ?, external_id = ?
    WHERE fingerprint = ?
  `)

  const isLiveOther = (payload) => {
    if (payload.itemType === 'skill') {
      return state.liveOtherSet.has(`skill:${normalizeText(payload.name || payload.title)}`)
    }
    if (payload.itemType === 'experience') {
      return state.liveOtherSet.has(
        `ti:experience:${normalizeText(payload.role || '')}:${normalizeText(payload.organization || '')}`
      )
    }
    return false
  }

  for (const rawItem of items.slice(0, 200)) {
    const itemType = ['certificate', 'experience', 'skill'].includes(rawItem.itemType)
      ? rawItem.itemType
      : 'certificate'
    const basePayload = {
      ...sanitizeSuggestionPayload(itemType, rawItem),
      platform,
      itemType,
    }
    const fp = buildFingerprint(basePayload)
    const liveCertId = itemType === 'certificate' ? findLiveCertId(basePayload, state.liveCertMap) : null
    const isPending = state.pendingSet.has(fp)
    const isApproved = state.approvedSet.has(fp)
    const isDismissed = state.dismissedSet.has(fp)
    const existsInSuggestions = isPending || isApproved || isDismissed

    if (safeMode === 'skip') {
      if (isPending || liveCertId || isLiveOther(basePayload) || isDismissed) {
        dupCount += 1
        continue
      }
      if (isApproved && !liveCertId) {
        const tagged = { ...basePayload, syncAction: 'reimport_deleted' }
        const info = reopen.run(
          JSON.stringify(tagged),
          sanitizeHttpUrl(tagged.verifyUrl || ''),
          clampString(tagged.externalId || '', 120),
          fp
        )
        if (info.changes > 0) {
          newCount += 1
          reimportedCount += 1
          state.approvedSet.delete(fp)
          state.pendingSet.add(fp)
        } else {
          dupCount += 1
        }
        continue
      }
      const tagged = { ...basePayload, syncAction: 'new' }
      const info = insert.run(
        platform,
        itemType,
        fp,
        clampString(tagged.externalId || '', 120),
        sanitizeHttpUrl(tagged.verifyUrl || ''),
        JSON.stringify(tagged)
      )
      if (info.changes > 0) {
        newCount += 1
        state.pendingSet.add(fp)
      } else {
        dupCount += 1
      }
      continue
    }

    if (safeMode === 'reimport_deleted') {
      if (isPending || isDismissed) {
        dupCount += 1
        continue
      }
      const syncAction = liveCertId ? 'overwrite' : isApproved ? 'reimport_deleted' : 'new'
      const tagged = {
        ...basePayload,
        syncAction,
        ...(liveCertId ? { targetId: liveCertId } : {}),
      }
      if (existsInSuggestions) {
        const info = reopen.run(
          JSON.stringify(tagged),
          sanitizeHttpUrl(tagged.verifyUrl || ''),
          clampString(tagged.externalId || '', 120),
          fp
        )
        if (info.changes > 0) {
          newCount += 1
          if (syncAction === 'overwrite') overwriteCount += 1
          if (syncAction === 'reimport_deleted') reimportedCount += 1
          state.approvedSet.delete(fp)
          state.pendingSet.add(fp)
        } else {
          dupCount += 1
        }
      } else {
        const info = insert.run(
          platform,
          itemType,
          fp,
          clampString(tagged.externalId || '', 120),
          sanitizeHttpUrl(tagged.verifyUrl || ''),
          JSON.stringify(tagged)
        )
        if (info.changes > 0) {
          newCount += 1
          if (syncAction === 'overwrite') overwriteCount += 1
          state.pendingSet.add(fp)
        } else {
          dupCount += 1
        }
      }
      continue
    }

    // safeMode === 'force_all'
    const syncAction = liveCertId ? 'overwrite' : isApproved ? 'reimport_deleted' : 'new'
    const tagged = {
      ...basePayload,
      syncAction,
      ...(liveCertId ? { targetId: liveCertId } : {}),
    }
    if (existsInSuggestions) {
      const info = reopen.run(
        JSON.stringify(tagged),
        sanitizeHttpUrl(tagged.verifyUrl || ''),
        clampString(tagged.externalId || '', 120),
        fp
      )
      if (info.changes > 0) {
        newCount += 1
        if (syncAction === 'overwrite') overwriteCount += 1
        if (syncAction === 'reimport_deleted') reimportedCount += 1
        state.approvedSet.delete(fp)
        state.dismissedSet.delete(fp)
        state.pendingSet.add(fp)
      } else {
        dupCount += 1
      }
    } else {
      const info = insert.run(
        platform,
        itemType,
        fp,
        clampString(tagged.externalId || '', 120),
        sanitizeHttpUrl(tagged.verifyUrl || ''),
        JSON.stringify(tagged)
      )
      if (info.changes > 0) {
        newCount += 1
        if (syncAction === 'overwrite') overwriteCount += 1
        state.pendingSet.add(fp)
      } else {
        dupCount += 1
      }
    }
  }

  return { newCount, dupCount, overwriteCount, reimportedCount }
}

function logSync(db, platform, status, fetchedCount, newCount, dupCount, message) {
  db.prepare(`
    INSERT INTO sync_logs (platform, status, fetched_count, new_count, duplicate_count, message)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(platform, status, fetchedCount, newCount, dupCount, clampString(message, 400))

  db.prepare(`
    UPDATE sync_sources
    SET last_synced_at = CURRENT_TIMESTAMP, last_status = ?, last_message = ?
    WHERE platform = ?
  `).run(status, clampString(message, 400), platform)
}

function commitSuggestionToLiveDb(db, suggestionRow, overridePayload) {
  const storedPayload = safeJsonParse(suggestionRow.payload_json, {})
  const rawPayload = overridePayload ? { ...storedPayload, ...overridePayload } : storedPayload
  const itemType = suggestionRow.item_type
  const payload = sanitizeSuggestionPayload(itemType, rawPayload)

  if (itemType === 'experience') {
    const id = `exp-${crypto.randomBytes(3).toString('hex')}`
    const order = db.prepare('SELECT COUNT(*) AS c FROM timeline_items').get().c
    db.prepare(`
      INSERT INTO timeline_items (
        id, kind, role, organization, period, location, type, summary,
        highlights_json, stack_json, is_visible, sort_order
      ) VALUES (?, 'experience', ?, ?, ?, ?, 'Synced', ?, ?, ?, 1, ?)
    `).run(
      id,
      payload.role,
      payload.organization,
      payload.period,
      payload.location,
      payload.summary,
      JSON.stringify(payload.highlights),
      JSON.stringify(payload.stack),
      order
    )
    return
  }

  if (itemType === 'skill') {
    const order = db.prepare('SELECT COUNT(*) AS c FROM skills').get().c
    db.prepare(`
      INSERT INTO skills (category_id, name, level, score, icon_key, is_visible, sort_order)
      VALUES (?, ?, ?, ?, 'code', 1, ?)
    `).run(payload.categoryId, payload.name, payload.level, payload.score, order)
    return
  }

  if (payload.syncAction === 'overwrite' && payload.targetId) {
    const updateInfo = db
      .prepare(`
        UPDATE certificates
        SET title = ?, issuer = ?, category = ?, badge_text = ?, issue_date = ?,
            credential_id = ?, verify_url = ?, image_url = ?, source_platform = ?,
            external_id = ?, summary = ?, highlights_json = ?
        WHERE id = ?
      `)
      .run(
        payload.title,
        payload.issuer,
        payload.category,
        payload.badgeText || suggestionRow.platform.toUpperCase(),
        payload.issueDate,
        payload.credentialId,
        payload.verifyUrl,
        payload.imageUrl,
        suggestionRow.platform,
        payload.externalId || payload.targetId,
        payload.summary,
        JSON.stringify(payload.highlights),
        payload.targetId
      )
    if (updateInfo.changes > 0) return
  }

  const id = `cert-${crypto.randomBytes(3).toString('hex')}`
  const order = db.prepare('SELECT COUNT(*) AS c FROM certificates').get().c
  db.prepare(`
    INSERT INTO certificates (
      id, title, issuer, category, badge_text, issue_date, credential_id,
      verify_url, image_url, source_platform, external_id, summary,
      highlights_json, visual_preset_json, is_visible, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `).run(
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
    order
  )
}

function parsePositiveId(raw) {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

router.get('/sync/sources', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM sync_sources ORDER BY platform ASC')
    .all()
    .map((r) => ({
      platform: r.platform,
      profileUrl: r.profile_url,
      enabled: Boolean(r.enabled),
      lastSyncedAt: r.last_synced_at,
      lastStatus: r.last_status,
      lastMessage: r.last_message,
    }))
  res.json({ sources: rows })
})

router.put('/sync/sources', async (req, res) => {
  const db = getDb()
  const { sources } = req.body || {}
  if (!Array.isArray(sources)) {
    res.status(400).json({ error: 'sources array required.' })
    return
  }

  // Validate every non-empty URL against platform allowlist before saving
  const validated = []
  for (const s of sources) {
    if (!Object.hasOwn(ALLOWED_SYNC_HOSTS, s?.platform)) {
      res.status(400).json({ error: `Unsupported platform: ${String(s?.platform || '')}` })
      return
    }
    const rawUrl = String(s.profileUrl || '').trim()
    let cleanUrl = ''
    if (rawUrl) {
      try {
        cleanUrl = await validateSyncUrl(rawUrl, s.platform)
      } catch (err) {
        res.status(400).json({ error: `${s.platform}: ${err.message}` })
        return
      }
    }
    validated.push({ platform: s.platform, cleanUrl, enabled: s.enabled === false ? 0 : 1 })
  }

  const stmt = db.prepare(
    'UPDATE sync_sources SET profile_url = ?, enabled = ? WHERE platform = ?'
  )
  db.exec('BEGIN')
  try {
    for (const s of validated) stmt.run(s.cleanUrl, s.enabled, s.platform)
    db.exec('COMMIT')
    res.json({ ok: true })
  } catch {
    db.exec('ROLLBACK')
    res.status(500).json({ error: 'Failed to save sync sources.' })
  }
})

async function runPlatformAdapter(platform, url) {
  if (platform === 'credly') return fetchCredlyBadges(url)
  if (platform === 'gcp') return fetchCloudSkillsBoost(url)
  if (platform === 'gdev') return fetchGoogleDevProfile(url)
  if (platform === 'linkedin') return probeLinkedInUrl(url)
  return { status: 'error', items: [], message: `Unknown platform: ${platform}` }
}

router.post('/sync/run', checkSyncRateLimit, async (req, res) => {
  const db = getDb()
  const target = req.body?.platform || 'all'
  const mode = VALID_SYNC_MODES.includes(req.body?.mode) ? req.body.mode : 'skip'
  const sources = db.prepare('SELECT * FROM sync_sources').all()
  const selected =
    target === 'all'
      ? sources.filter((s) => Boolean(s.enabled))
      : sources.filter((s) => s.platform === target)

  // Run selected platforms in parallel so a slow profile never blocks the others
  const settled = await Promise.all(
    selected.map(async (src) => {
      try {
        const result = await runPlatformAdapter(src.platform, src.profile_url)
        return { src, result }
      } catch (err) {
        return {
          src,
          result: {
            status: 'error',
            items: [],
            message: String(err?.message || `${src.platform} sync failed.`),
          },
        }
      }
    })
  )

  const summary = []
  for (const { src, result } of settled) {
    const { newCount, dupCount, overwriteCount, reimportedCount } = stageItems(
      db,
      src.platform,
      result.items || [],
      mode
    )
    const extras = []
    if (overwriteCount > 0) extras.push(`${overwriteCount} overwrite`)
    if (reimportedCount > 0) extras.push(`${reimportedCount} deleted earlier`)
    const logMessage =
      extras.length > 0 ? `${result.message} (${extras.join(', ')})` : result.message

    logSync(
      db,
      src.platform,
      result.status,
      result.items?.length || 0,
      newCount,
      dupCount,
      logMessage
    )
    summary.push({
      platform: src.platform,
      status: result.status,
      fetched: result.items?.length || 0,
      newCount,
      overwriteCount,
      reimportedCount,
      duplicateCount: dupCount,
      message: logMessage,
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

  res.json({ ok: true, status: overallStatus, mode, summary })
})

router.post('/sync/clear-history', (_req, res) => {
  const db = getDb()
  const info = db
    .prepare("DELETE FROM suggestions WHERE status IN ('approved', 'dismissed')")
    .run()
  res.json({ ok: true, cleared: Number(info.changes || 0) })
})

router.post('/sync/import/linkedin', checkSyncRateLimit, (req, res) => {
  const db = getDb()
  const { content, format = 'auto' } = req.body || {}
  if (!content || typeof content !== 'string') {
    res.status(400).json({ error: 'content string required.' })
    return
  }

  const parsed = parseLinkedInPayload(content.slice(0, 900_000), format)
  const { newCount, dupCount } = stageItems(db, 'linkedin', parsed)
  const msg = `Imported ${parsed.length} item(s) from LinkedIn export (${newCount} new, ${dupCount} duplicates skipped).`
  logSync(db, 'linkedin', parsed.length > 0 ? 'ok' : 'partial', parsed.length, newCount, dupCount, msg)

  res.json({
    ok: true,
    parsedCount: parsed.length,
    newCount,
    duplicateCount: dupCount,
    message: msg,
  })
})

router.get('/sync/logs', (_req, res) => {
  const logs = getDb()
    .prepare('SELECT * FROM sync_logs ORDER BY id DESC LIMIT 25')
    .all()
  res.json({ logs })
})

router.get('/suggestions', (req, res) => {
  const allowed = ['pending', 'approved', 'dismissed']
  const status = allowed.includes(req.query.status) ? req.query.status : 'pending'
  const rows = getDb()
    .prepare('SELECT * FROM suggestions WHERE status = ? ORDER BY id DESC')
    .all(status)
    .map((r) => ({
      id: r.id,
      platform: r.platform,
      itemType: r.item_type,
      verifyUrl: sanitizeHttpUrl(r.verify_url || ''),
      payload: safeJsonParse(r.payload_json, {}),
      status: r.status,
      createdAt: r.created_at,
    }))
  res.json({ items: rows })
})

router.post('/suggestions/:id/approve', (req, res) => {
  const id = parsePositiveId(req.params.id)
  if (!id) {
    res.status(400).json({ error: 'Invalid suggestion id.' })
    return
  }
  const db = getDb()
  db.exec('BEGIN')
  try {
    const updateInfo = db
      .prepare(
        "UPDATE suggestions SET status = 'approved', resolved_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'"
      )
      .run(id)
    if (updateInfo.changes !== 1) {
      db.exec('ROLLBACK')
      res.status(404).json({ error: 'Pending suggestion not found.' })
      return
    }
    const row = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(id)
    commitSuggestionToLiveDb(db, row, req.body?.payload)
    db.exec('COMMIT')
    res.json({ ok: true })
  } catch {
    db.exec('ROLLBACK')
    res.status(500).json({ error: 'Failed to approve suggestion.' })
  }
})

router.post('/suggestions/:id/dismiss', (req, res) => {
  const id = parsePositiveId(req.params.id)
  if (!id) {
    res.status(400).json({ error: 'Invalid suggestion id.' })
    return
  }
  getDb()
    .prepare(
      "UPDATE suggestions SET status = 'dismissed', resolved_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'"
    )
    .run(id)
  res.json({ ok: true })
})

router.post('/suggestions/approve-all', (_req, res) => {
  const db = getDb()
  db.exec('BEGIN')
  try {
    const pending = db
      .prepare("SELECT * FROM suggestions WHERE status = 'pending' AND item_type = 'certificate'")
      .all()
    let approvedCount = 0
    for (const row of pending) {
      const info = db
        .prepare(
          "UPDATE suggestions SET status = 'approved', resolved_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'"
        )
        .run(row.id)
      if (info.changes === 1) {
        commitSuggestionToLiveDb(db, row)
        approvedCount += 1
      }
    }
    db.exec('COMMIT')
    res.json({ ok: true, approvedCount })
  } catch {
    db.exec('ROLLBACK')
    res.status(500).json({ error: 'Failed to approve suggestions.' })
  }
})

router.post('/suggestions/bulk', (req, res) => {
  const { action, ids } = req.body || {}
  if (!['approve', 'dismiss'].includes(action)) {
    res.status(400).json({ error: 'Invalid action. Use approve or dismiss.' })
    return
  }
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500) {
    res.status(400).json({ error: 'ids must be a non-empty array (max 500).' })
    return
  }

  const uniqueIds = [...new Set(ids.map(parsePositiveId).filter(Boolean))]
  if (uniqueIds.length === 0) {
    res.status(400).json({ error: 'No valid suggestion ids provided.' })
    return
  }

  const db = getDb()
  const targetStatus = action === 'approve' ? 'approved' : 'dismissed'
  const updateStmt = db.prepare(
    `UPDATE suggestions SET status = '${targetStatus}', resolved_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'`
  )
  const selectStmt = db.prepare('SELECT * FROM suggestions WHERE id = ?')

  let affected = 0
  db.exec('BEGIN')
  try {
    for (const id of uniqueIds) {
      const info = updateStmt.run(id)
      if (info.changes === 1) {
        if (action === 'approve') {
          const row = selectStmt.get(id)
          if (row) commitSuggestionToLiveDb(db, row)
        }
        affected += 1
      }
    }
    db.exec('COMMIT')
    res.json({ ok: true, affected })
  } catch {
    db.exec('ROLLBACK')
    res.status(500).json({ error: 'Bulk suggestion operation failed.' })
  }
})

export default router
