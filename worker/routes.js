import {
  clearSessionCookie,
  createSessionCookie,
  getSession,
  isAuthConfigured,
  verifyCredentials,
} from './auth.js'
import {
  DEFAULT_THEME_CONFIG,
  getPublicPortfolio,
  rowToProfile,
  safeJsonParse,
  slugify,
} from './db.js'
import {
  ALLOWED_SYNC_HOSTS,
  UPLOAD_FILENAME_REGEX,
  clampString,
  detectMagicType,
  errorResponse,
  jsonResponse,
  requireSameOrigin,
  sanitizeHttpUrl,
  sanitizeStringArray,
  validateSyncUrl,
} from './security.js'
import {
  buildFingerprint,
  fetchCloudSkillsBoost,
  fetchCredlyBadges,
  fetchGoogleDevProfile,
  findLiveCertId,
  loadSyncState,
  normalizeText,
  parseLinkedInPayload,
  probeLinkedInUrl,
} from './sync.js'

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024
const VALID_SYNC_MODES = ['skip', 'reimport_deleted', 'force_all']

const REORDER_TABLES = {
  socials: 'social_links',
  'skill-categories': 'skill_categories',
  skill_categories: 'skill_categories',
  skills: 'skills',
  timeline: 'timeline_items',
  projects: 'projects',
  certificates: 'certificates',
  notes: 'notes',
  languages: 'languages',
  stats: 'stats',
}

function makeId(prefix, seed) {
  const base = slugify(seed)
  return base || `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

function parsePositiveId(raw) {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

async function readJsonBody(request, maxBytes = 200 * 1024) {
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > maxBytes) {
    throw new Error('Request payload too large.')
  }
  const text = await request.text()
  if (text.length > maxBytes) {
    throw new Error('Request payload too large.')
  }
  if (!text.trim()) return {}
  return JSON.parse(text)
}

function bytesToBase64(bytes) {
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize)
    binary += String.fromCharCode(...chunk)
  }
  return btoa(binary)
}

function base64ToBytes(base64) {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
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

async function getThemeConfig(db, id = 'draft') {
  const row = await db
    .prepare(
      `SELECT preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json FROM theme_config WHERE id = ?`
    )
    .bind(id)
    .first()
  if (!row) return DEFAULT_THEME_CONFIG
  return {
    presetName: row.preset_name,
    mode: row.mode,
    tokens: safeJsonParse(row.tokens_json, DEFAULT_THEME_CONFIG.tokens),
    typography: safeJsonParse(row.typography_json, DEFAULT_THEME_CONFIG.typography),
    ui: safeJsonParse(row.ui_json, DEFAULT_THEME_CONFIG.ui),
    layoutVariant: row.layout_variant,
    sections: safeJsonParse(row.sections_json, DEFAULT_THEME_CONFIG.sections),
  }
}

async function stageItems(db, platform, items, mode = 'skip') {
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

async function logSync(db, platform, status, newCount, dupCount, message) {
  await db.batch([
    db
      .prepare(
        `INSERT INTO sync_logs (platform, status, new_count, duplicate_count, message)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(platform, status, newCount, dupCount, clampString(message, 400)),
    db
      .prepare(
        `UPDATE sync_sources
         SET last_synced_at = CURRENT_TIMESTAMP, last_status = ?, last_message = ?
         WHERE platform = ?`
      )
      .bind(status, clampString(message, 400), platform),
  ])
}

