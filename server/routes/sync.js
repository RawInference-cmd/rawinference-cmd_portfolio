import express from 'express'
import crypto from 'node:crypto'
import { getDb, safeJsonParse } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { buildFingerprint, isDuplicate, loadExistingFingerprints } from '../sync/dedupe.js'
import { fetchCredlyBadges } from '../sync/adapters/credly.js'
import { fetchCloudSkillsBoost } from '../sync/adapters/cloudSkillsBoost.js'
import { fetchGoogleDevProfile } from '../sync/adapters/googleDevProfile.js'
import { parseLinkedInPayload, probeLinkedInUrl } from '../sync/adapters/linkedinImport.js'

const router = express.Router()
router.use(requireAuth)

function stageItems(db, platform, items) {
  const existing = loadExistingFingerprints(db)
  let newCount = 0
  let dupCount = 0

  const insert = db.prepare(`
    INSERT OR IGNORE INTO suggestions (
      platform, item_type, fingerprint, external_id, verify_url, payload_json, status
    ) VALUES (?, ?, ?, ?, ?, ?, 'pending')
  `)

  for (const item of items) {
    if (isDuplicate(item, existing)) {
      dupCount += 1
      continue
    }
    const fp = buildFingerprint(item)
    const info = insert.run(
      platform,
      item.itemType || 'certificate',
      fp,
      item.externalId || '',
      item.verifyUrl || '',
      JSON.stringify(item)
    )
    if (info.changes > 0) {
      newCount += 1
      existing.add(fp)
    } else {
      dupCount += 1
    }
  }

  return { newCount, dupCount }
}

