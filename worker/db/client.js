import { seedDatabase } from './seed.js'
import { SCHEMA_STATEMENTS } from './schema.js'

let schemaReady = false

export async function ensureSchema(db) {
  if (schemaReady) return
  if (!db) {
    throw new Error('D1 database binding (DB) is missing.')
  }

  try {
    await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)))
    const auditColumns = await db.prepare('PRAGMA table_info(audit_logs)').all()
    if (!(auditColumns.results || []).some((column) => column.name === 'ip_hash')) {
      await db.prepare('ALTER TABLE audit_logs ADD COLUMN ip_hash TEXT').run()
    }
    await seedDatabase(db)
    schemaReady = true
  } catch (err) {
    schemaReady = false
    throw err
  }
}

export async function consumeRateLimit(db, key, limit, windowSeconds) {
  await db
    .prepare('DELETE FROM rate_limits WHERE window_started_at + 900 <= unixepoch()')
    .run()
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (rate_key, window_started_at, count)
       VALUES (?, unixepoch(), 1)
       ON CONFLICT(rate_key) DO UPDATE SET
         count = CASE
           WHEN window_started_at + ? <= unixepoch() THEN 1
           ELSE count + 1
         END,
         window_started_at = CASE
           WHEN window_started_at + ? <= unixepoch() THEN unixepoch()
           ELSE window_started_at
         END
       RETURNING count`
    )
    .bind(key, windowSeconds, windowSeconds)
    .first()
  return Number(row?.count || 0) <= limit
}

export async function clearRateLimit(db, key) {
  await db.prepare('DELETE FROM rate_limits WHERE rate_key = ?').bind(key).run()
}

export function safeJsonParse(raw, fallback) {
  if (!raw) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function slugify(str) {
  return String(str || 'item')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function rowToProfile(row) {
  if (!row) return null
  return {
    name: row.name,
    handle: row.handle,
    brand: row.brand,
    brandPrompt: row.brand_prompt,
    legacyHandle: row.legacy_handle,
    role: row.role,
    location: row.location,
    availability: row.availability,
    tagline: row.tagline,
    summary: row.summary,
    bio: safeJsonParse(row.bio_json, []),
    email: row.email,
    github: row.github,
    website: row.website,
    avatarUrl: row.avatar_url,
    resumeUrl: row.resume_url,
    ctaPrimary: safeJsonParse(row.cta_primary_json, {}),
    ctaSecondary: safeJsonParse(row.cta_secondary_json, {}),
    seo: safeJsonParse(row.seo_json, {}),
  }
}
