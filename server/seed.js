import { getDb } from './db.js'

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

const DEFAULT_SYNC_SOURCES = [
  { platform: 'credly', profile_url: '' },
  { platform: 'gcp', profile_url: '' },
  { platform: 'gdev', profile_url: '' },
  { platform: 'linkedin', profile_url: '' },
]

export function seedDatabase() {
  const db = getDb()
  const alreadySeeded = db
    .prepare('SELECT value FROM meta_kv WHERE key = ?')
    .get('seeded_fresh_v3_3')

  if (alreadySeeded) {
    return { seeded: false }
  }

  db.exec('BEGIN')
  try {
    // Ensure a blank profile row exists so PUT /api/admin/profile always works
    db.prepare(`
      INSERT OR IGNORE INTO profile (
        id, name, handle, brand, brand_prompt, legacy_handle, role, location,
        availability, tagline, summary, bio_json, email, github, website,
        avatar_url, resume_url, cta_primary_json, cta_secondary_json, seo_json
      ) VALUES (
        1, '', '', '', '', '', '', '', '', '', '', '[]', '', '', '', '', '', '{}', '{}', '{}'
      )
    `).run()

    const insertTheme = db.prepare(`
      INSERT OR IGNORE INTO theme_config (
        id, preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const id of ['draft', 'published']) {
      insertTheme.run(
        id,
        DEFAULT_THEME_CONFIG.preset_name,
        DEFAULT_THEME_CONFIG.mode,
        JSON.stringify(DEFAULT_THEME_CONFIG.tokens),
        JSON.stringify(DEFAULT_THEME_CONFIG.typography),
        JSON.stringify(DEFAULT_THEME_CONFIG.ui),
        DEFAULT_THEME_CONFIG.layout_variant,
        JSON.stringify(DEFAULT_THEME_CONFIG.sections)
      )
    }

    const insertSource = db.prepare(`
      INSERT OR IGNORE INTO sync_sources (platform, profile_url, enabled)
      VALUES (?, ?, 1)
    `)
    DEFAULT_SYNC_SOURCES.forEach((s) => insertSource.run(s.platform, s.profile_url))

    db.prepare('INSERT OR REPLACE INTO meta_kv (key, value) VALUES (?, ?)').run(
      'seeded_fresh_v3_3',
      new Date().toISOString()
    )
    db.exec('COMMIT')
    return { seeded: true }
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

// Allow running directly: node server/seed.js
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const result = seedDatabase()
  console.log(
    result.seeded
      ? 'Initialized fresh empty SQLite schema successfully.'
      : 'Database already initialized (fresh v3.3).'
  )
}