async function commitSuggestionToLiveDb(db, suggestionRow, overridePayload) {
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

export async function handleApiRequest(request, env) {
  const url = new URL(request.url)
  const pathname = url.pathname.replace(/\/+$/, '') || '/'
  const method = request.method.toUpperCase()
  const isHttps = url.protocol === 'https:'
  const db = env.DB

  // Serve uploaded files from D1
  if (pathname.startsWith('/uploads/') && (method === 'GET' || method === 'HEAD')) {
    const filename = pathname.slice('/uploads/'.length)
    if (!UPLOAD_FILENAME_REGEX.test(filename)) {
      return errorResponse('Invalid filename.', 400)
    }
    const row = await db
      .prepare('SELECT mime, data_base64 FROM uploads WHERE filename = ?')
      .bind(filename)
      .first()
    if (!row) return errorResponse('File not found.', 404)
    const bytes = method === 'HEAD' ? null : base64ToBytes(row.data_base64)
    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': row.mime,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  }

  // Same-origin CSRF guard on mutating /api/* requests
  if (pathname.startsWith('/api/') && method !== 'GET' && method !== 'HEAD') {
    const csrfErr = requireSameOrigin(request)
    if (csrfErr) return csrfErr
  }

  // ── Public Routes ────────────────────────────────────────────
  if (pathname === '/api/health' && method === 'GET') {
    return jsonResponse({ ok: true, runtime: 'cloudflare-worker' })
  }

  if (pathname === '/api/portfolio' && method === 'GET') {
    const data = await getPublicPortfolio(db)
    return jsonResponse(data, 200, { 'Cache-Control': 'no-store' })
  }

  // ── Auth Routes ──────────────────────────────────────────────
  if (pathname === '/api/auth/me' && method === 'GET') {
    const configured = isAuthConfigured(env)
    const session = await getSession(request, env)
    return jsonResponse({
      configured,
      authenticated: Boolean(session),
      user: session ? { username: session.username } : null,
    })
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    if (!isAuthConfigured(env)) {
      return errorResponse(
        'Admin credentials are not configured on Cloudflare Workers yet.',
        503
      )
    }
    let body
    try {
      body = await readJsonBody(request, 16 * 1024)
    } catch {
      return errorResponse('Invalid JSON body.', 400)
    }
    const ok = await verifyCredentials(env, body.username, body.password)
    if (!ok) {
      return errorResponse('Invalid username or password.', 401)
    }
    const username = String(env.ADMIN_USERNAME || 'admin')
    const cookie = await createSessionCookie(env, username, isHttps)
    return jsonResponse({ ok: true, user: { username } }, 200, { 'Set-Cookie': cookie })
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    return jsonResponse({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie(isHttps) })
  }

  // ── Require Auth for /api/admin/* ────────────────────────────
  if (!pathname.startsWith('/api/admin')) {
    return errorResponse('API endpoint not found.', 404)
  }

  const session = await getSession(request, env)
  if (!session) {
    return errorResponse('Authentication required.', 401)
  }

  // ── Overview ─────────────────────────────────────────────────
  if (pathname === '/api/admin/overview' && method === 'GET') {
    const [
      projects,
      certificates,
      skills,
      skillCategories,
      experience,
      education,
      notes,
      languages,
      stats,
      pendingSuggestions,
    ] = await Promise.all([
      db.prepare('SELECT COUNT(*) AS c FROM projects').first(),
      db.prepare('SELECT COUNT(*) AS c FROM certificates').first(),
      db.prepare('SELECT COUNT(*) AS c FROM skills').first(),
      db.prepare('SELECT COUNT(*) AS c FROM skill_categories').first(),
      db.prepare("SELECT COUNT(*) AS c FROM timeline_items WHERE kind = 'experience'").first(),
      db.prepare("SELECT COUNT(*) AS c FROM timeline_items WHERE kind = 'education'").first(),
      db.prepare('SELECT COUNT(*) AS c FROM notes').first(),
      db.prepare('SELECT COUNT(*) AS c FROM languages').first(),
      db.prepare('SELECT COUNT(*) AS c FROM stats').first(),
      db.prepare("SELECT COUNT(*) AS c FROM suggestions WHERE status = 'pending'").first(),
    ])

    return jsonResponse({
      counts: {
        projects: projects?.c || 0,
        certificates: certificates?.c || 0,
        skills: skills?.c || 0,
        skillCategories: skillCategories?.c || 0,
        experience: experience?.c || 0,
        education: education?.c || 0,
        notes: notes?.c || 0,
        languages: languages?.c || 0,
        stats: stats?.c || 0,
        pendingSuggestions: pendingSuggestions?.c || 0,
      },
    })
  }

  // ── Export Live Snapshot (Cloudflare D1 is already live!) ───
  if (pathname === '/api/admin/export-snapshot' && method === 'POST') {
    return jsonResponse({
      ok: true,
      live: true,
      mediaCount: 0,
      message: 'Already live on Cloudflare D1! All changes are published immediately.',
    })
  }

  // ── Profile ──────────────────────────────────────────────────
  if (pathname === '/api/admin/profile') {
    if (method === 'GET') {
      const row = await db.prepare('SELECT * FROM profile WHERE id = 1').first()
      if (!row) return errorResponse('Profile not found.', 404)
      return jsonResponse({ profile: rowToProfile(row) })
    }
    if (method === 'PUT') {
      const b = await readJsonBody(request)
      await db
        .prepare(
          `UPDATE profile SET
            name = ?, handle = ?, brand = ?, brand_prompt = ?, legacy_handle = ?,
            role = ?, location = ?, availability = ?, tagline = ?, summary = ?,
            bio_json = ?, email = ?, github = ?, website = ?, avatar_url = ?,
            resume_url = ?, cta_primary_json = ?, cta_secondary_json = ?,
            seo_json = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = 1`
        )
        .bind(
          clampString(b.name || '', 150),
          clampString(b.handle || '', 100),
          clampString(b.brand || b.handle || '', 100),
          clampString(b.brandPrompt || '', 100),
          clampString(b.legacyHandle || '', 100),
          clampString(b.role || '', 160),
          clampString(b.location || '', 120),
          clampString(b.availability || '', 160),
          clampString(b.tagline || '', 300),
          clampString(b.summary || '', 1500),
          JSON.stringify(Array.isArray(b.bio) ? b.bio : []),
          clampString(b.email || '', 200),
          sanitizeHttpUrl(b.github || '', { allowRelative: false }),
          sanitizeHttpUrl(b.website || '', { allowRelative: true, allowHash: true }),
          sanitizeHttpUrl(b.avatarUrl || '', { allowRelative: true }),
          sanitizeHttpUrl(b.resumeUrl || '', { allowRelative: true }),
          JSON.stringify(b.ctaPrimary || {}),
          JSON.stringify(b.ctaSecondary || {}),
          JSON.stringify(b.seo || {})
        )
        .run()
      return jsonResponse({ ok: true })
    }
  }

  // ── Theme Studio ─────────────────────────────────────────────
  if (pathname === '/api/admin/theme/draft') {
    if (method === 'GET') {
      const draft = await getThemeConfig(db, 'draft')
      return jsonResponse({ draft })
    }
    if (method === 'PUT') {
      const b = await readJsonBody(request)
      const draft = {
        presetName: clampString(b.presetName || DEFAULT_THEME_CONFIG.presetName, 60),
        mode: b.mode === 'light' ? 'light' : 'dark',
        tokens: b.tokens || DEFAULT_THEME_CONFIG.tokens,
        typography: b.typography || DEFAULT_THEME_CONFIG.typography,
        ui: b.ui || DEFAULT_THEME_CONFIG.ui,
        layoutVariant: ['terminal', 'bento', 'split'].includes(b.layoutVariant)
          ? b.layoutVariant
          : 'terminal',
        sections: Array.isArray(b.sections) ? b.sections : DEFAULT_THEME_CONFIG.sections,
      }
      await db
        .prepare(
          `INSERT INTO theme_config (id, preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json, updated_at)
           VALUES ('draft', ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(id) DO UPDATE SET
             preset_name = excluded.preset_name,
             mode = excluded.mode,
             tokens_json = excluded.tokens_json,
             typography_json = excluded.typography_json,
             ui_json = excluded.ui_json,
             layout_variant = excluded.layout_variant,
             sections_json = excluded.sections_json,
             updated_at = CURRENT_TIMESTAMP`
        )
        .bind(
          draft.presetName,
          draft.mode,
          JSON.stringify(draft.tokens),
          JSON.stringify(draft.typography),
          JSON.stringify(draft.ui),
          draft.layoutVariant,
          JSON.stringify(draft.sections)
        )
        .run()
      return jsonResponse({ ok: true, draft })
    }
  }

  if (pathname === '/api/admin/theme/publish' && method === 'POST') {
    const draft = await getThemeConfig(db, 'draft')
    await db
      .prepare(
        `INSERT INTO theme_config (id, preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json, updated_at)
         VALUES ('published', ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(id) DO UPDATE SET
           preset_name = excluded.preset_name,
           mode = excluded.mode,
           tokens_json = excluded.tokens_json,
           typography_json = excluded.typography_json,
           ui_json = excluded.ui_json,
           layout_variant = excluded.layout_variant,
           sections_json = excluded.sections_json,
           updated_at = CURRENT_TIMESTAMP`
      )
      .bind(
        draft.presetName,
        draft.mode,
        JSON.stringify(draft.tokens),
        JSON.stringify(draft.typography),
        JSON.stringify(draft.ui),
        draft.layoutVariant,
        JSON.stringify(draft.sections)
      )
      .run()
    return jsonResponse({ ok: true, published: draft })
  }

  if (pathname === '/api/admin/theme/reset' && method === 'POST') {
    await db.batch([
      db
        .prepare(
          `INSERT INTO theme_config (id, preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json, updated_at)
           VALUES ('draft', ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(id) DO UPDATE SET
             preset_name = excluded.preset_name,
             mode = excluded.mode,
             tokens_json = excluded.tokens_json,
             typography_json = excluded.typography_json,
             ui_json = excluded.ui_json,
             layout_variant = excluded.layout_variant,
             sections_json = excluded.sections_json,
             updated_at = CURRENT_TIMESTAMP`
        )
        .bind(
          DEFAULT_THEME_CONFIG.preset_name,
          DEFAULT_THEME_CONFIG.mode,
          JSON.stringify(DEFAULT_THEME_CONFIG.tokens),
          JSON.stringify(DEFAULT_THEME_CONFIG.typography),
          JSON.stringify(DEFAULT_THEME_CONFIG.ui),
          DEFAULT_THEME_CONFIG.layout_variant,
          JSON.stringify(DEFAULT_THEME_CONFIG.sections)
        ),
      db
        .prepare(
          `INSERT INTO theme_config (id, preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json, updated_at)
           VALUES ('published', ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(id) DO UPDATE SET
             preset_name = excluded.preset_name,
             mode = excluded.mode,
             tokens_json = excluded.tokens_json,
             typography_json = excluded.typography_json,
             ui_json = excluded.ui_json,
             layout_variant = excluded.layout_variant,
             sections_json = excluded.sections_json,
             updated_at = CURRENT_TIMESTAMP`
        )
        .bind(
          DEFAULT_THEME_CONFIG.preset_name,
          DEFAULT_THEME_CONFIG.mode,
          JSON.stringify(DEFAULT_THEME_CONFIG.tokens),
          JSON.stringify(DEFAULT_THEME_CONFIG.typography),
          JSON.stringify(DEFAULT_THEME_CONFIG.ui),
          DEFAULT_THEME_CONFIG.layout_variant,
          JSON.stringify(DEFAULT_THEME_CONFIG.sections)
        ),
    ])
    return jsonResponse({ ok: true, draft: DEFAULT_THEME_CONFIG })
  }

  // ── Media Uploads (stored in D1, max 2MB) ────────────────────
  if (pathname === '/api/admin/upload' && method === 'POST') {
    const rawMime = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    const allowedMimes = [
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/gif',
      'application/pdf',
    ]
    if (!allowedMimes.includes(rawMime)) {
      return errorResponse('Unsupported file type. Allowed: PNG, JPG, WebP, GIF, PDF.', 415)
    }

    const arrayBuf = await request.arrayBuffer()
    if (arrayBuf.byteLength === 0) {
      return errorResponse('Uploaded file is empty.', 400)
    }
    if (arrayBuf.byteLength > MAX_UPLOAD_BYTES) {
      return errorResponse('File exceeds the 2 MB Cloudflare D1 upload limit.', 413)
    }

    const bytes = new Uint8Array(arrayBuf)
    const detected = detectMagicType(bytes)
    if (!detected || detected.mime !== rawMime) {
      return errorResponse('File content does not match its declared MIME type.', 415)
    }

    const filename = `${crypto.randomUUID()}${detected.ext}`
    const dataBase64 = bytesToBase64(bytes)

    await db
      .prepare(
        `INSERT INTO uploads (filename, mime, size, data_base64) VALUES (?, ?, ?, ?)`
      )
      .bind(filename, detected.mime, bytes.byteLength, dataBase64)
      .run()

    return jsonResponse(
      {
        ok: true,
        url: `/uploads/${filename}`,
        filename,
        mime: detected.mime,
        size: bytes.byteLength,
      },
      201
    )
  }

  if (pathname === '/api/admin/uploads' && method === 'GET') {
    const rows = await db
      .prepare(
        'SELECT filename, mime, size, created_at FROM uploads ORDER BY created_at DESC'
      )
      .all()
    const items = (rows.results || []).map((r) => ({
      filename: r.filename,
      url: `/uploads/${r.filename}`,
      mime: r.mime,
      size: r.size,
      createdAt: r.created_at,
    }))
    return jsonResponse({ items })
  }

  if (pathname.startsWith('/api/admin/uploads/') && method === 'DELETE') {
    const filename = pathname.slice('/api/admin/uploads/'.length)
    if (!UPLOAD_FILENAME_REGEX.test(filename)) {
      return errorResponse('Invalid filename.', 400)
    }
    const result = await db.prepare('DELETE FROM uploads WHERE filename = ?').bind(filename).run()
    if (!result?.meta?.changes) return errorResponse('File not found.', 404)
    return jsonResponse({ ok: true, filename })
  }

  // ── Reorder & Bulk Actions ───────────────────────────────────
  if (pathname === '/api/admin/reorder' && method === 'POST') {
    const { table, orderedIds } = await readJsonBody(request)
    if (
      typeof table !== 'string' ||
      !Object.hasOwn(REORDER_TABLES, table) ||
      !Array.isArray(orderedIds)
    ) {
      return errorResponse('Invalid table or orderedIds array.', 400)
    }
    const sqlTable = REORDER_TABLES[table]
    const stmts = orderedIds
      .slice(0, 500)
      .map((id, idx) =>
        db.prepare(`UPDATE ${sqlTable} SET sort_order = ? WHERE id = ?`).bind(idx, id)
      )
    if (stmts.length > 0) await db.batch(stmts)
    return jsonResponse({ ok: true })
  }

  if (pathname === '/api/admin/bulk' && method === 'POST') {
    const { table, action, ids } = await readJsonBody(request)
    if (typeof table !== 'string' || !Object.hasOwn(REORDER_TABLES, table)) {
      return errorResponse('Invalid table.', 400)
    }
    if (!['delete', 'show', 'hide'].includes(action)) {
      return errorResponse('Invalid bulk action.', 400)
    }
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500) {
      return errorResponse('ids must be a non-empty array (max 500).', 400)
    }
    const sqlTable = REORDER_TABLES[table]
    const cleanIds = Array.from(
      new Set(
        table === 'skills'
          ? ids.map((id) => parsePositiveId(id)).filter((id) => id !== null)
          : ids.map((id) => String(id || '').trim()).filter(Boolean)
      )
    )
    if (cleanIds.length === 0) return errorResponse('No valid IDs provided.', 400)

    const stmts = cleanIds.map((id) => {
      if (action === 'delete') return db.prepare(`DELETE FROM ${sqlTable} WHERE id = ?`).bind(id)
      const vis = action === 'show' ? 1 : 0
      return db.prepare(`UPDATE ${sqlTable} SET is_visible = ? WHERE id = ?`).bind(vis, id)
    })
    await db.batch(stmts)
    return jsonResponse({ ok: true, affected: cleanIds.length })
  }

  // ── Auto-Sync Routes ─────────────────────────────────────────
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
      const list = Array.isArray(b.sources) ? b.sources : []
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
    const sources = (sourcesRes.results || []).filter(
      (s) => target === 'all' || s.platform === target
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
      await logSync(db, src.platform, result.status, counts.newCount, counts.dupCount, msg)
      summary.push({
        platform: src.platform,
        status: result.status,
        message: msg,
        newCount: counts.newCount,
        duplicateCount: counts.dupCount,
        overwriteCount: counts.overwriteCount,
        reimportedCount: counts.reimportedCount,
      })
    }

    const hasError = summary.some((s) => s.status === 'error')
    const hasOk = summary.some((s) => s.status === 'ok')
    const overallStatus = hasError ? (hasOk ? 'partial' : 'error') : 'ok'
    return jsonResponse({ ok: true, status: overallStatus, summary })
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
    await logSync(db, 'linkedin', 'ok', counts.newCount, counts.dupCount, message)
    return jsonResponse({ ok: true, ...counts, message })
  }

  if (pathname === '/api/admin/suggestions' && method === 'GET') {
    const status = url.searchParams.get('status') || 'pending'
    const bound = await db
      .prepare('SELECT * FROM suggestions WHERE status = ? ORDER BY id DESC LIMIT 300')
      .bind(status)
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
    const { action, ids } = await readJsonBody(request)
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
    const body = await readJsonBody(request)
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

  // ── Generic CMS Resources ────────────────────────────────────
  const resourceMatch = pathname.match(/^\/api\/admin\/([a-z0-9_-]+)(?:\/([^/]+))?$/)
  if (resourceMatch) {
    const resource = resourceMatch[1]
    const itemId = resourceMatch[2] ? decodeURIComponent(resourceMatch[2]) : null
    const handled = await handleCrudResource(db, resource, itemId, method, request)
    if (handled) return handled
  }

  return errorResponse('Admin endpoint not found.', 404)
}

async function handleCrudResource(db, resource, itemId, method, request) {
  if (resource === 'socials') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM social_links ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          label: r.label,
          handle: r.handle,
          url: r.url,
          iconKey: r.icon_key,
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request)
      const id = b.id || makeId('social', b.label)
      const c = await db.prepare('SELECT COUNT(*) AS c FROM social_links').first()
      await db
        .prepare(
          'INSERT INTO social_links (id, label, handle, url, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(
          id,
          clampString(b.label || '', 100),
          clampString(b.handle || '', 100),
          sanitizeHttpUrl(b.url || '', { allowMailto: true }),
          clampString(b.iconKey || 'github', 40),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request)
      await db
        .prepare(
          'UPDATE social_links SET label = ?, handle = ?, url = ?, icon_key = ?, is_visible = ? WHERE id = ?'
        )
        .bind(
          clampString(b.label || '', 100),
          clampString(b.handle || '', 100),
          sanitizeHttpUrl(b.url || '', { allowMailto: true }),
          clampString(b.iconKey || 'github', 40),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM social_links WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }

  if (resource === 'skill-categories' || resource === 'skill_categories') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM skill_categories ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          accentGradient: r.accent_gradient,
          iconKey: r.icon_key,
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request)
      const id = b.id || makeId('cat', b.title)
      const c = await db.prepare('SELECT COUNT(*) AS c FROM skill_categories').first()
      await db
        .prepare(
          'INSERT INTO skill_categories (id, title, description, accent_gradient, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(
          id,
          clampString(b.title || '', 120),
          clampString(b.description || '', 400),
          clampString(b.accentGradient || '', 120),
          clampString(b.iconKey || 'layers', 40),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request)
      await db
        .prepare(
          'UPDATE skill_categories SET title = ?, description = ?, accent_gradient = ?, icon_key = ?, is_visible = ? WHERE id = ?'
        )
        .bind(
          clampString(b.title || '', 120),
          clampString(b.description || '', 400),
          clampString(b.accentGradient || '', 120),
          clampString(b.iconKey || 'layers', 40),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM skill_categories WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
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
      const b = await readJsonBody(request)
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
      const b = await readJsonBody(request)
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

  if (resource === 'timeline') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM timeline_items ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          kind: r.kind,
          role: r.role,
          organization: r.organization,
          period: r.period,
          location: r.location,
          type: r.type,
          summary: r.summary,
          highlights: safeJsonParse(r.highlights_json, []),
          stack: safeJsonParse(r.stack_json, []),
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request)
      const id = b.id || `${makeId('tl', b.role)}-${crypto.randomUUID().slice(0, 4)}`
      const c = await db.prepare('SELECT COUNT(*) AS c FROM timeline_items').first()
      await db
        .prepare(
          `INSERT INTO timeline_items (
            id, kind, role, organization, period, location, type, summary,
            highlights_json, stack_json, is_visible, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          b.kind === 'education' ? 'education' : 'experience',
          clampString(b.role || '', 160),
          clampString(b.organization || '', 160),
          clampString(b.period || '', 80),
          clampString(b.location || '', 120),
          clampString(b.type || '', 60),
          clampString(b.summary || '', 800),
          JSON.stringify(sanitizeStringArray(b.highlights, 15, 260)),
          JSON.stringify(sanitizeStringArray(b.stack, 25, 60)),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request)
      await db
        .prepare(
          `UPDATE timeline_items SET
            kind = ?, role = ?, organization = ?, period = ?, location = ?, type = ?,
            summary = ?, highlights_json = ?, stack_json = ?, is_visible = ?
           WHERE id = ?`
        )
        .bind(
          b.kind === 'education' ? 'education' : 'experience',
          clampString(b.role || '', 160),
          clampString(b.organization || '', 160),
          clampString(b.period || '', 80),
          clampString(b.location || '', 120),
          clampString(b.type || '', 60),
          clampString(b.summary || '', 800),
          JSON.stringify(sanitizeStringArray(b.highlights, 15, 260)),
          JSON.stringify(sanitizeStringArray(b.stack, 25, 60)),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM timeline_items WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }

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
      const b = await readJsonBody(request)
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
          sanitizeHttpUrl(b.coverImage || '', { allowRelative: true }),
          JSON.stringify(Array.isArray(b.screenshots) ? b.screenshots : []),
          JSON.stringify(b.visualPreset || b.thumbnailPreset || {}),
          b.featured ? 1 : 0,
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request)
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
          sanitizeHttpUrl(b.coverImage || '', { allowRelative: true }),
          JSON.stringify(Array.isArray(b.screenshots) ? b.screenshots : []),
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
      const b = await readJsonBody(request)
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
          sanitizeHttpUrl(b.imageUrl || '', { allowRelative: true }),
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
      const b = await readJsonBody(request)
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
          sanitizeHttpUrl(b.imageUrl || '', { allowRelative: true }),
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

  if (resource === 'notes') {
    if (method === 'GET') {
      const res = await db.prepare('SELECT * FROM notes ORDER BY sort_order ASC').all()
      return jsonResponse({
        items: (res.results || []).map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          date: r.date,
          readTime: r.read_time,
          tags: safeJsonParse(r.tags_json, []),
          summary: r.summary,
          coverImage: r.cover_image || '',
          content: safeJsonParse(r.content_json, []),
          isVisible: Boolean(r.is_visible),
          sortOrder: r.sort_order,
        })),
      })
    }
    if (method === 'POST') {
      const b = await readJsonBody(request)
      const id = b.id || makeId('note', b.title)
      const c = await db.prepare('SELECT COUNT(*) AS c FROM notes').first()
      await db
        .prepare(
          `INSERT INTO notes (
            id, slug, title, date, read_time, tags_json, summary, cover_image,
            content_json, is_visible, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          clampString(b.slug || slugify(b.title), 140),
          clampString(b.title || '', 200),
          clampString(b.date || '', 40),
          clampString(b.readTime || '3 min read', 40),
          JSON.stringify(sanitizeStringArray(b.tags, 12, 40)),
          clampString(b.summary || '', 500),
          sanitizeHttpUrl(b.coverImage || '', { allowRelative: true }),
          JSON.stringify(Array.isArray(b.content) ? b.content : []),
          b.isVisible === false ? 0 : 1,
          c?.c || 0
        )
        .run()
      return jsonResponse({ ok: true, id }, 201)
    }
    if (method === 'PUT' && itemId) {
      const b = await readJsonBody(request)
      await db
        .prepare(
          `UPDATE notes SET
            slug = ?, title = ?, date = ?, read_time = ?, tags_json = ?,
            summary = ?, cover_image = ?, content_json = ?, is_visible = ?
           WHERE id = ?`
        )
        .bind(
          clampString(b.slug || slugify(b.title), 140),
          clampString(b.title || '', 200),
          clampString(b.date || '', 40),
          clampString(b.readTime || '3 min read', 40),
          JSON.stringify(sanitizeStringArray(b.tags, 12, 40)),
          clampString(b.summary || '', 500),
          sanitizeHttpUrl(b.coverImage || '', { allowRelative: true }),
          JSON.stringify(Array.isArray(b.content) ? b.content : []),
          b.isVisible === false ? 0 : 1,
          itemId
        )
        .run()
      return jsonResponse({ ok: true })
    }
    if (method === 'DELETE' && itemId) {
      await db.prepare('DELETE FROM notes WHERE id = ?').bind(itemId).run()
      return jsonResponse({ ok: true })
    }
  }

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
      const b = await readJsonBody(request)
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
      const b = await readJsonBody(request)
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
      const b = await readJsonBody(request)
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
      const b = await readJsonBody(request)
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
