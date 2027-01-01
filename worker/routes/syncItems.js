import { buildFingerprint, findLiveCertId, loadSyncState, normalizeText } from '../sync/dedupe.js'
import { clampString, sanitizeHttpUrl, sanitizeMediaUrl, sanitizeStringArray } from '../security.js'

export const VALID_SYNC_MODES = ['skip', 'reimport_deleted', 'force_all']

export function sanitizeSuggestionPayload(itemType, raw) {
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
    imageUrl: sanitizeMediaUrl(p.imageUrl || ''),
    externalId: clampString(p.externalId || '', 120),
    summary: clampString(p.summary || '', 600),
    highlights: sanitizeStringArray(p.highlights, 10, 200),
    ...(syncAction ? { syncAction } : {}),
    ...(targetId ? { targetId } : {}),
  }
}

export async function stageItems(db, platform, items, mode = 'skip') {
  const safeMode = VALID_SYNC_MODES.includes(mode) ? mode : 'skip'
  const state = await loadSyncState(db)
  let newCount = 0
  let dupCount = 0
  let overwriteCount = 0
  let reimportedCount = 0

  const stmts = []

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

  for (const item of (items || []).slice(0, 200)) {
    const itemType = item.itemType || 'certificate'
    const cleanPayload = sanitizeSuggestionPayload(itemType, item)
    const fpItem = { ...cleanPayload, platform, itemType }
    const fp = buildFingerprint(fpItem)

    const isPending = state.pendingSet.has(fp)
    const isApproved = state.approvedSet.has(fp)
    const isDismissed = state.dismissedSet.has(fp)
    const liveCertId = itemType === 'certificate' ? findLiveCertId(fpItem, state.liveCertMap) : null
    const liveOther = itemType !== 'certificate' ? isLiveOther(fpItem) : false

    if (safeMode === 'skip') {
      if (isPending || liveCertId || liveOther || isDismissed) {
        dupCount += 1
        continue
      }
      if (isApproved && !liveCertId) {
        const payload = { ...cleanPayload, syncAction: 'reimport_deleted' }
        stmts.push(
          db
            .prepare(
              `UPDATE suggestions SET status = 'pending', resolved_at = NULL, payload_json = ?, verify_url = ?, external_id = ? WHERE fingerprint = ?`
            )
            .bind(
              JSON.stringify(payload),
              payload.verifyUrl || '',
              payload.externalId || '',
              fp
            )
        )
        state.pendingSet.add(fp)
        reimportedCount += 1
        newCount += 1
        continue
      }
      const payload = { ...cleanPayload, syncAction: 'new' }
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO suggestions (platform, item_type, fingerprint, external_id, verify_url, payload_json, status)
             VALUES (?, ?, ?, ?, ?, ?, 'pending')`
          )
          .bind(
            platform,
            itemType,
            fp,
            payload.externalId || '',
            payload.verifyUrl || '',
            JSON.stringify(payload)
          )
      )
      state.pendingSet.add(fp)
      newCount += 1
    } else if (safeMode === 'reimport_deleted') {
      if (isPending || isDismissed) {
        dupCount += 1
        continue
      }
      const syncAction = liveCertId
        ? 'overwrite'
        : isApproved && !liveCertId
          ? 'reimport_deleted'
          : 'new'
      const payload = {
        ...cleanPayload,
        syncAction,
        ...(liveCertId ? { targetId: liveCertId } : {}),
      }
      if (isApproved || liveCertId) {
        stmts.push(
          db
            .prepare(
              `INSERT INTO suggestions (platform, item_type, fingerprint, external_id, verify_url, payload_json, status)
               VALUES (?, ?, ?, ?, ?, ?, 'pending')
               ON CONFLICT(fingerprint) DO UPDATE SET
                 status = 'pending',
                 resolved_at = NULL,
                 payload_json = excluded.payload_json,
                 verify_url = excluded.verify_url,
                 external_id = excluded.external_id`
            )
            .bind(
              platform,
              itemType,
              fp,
              payload.externalId || '',
              payload.verifyUrl || '',
              JSON.stringify(payload)
            )
        )
        if (syncAction === 'overwrite') overwriteCount += 1
        else if (syncAction === 'reimport_deleted') reimportedCount += 1
        newCount += 1
      } else {
        stmts.push(
          db
            .prepare(
              `INSERT OR IGNORE INTO suggestions (platform, item_type, fingerprint, external_id, verify_url, payload_json, status)
               VALUES (?, ?, ?, ?, ?, ?, 'pending')`
            )
            .bind(
              platform,
              itemType,
              fp,
              payload.externalId || '',
              payload.verifyUrl || '',
              JSON.stringify(payload)
            )
        )
        newCount += 1
      }
      state.pendingSet.add(fp)
    } else {
      // force_all
      const syncAction = liveCertId
        ? 'overwrite'
        : isApproved && !liveCertId
          ? 'reimport_deleted'
          : 'new'
      const payload = {
        ...cleanPayload,
        syncAction,
        ...(liveCertId ? { targetId: liveCertId } : {}),
      }
      stmts.push(
        db
          .prepare(
            `INSERT INTO suggestions (platform, item_type, fingerprint, external_id, verify_url, payload_json, status)
             VALUES (?, ?, ?, ?, ?, ?, 'pending')
             ON CONFLICT(fingerprint) DO UPDATE SET
               status = 'pending',
               resolved_at = NULL,
               payload_json = excluded.payload_json,
               verify_url = excluded.verify_url,
               external_id = excluded.external_id`
          )
          .bind(
            platform,
            itemType,
            fp,
            payload.externalId || '',
            payload.verifyUrl || '',
            JSON.stringify(payload)
          )
      )
      if (syncAction === 'overwrite') overwriteCount += 1
      else if (syncAction === 'reimport_deleted') reimportedCount += 1
      newCount += 1
    }
  }

  for (let i = 0; i < stmts.length; i += 50) {
    await db.batch(stmts.slice(i, i + 50))
  }

  return { newCount, dupCount, overwriteCount, reimportedCount }
}
