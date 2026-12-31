export const DEFAULT_THEME_CONFIG = {
  preset_name: 'Material Ocean Dark',
  mode: 'dark',
  tokens: {
    primary: '#80CBC4',
    secondary: '#82AAFF',
    accent: '#C792EA',
    background: '#0F111A',
    surface: '#161925',
    text: '#EEFFFF',
  },
  typography: {
    headingFont: 'JetBrains Mono',
    bodyFont: 'JetBrains Mono',
    baseScale: 1,
  },
  ui: {
    radius: 'rounded',
    cardStyle: 'bordered',
  },
  layout_variant: 'terminal',
  sections: [
    { id: 'summary', label: 'Summary', visible: true, order: 0 },
    { id: 'experience', label: 'Experience', visible: true, order: 1 },
    { id: 'skills', label: 'Skills', visible: true, order: 2 },
    { id: 'projects', label: 'Projects', visible: true, order: 3 },
    { id: 'certificates', label: 'Certificates', visible: true, order: 4 },
    { id: 'notes', label: 'Notes', visible: true, order: 5 },
    { id: 'contact', label: 'Contact', visible: true, order: 6 },
  ],
}

const DEFAULT_SYNC_PLATFORMS = ['credly', 'gcp', 'gdev', 'linkedin']

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS profile (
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
  )`,
  `CREATE TABLE IF NOT EXISTS social_links (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    handle TEXT,
    url TEXT NOT NULL,
    icon_key TEXT DEFAULT 'github',
    is_visible INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS skill_categories (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    accent_gradient TEXT,
    icon_key TEXT DEFAULT 'layers',
    is_visible INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id TEXT NOT NULL,
    name TEXT NOT NULL,
    level TEXT DEFAULT 'Proficient',
    score INTEGER DEFAULT 75,
    icon_key TEXT DEFAULT 'code',
    is_visible INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES skill_categories(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS timeline_items (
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
  )`,
  `CREATE TABLE IF NOT EXISTS projects (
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
  )`,
  `CREATE TABLE IF NOT EXISTS certificates (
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
  )`,
  `CREATE TABLE IF NOT EXISTS notes (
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
  )`,
  `CREATE TABLE IF NOT EXISTS languages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    level TEXT DEFAULT 'Fluent',
    is_visible INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS stats (
    id TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    label TEXT NOT NULL,
    detail TEXT DEFAULT '',
    is_visible INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS theme_config (
    id TEXT PRIMARY KEY CHECK (id IN ('draft', 'published')),
    preset_name TEXT NOT NULL DEFAULT 'Material Ocean Dark',
    mode TEXT NOT NULL DEFAULT 'dark',
    tokens_json TEXT NOT NULL,
    typography_json TEXT NOT NULL,
    ui_json TEXT NOT NULL,
    layout_variant TEXT NOT NULL DEFAULT 'terminal',
    sections_json TEXT NOT NULL,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS sync_sources (
    platform TEXT PRIMARY KEY,
    profile_url TEXT DEFAULT '',
    enabled INTEGER DEFAULT 1,
    last_synced_at TEXT,
    last_status TEXT,
    last_message TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS suggestions (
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
  )`,
  `CREATE TABLE IF NOT EXISTS sync_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform TEXT NOT NULL,
    status TEXT NOT NULL,
    fetched_count INTEGER DEFAULT 0,
    new_count INTEGER DEFAULT 0,
    duplicate_count INTEGER DEFAULT 0,
    message TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS meta_kv (
    key TEXT PRIMARY KEY,
    value TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS uploads (
    filename TEXT PRIMARY KEY,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    data_base64 TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
]

let schemaReady = false

export async function ensureSchema(db) {
  if (schemaReady) return
  if (!db) {
    throw new Error('D1 database binding (DB) is missing.')
  }

  try {
    const batch = SCHEMA_STATEMENTS.map((sql) => db.prepare(sql))

    batch.push(
      db.prepare(
        `INSERT OR IGNORE INTO profile (
          id, name, handle, brand, brand_prompt, legacy_handle, role, location,
          availability, tagline, summary, bio_json, email, github, website,
          avatar_url, resume_url, cta_primary_json, cta_secondary_json, seo_json
        ) VALUES (
          1, '', '', '', '', '', '', '', '', '', '', '[]', '', '', '', '', '', '{}', '{}', '{}'
        )`
      )
    )

    const tokensJson = JSON.stringify(DEFAULT_THEME_CONFIG.tokens)
    const typographyJson = JSON.stringify(DEFAULT_THEME_CONFIG.typography)
    const uiJson = JSON.stringify(DEFAULT_THEME_CONFIG.ui)
    const sectionsJson = JSON.stringify(DEFAULT_THEME_CONFIG.sections)

    for (const id of ['draft', 'published']) {
      batch.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO theme_config (
              id, preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            DEFAULT_THEME_CONFIG.preset_name,
            DEFAULT_THEME_CONFIG.mode,
            tokensJson,
            typographyJson,
            uiJson,
            DEFAULT_THEME_CONFIG.layout_variant,
            sectionsJson
          )
      )
    }

    for (const platform of DEFAULT_SYNC_PLATFORMS) {
      batch.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO sync_sources (platform, profile_url, enabled) VALUES (?, '', 1)`
          )
          .bind(platform)
      )
    }

    for (const cat of [
      { id: 'frontend', title: 'Frontend & UI', description: 'Web user interfaces and frontend engineering', accent_gradient: 'linear-gradient(135deg, #3B82F6 0%, #10B981 100%)', icon_key: 'layout' },
      { id: 'backend-db', title: 'Backend & Databases', description: 'Server APIs, distributed systems, and databases', accent_gradient: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)', icon_key: 'database' },
      { id: 'ai-agents', title: 'AI & Agentic Workflows', description: 'LLM integrations, agentic workflows, and AI tooling', accent_gradient: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)', icon_key: 'cpu' },
      { id: 'cloud-devops', title: 'Cloud & DevOps', description: 'Cloud infrastructure, CI/CD pipelines, and containerization', accent_gradient: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)', icon_key: 'cloud' }
    ]) {
      batch.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO skill_categories (id, title, description, accent_gradient, icon_key, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, 1, 0)`
          )
          .bind(cat.id, cat.title, cat.description, cat.accent_gradient, cat.icon_key)
      )
    }

    batch.push(
      db
        .prepare(`INSERT OR IGNORE INTO meta_kv (key, value) VALUES (?, ?)`)
        .bind('seeded_fresh_v3_3', 'worker-init')
    )

    await db.batch(batch)
    schemaReady = true
  } catch (err) {
    schemaReady = false
    throw err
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

export async function getPublicPortfolio(db) {
  const [
    profileRow,
    socialsRes,
    catsRes,
    skillsRes,
    expRes,
    eduRes,
    projectsRes,
    certsRes,
    notesRes,
    langsRes,
    statsRes,
    themeRow,
  ] = await Promise.all([
    db.prepare('SELECT * FROM profile WHERE id = 1').first(),
    db.prepare('SELECT * FROM social_links WHERE is_visible = 1 ORDER BY sort_order ASC').all(),
    db.prepare('SELECT * FROM skill_categories WHERE is_visible = 1 ORDER BY sort_order ASC').all(),
    db.prepare('SELECT * FROM skills WHERE is_visible = 1 ORDER BY sort_order ASC').all(),
    db
      .prepare(
        "SELECT * FROM timeline_items WHERE kind = 'experience' AND is_visible = 1 ORDER BY sort_order ASC"
      )
      .all(),
    db
      .prepare(
        "SELECT * FROM timeline_items WHERE kind = 'education' AND is_visible = 1 ORDER BY sort_order ASC"
      )
      .all(),
    db.prepare('SELECT * FROM projects WHERE is_visible = 1 ORDER BY sort_order ASC').all(),
    db.prepare('SELECT * FROM certificates WHERE is_visible = 1 ORDER BY sort_order ASC').all(),
    db.prepare('SELECT * FROM notes WHERE is_visible = 1 ORDER BY sort_order ASC').all(),
    db.prepare('SELECT * FROM languages WHERE is_visible = 1 ORDER BY sort_order ASC').all(),
    db.prepare('SELECT * FROM stats WHERE is_visible = 1 ORDER BY sort_order ASC').all(),
    db.prepare("SELECT * FROM theme_config WHERE id = 'published'").first(),
  ])

  const profile = rowToProfile(profileRow)

  const socialLinks = (socialsRes.results || []).map((s) => ({
    id: s.id,
    label: s.label,
    handle: s.handle,
    url: s.url,
    iconKey: s.icon_key,
  }))

  const skillRows = skillsRes.results || []
  const skillCategories = (catsRes.results || []).map((c) => ({
    id: c.id,
    title: c.title,
    description: c.description,
    accentGradient: c.accent_gradient,
    iconKey: c.icon_key,
    skills: skillRows
      .filter((s) => s.category_id === c.id)
      .map((s) => ({
        id: s.id,
        name: s.name,
        level: s.level,
        score: s.score,
        iconKey: s.icon_key,
      })),
  }))

  const mapTimeline = (t) => ({
    id: t.id,
    role: t.role,
    organization: t.organization,
    period: t.period,
    location: t.location,
    type: t.type,
    summary: t.summary,
    highlights: safeJsonParse(t.highlights_json, []),
    stack: safeJsonParse(t.stack_json, []),
  })

  const experience = (expRes.results || []).map(mapTimeline)
  const education = (eduRes.results || []).map(mapTimeline)

  const projects = (projectsRes.results || []).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    shortDescription: p.short_description,
    description: p.description,
    highlights: safeJsonParse(p.highlights_json, []),
    techStack: safeJsonParse(p.tech_stack_json, []),
    liveUrl: p.live_url,
    repoUrl: p.repo_url,
    coverImage: p.cover_image || '',
    screenshots: safeJsonParse(p.screenshots_json, []),
    thumbnailPreset: safeJsonParse(p.thumbnail_preset_json, {}),
    featured: Boolean(p.featured),
  }))

  const certificates = (certsRes.results || []).map((c) => ({
    id: c.id,
    title: c.title,
    issuer: c.issuer,
    category: c.category,
    badgeText: c.badge_text,
    issueDate: c.issue_date,
    credentialId: c.credential_id,
    verifyUrl: c.verify_url,
    imageUrl: c.image_url,
    sourcePlatform: c.source_platform,
    summary: c.summary,
    highlights: safeJsonParse(c.highlights_json, []),
    visualPreset: safeJsonParse(c.visual_preset_json, {}),
  }))

  const notes = (notesRes.results || []).map((n) => ({
    id: n.id,
    slug: n.slug,
    title: n.title,
    date: n.date,
    readTime: n.read_time,
    tags: safeJsonParse(n.tags_json, []),
    summary: n.summary,
    content: safeJsonParse(n.content_json, []),
    coverImage: n.cover_image || '',
  }))

  const languages = (langsRes.results || []).map((l) => ({
    id: l.id,
    name: l.name,
    level: l.level,
  }))

  const stats = (statsRes.results || []).map((s) => ({
    id: s.id,
    value: s.value,
    label: s.label,
    detail: s.detail || '',
  }))

  const theme = themeRow
    ? {
        presetName: themeRow.preset_name,
        mode: themeRow.mode,
        tokens: safeJsonParse(themeRow.tokens_json, {}),
        typography: safeJsonParse(themeRow.typography_json, {}),
        ui: safeJsonParse(themeRow.ui_json, {}),
        layoutVariant: themeRow.layout_variant,
        sections: safeJsonParse(themeRow.sections_json, []),
      }
    : null

  return {
    profile,
    socialLinks,
    skillCategories,
    experience,
    education,
    projects,
    certificates,
    notes,
    languages,
    stats,
    theme,
  }
}
