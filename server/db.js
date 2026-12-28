import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const DATA_DIR = path.join(__dirname, 'data')
export const DB_PATH = path.join(DATA_DIR, 'portfolio.db')

let dbInstance = null

export function getDb() {
  if (dbInstance) return dbInstance

  fs.mkdirSync(DATA_DIR, { recursive: true })
  const db = new DatabaseSync(DB_PATH)
  db.exec('PRAGMA journal_mode = WAL;')
  db.exec('PRAGMA foreign_keys = ON;')
  initSchema(db)
  dbInstance = db
  return db
}

export function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      handle TEXT NOT NULL,
      brand TEXT NOT NULL,
      brand_prompt TEXT,
      legacy_handle TEXT,
      role TEXT NOT NULL,
      location TEXT NOT NULL,
      availability TEXT,
      tagline TEXT,
      summary TEXT,
      bio_json TEXT DEFAULT '[]',
      email TEXT,
      github TEXT,
      website TEXT,
      avatar_url TEXT DEFAULT '/assets/hero-avatar.webp',
      resume_url TEXT DEFAULT '',
      cta_primary_json TEXT DEFAULT '{}',
      cta_secondary_json TEXT DEFAULT '{}',
      seo_json TEXT DEFAULT '{}',
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS social_links (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      handle TEXT,
      url TEXT NOT NULL,
      icon_key TEXT DEFAULT 'github',
      is_visible INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS skill_categories (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      accent_gradient TEXT,
      icon_key TEXT DEFAULT 'layers',
      is_visible INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id TEXT NOT NULL,
      name TEXT NOT NULL,
      level TEXT DEFAULT 'Proficient',
      score INTEGER DEFAULT 75,
      icon_key TEXT DEFAULT 'code',
      is_visible INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (category_id) REFERENCES skill_categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS timeline_items (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL DEFAULT 'experience',
      role TEXT NOT NULL,
      organization TEXT NOT NULL,
      period TEXT,
      location TEXT,
      type TEXT,
      summary TEXT,
      highlights_json TEXT DEFAULT '[]',
      stack_json TEXT DEFAULT '[]',
      is_visible INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      short_description TEXT,
      description TEXT,
      highlights_json TEXT DEFAULT '[]',
      tech_stack_json TEXT DEFAULT '[]',
      live_url TEXT,
      repo_url TEXT,
      cover_image TEXT DEFAULT '',
      screenshots_json TEXT DEFAULT '[]',
      thumbnail_preset_json TEXT DEFAULT '{}',
      featured INTEGER DEFAULT 0,
      is_visible INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      issuer TEXT NOT NULL,
      category TEXT,
      badge_text TEXT,
      issue_date TEXT,
      credential_id TEXT,
      verify_url TEXT,
      image_url TEXT,
      source_platform TEXT DEFAULT 'manual',
      external_id TEXT,
      summary TEXT,
      highlights_json TEXT DEFAULT '[]',
      visual_preset_json TEXT DEFAULT '{}',
      is_visible INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      date TEXT,
      read_time TEXT,
      tags_json TEXT DEFAULT '[]',
      summary TEXT,
      content_json TEXT DEFAULT '[]',
      cover_image TEXT DEFAULT '',
      is_visible INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS languages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      level TEXT DEFAULT 'Fluent',
      is_visible INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS stats (
      id TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      label TEXT NOT NULL,
      detail TEXT DEFAULT '',
      is_visible INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS theme_config (
      id TEXT PRIMARY KEY CHECK (id IN ('draft', 'published')),
      preset_name TEXT NOT NULL DEFAULT 'Material Lighter',
      mode TEXT NOT NULL DEFAULT 'light',
      tokens_json TEXT NOT NULL,
      typography_json TEXT NOT NULL,
      ui_json TEXT NOT NULL,
      layout_variant TEXT NOT NULL DEFAULT 'terminal',
      sections_json TEXT NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sync_sources (
      platform TEXT PRIMARY KEY,
      profile_url TEXT DEFAULT '',
      enabled INTEGER DEFAULT 1,
      last_synced_at TEXT,
      last_status TEXT,
      last_message TEXT
    );

    CREATE TABLE IF NOT EXISTS suggestions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      item_type TEXT NOT NULL,
      fingerprint TEXT UNIQUE NOT NULL,
      external_id TEXT,
      verify_url TEXT,
      payload_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sync_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      status TEXT NOT NULL,
      fetched_count INTEGER DEFAULT 0,
      new_count INTEGER DEFAULT 0,
      duplicate_count INTEGER DEFAULT 0,
      message TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS meta_kv (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `)

  ensureColumn(db, 'projects', 'cover_image', "TEXT DEFAULT ''")
  ensureColumn(db, 'notes', 'cover_image', "TEXT DEFAULT ''")
}

export function ensureColumn(db, table, column, definition) {
  const allowedTables = new Set(['projects', 'notes'])
  const allowedColumns = new Set(['cover_image'])
  if (!allowedTables.has(table) || !allowedColumns.has(column)) {
    throw new Error(`Disallowed migration target: ${table}.${column}`)
  }
  const columns = db.prepare(`PRAGMA table_info(${table})`).all()
  const exists = columns.some((col) => col.name === column)
  if (!exists) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`)
  }
}

export function safeJsonParse(raw, fallback) {
  if (!raw) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}