function logSync(db, platform, status, fetchedCount, newCount, dupCount, message) {
  db.prepare(`
    INSERT INTO sync_logs (platform, status, fetched_count, new_count, duplicate_count, message)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(platform, status, fetchedCount, newCount, dupCount, message)

  db.prepare(`
    UPDATE sync_sources
    SET last_synced_at = CURRENT_TIMESTAMP, last_status = ?, last_message = ?
    WHERE platform = ?
  `).run(status, message, platform)
}

function commitSuggestionToLiveDb(db, suggestionRow, overridePayload) {
  const payload = overridePayload || safeJsonParse(suggestionRow.payload_json, {})
  const itemType = suggestionRow.item_type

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
      payload.role || payload.title || 'Role',
      payload.organization || payload.issuer || 'Organization',
      payload.period || '',
      payload.location || '',
      payload.summary || '',
      JSON.stringify(Array.isArray(payload.highlights) ? payload.highlights : []),
      JSON.stringify(Array.isArray(payload.stack) ? payload.stack : []),
      order
    )
    return
  }

  if (itemType === 'skill') {
    const order = db.prepare('SELECT COUNT(*) AS c FROM skills').get().c
    db.prepare(`
      INSERT INTO skills (category_id, name, level, score, icon_key, is_visible, sort_order)
      VALUES (?, ?, ?, ?, 'code', 1, ?)
    `).run(
      payload.categoryId || 'backend-db',
      payload.name || payload.title || 'Skill',
      payload.level || 'Proficient',
      Number(payload.score) || 75,
      order
    )
    return
  }

  // Default: certificate / badge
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
    payload.title || 'Untitled Credential',
    payload.issuer || suggestionRow.platform,
    payload.category || 'Verified Badge',
    payload.badgeText || suggestionRow.platform.toUpperCase(),
    payload.issueDate || '',
    payload.credentialId || '',
    payload.verifyUrl || '',
    payload.imageUrl || '',
    suggestionRow.platform,
    payload.externalId || id,
    payload.summary || '',
    JSON.stringify(Array.isArray(payload.highlights) ? payload.highlights : []),
    JSON.stringify({}),
    order
  )
}

// ── Sources Configuration ──────────────────────────────────────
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

router.put('/sync/sources', (req, res) => {
  const db = getDb()
  const { sources } = req.body || {}
  if (!Array.isArray(sources)) {
    res.status(400).json({ error: 'sources array required.' })
    return
  }
  const stmt = db.prepare(
    'UPDATE sync_sources SET profile_url = ?, enabled = ? WHERE platform = ?'
  )
  for (const s of sources) {
    stmt.run(String(s.profileUrl || '').trim(), s.enabled === false ? 0 : 1, s.platform)
  }
  res.json({ ok: true })
})

// ── Execute Sync ───────────────────────────────────────────────
async function runPlatformAdapter(platform, url) {
  if (platform === 'credly') return fetchCredlyBadges(url)
  if (platform === 'gcp') return fetchCloudSkillsBoost(url)
  if (platform === 'gdev') return fetchGoogleDevProfile(url)
  if (platform === 'linkedin') return probeLinkedInUrl(url)
  return { status: 'error', items: [], message: `Unknown platform: ${platform}` }
}

router.post('/sync/run', async (req, res) => {
  const db = getDb()
  const target = req.body?.platform || 'all'
  const sources = db.prepare('SELECT * FROM sync_sources').all()
  const selected =
    target === 'all'
      ? sources.filter((s) => Boolean(s.enabled))
      : sources.filter((s) => s.platform === target)

  const summary = []
  for (const src of selected) {
    const result = await runPlatformAdapter(src.platform, src.profile_url)
    const { newCount, dupCount } = stageItems(db, src.platform, result.items || [])
    logSync(
      db,
      src.platform,
      result.status,
      result.items?.length || 0,
      newCount,
      dupCount,
      result.message
    )
    summary.push({
      platform: src.platform,
      status: result.status,
      fetched: result.items?.length || 0,
      newCount,
      duplicateCount: dupCount,
      message: result.message,
    })
  }

  res.json({ ok: true, summary })
})

// ── LinkedIn JSON / Text Import ────────────────────────────────
router.post('/sync/import/linkedin', (req, res) => {
  const db = getDb()
  const { content, format = 'auto' } = req.body || {}
  if (!content || typeof content !== 'string') {
    res.status(400).json({ error: 'content string required.' })
    return
  }

  const parsed = parseLinkedInPayload(content, format)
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

// ── Sync Logs ──────────────────────────────────────────────────
router.get('/sync/logs', (_req, res) => {
  const logs = getDb()
    .prepare('SELECT * FROM sync_logs ORDER BY id DESC LIMIT 25')
    .all()
  res.json({ logs })
})

// ── Suggestion Queue ───────────────────────────────────────────
router.get('/suggestions', (req, res) => {
  const status = req.query.status || 'pending'
  const rows = getDb()
    .prepare('SELECT * FROM suggestions WHERE status = ? ORDER BY id DESC')
    .all(status)
    .map((r) => ({
      id: r.id,
      platform: r.platform,
      itemType: r.item_type,
      verifyUrl: r.verify_url,
      payload: safeJsonParse(r.payload_json, {}),
      status: r.status,
      createdAt: r.created_at,
    }))
  res.json({ items: rows })
})

router.post('/suggestions/:id/approve', (req, res) => {
  const db = getDb()
  const row = db
    .prepare('SELECT * FROM suggestions WHERE id = ?')
    .get(Number(req.params.id))
  if (!row || row.status !== 'pending') {
    res.status(404).json({ error: 'Pending suggestion not found.' })
    return
  }

  db.exec('BEGIN')
  try {
    commitSuggestionToLiveDb(db, row, req.body?.payload)
    db.prepare(
      "UPDATE suggestions SET status = 'approved', resolved_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).run(row.id)
    db.exec('COMMIT')
    res.json({ ok: true })
  } catch (err) {
    db.exec('ROLLBACK')
    res.status(500).json({ error: err.message })
  }
})

router.post('/suggestions/:id/dismiss', (req, res) => {
  const db = getDb()
  db.prepare(
    "UPDATE suggestions SET status = 'dismissed', resolved_at = CURRENT_TIMESTAMP WHERE id = ?"
  ).run(Number(req.params.id))
  res.json({ ok: true })
})

router.post('/suggestions/approve-all', (_req, res) => {
  const db = getDb()
  const pending = db
    .prepare("SELECT * FROM suggestions WHERE status = 'pending' AND item_type = 'certificate'")
    .all()
  db.exec('BEGIN')
  try {
    for (const row of pending) {
      commitSuggestionToLiveDb(db, row)
      db.prepare(
        "UPDATE suggestions SET status = 'approved', resolved_at = CURRENT_TIMESTAMP WHERE id = ?"
      ).run(row.id)
    }
    db.exec('COMMIT')
    res.json({ ok: true, approvedCount: pending.length })
  } catch (err) {
    db.exec('ROLLBACK')
    res.status(500).json({ error: err.message })
  }
})

export default router
