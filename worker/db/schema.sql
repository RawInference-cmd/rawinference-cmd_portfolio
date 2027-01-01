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
  avatar_url TEXT DEFAULT '',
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
  preset_name TEXT NOT NULL DEFAULT 'Material Ocean Dark',
  mode TEXT NOT NULL DEFAULT 'dark',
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

CREATE TABLE IF NOT EXISTS uploads (
  filename TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  data_base64 TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rate_limits (
  rate_key TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  count INTEGER NOT NULL
);

-- Idempotent fresh-start defaults
INSERT OR IGNORE INTO profile (
  id, name, handle, brand, brand_prompt, legacy_handle, role, location,
  availability, tagline, summary, bio_json, email, github, website,
  avatar_url, resume_url, cta_primary_json, cta_secondary_json, seo_json
) VALUES (
  1, '', '', '', '', '', '', '', '', '', '', '[]', '', '', '', '', '', '{}', '{}', '{}'
);

INSERT OR IGNORE INTO theme_config (
  id, preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json
) VALUES (
  'draft',
  'Material Ocean Dark',
  'dark',
  '{"primary":"#80CBC4","secondary":"#82AAFF","accent":"#C792EA","background":"#0F111A","surface":"#161925","text":"#EEFFFF"}',
  '{"headingFont":"JetBrains Mono","bodyFont":"JetBrains Mono","baseScale":1}',
  '{"radius":"rounded","cardStyle":"bordered"}',
  'terminal',
  '[{"id":"summary","label":"Summary","visible":true,"order":0},{"id":"experience","label":"Experience","visible":true,"order":1},{"id":"skills","label":"Skills","visible":true,"order":2},{"id":"projects","label":"Projects","visible":true,"order":3},{"id":"certificates","label":"Certificates","visible":true,"order":4},{"id":"notes","label":"Notes","visible":true,"order":5},{"id":"contact","label":"Contact","visible":true,"order":6}]'
);

INSERT OR IGNORE INTO theme_config (
  id, preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json
) VALUES (
  'published',
  'Material Ocean Dark',
  'dark',
  '{"primary":"#80CBC4","secondary":"#82AAFF","accent":"#C792EA","background":"#0F111A","surface":"#161925","text":"#EEFFFF"}',
  '{"headingFont":"JetBrains Mono","bodyFont":"JetBrains Mono","baseScale":1}',
  '{"radius":"rounded","cardStyle":"bordered"}',
  'terminal',
  '[{"id":"summary","label":"Summary","visible":true,"order":0},{"id":"experience","label":"Experience","visible":true,"order":1},{"id":"skills","label":"Skills","visible":true,"order":2},{"id":"projects","label":"Projects","visible":true,"order":3},{"id":"certificates","label":"Certificates","visible":true,"order":4},{"id":"notes","label":"Notes","visible":true,"order":5},{"id":"contact","label":"Contact","visible":true,"order":6}]'
);

INSERT OR IGNORE INTO sync_sources (platform, profile_url, enabled) VALUES ('credly', '', 1);
INSERT OR IGNORE INTO sync_sources (platform, profile_url, enabled) VALUES ('gcp', '', 1);
INSERT OR IGNORE INTO sync_sources (platform, profile_url, enabled) VALUES ('gdev', '', 1);
INSERT OR IGNORE INTO sync_sources (platform, profile_url, enabled) VALUES ('linkedin', '', 1);

INSERT OR IGNORE INTO meta_kv (key, value) VALUES ('seeded_fresh_v3_3', 'worker-init');
