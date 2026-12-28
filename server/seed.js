import { getDb } from './db.js'
import {
  certificates,
  experience,
  languages,
  notes,
  profile,
  projects,
  skillCategories,
  socialLinks,
  stats,
} from '../src/data/portfolioData.js'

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

function seedLanguagesAndStatsIfEmpty(db) {
  let seededExtras = false

  const langCount = db.prepare('SELECT COUNT(*) AS c FROM languages').get().c
  if (langCount === 0 && Array.isArray(languages) && languages.length > 0) {
    const insertLang = db.prepare(`
      INSERT OR REPLACE INTO languages (id, name, level, is_visible, sort_order)
      VALUES (?, ?, ?, 1, ?)
    `)
    languages.forEach((l, idx) => {
      const id =
        l.id ||
        String(l.name || `lang-${idx}`)
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
      insertLang.run(id, l.name, l.level || 'Fluent', idx)
    })
    seededExtras = true
  }

  const statCount = db.prepare('SELECT COUNT(*) AS c FROM stats').get().c
  if (statCount === 0 && Array.isArray(stats) && stats.length > 0) {
    const insertStat = db.prepare(`
      INSERT OR REPLACE INTO stats (id, value, label, detail, is_visible, sort_order)
      VALUES (?, ?, ?, ?, 1, ?)
    `)
    stats.forEach((s, idx) => {
      const id =
        s.id ||
        String(s.label || `stat-${idx}`)
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
      insertStat.run(id, s.value, s.label, s.detail || '', idx)
    })
    seededExtras = true
  }

  return seededExtras
}

export function seedDatabase() {
  const db = getDb()
  const alreadySeeded = db
    .prepare('SELECT value FROM meta_kv WHERE key = ?')
    .get('seeded_v1')

  if (alreadySeeded) {
    const seededExtras = seedLanguagesAndStatsIfEmpty(db)
    return { seeded: false, seededExtras }
  }

  db.exec('BEGIN')
  try {
    db.prepare(`
      INSERT OR REPLACE INTO profile (
        id, name, handle, brand, brand_prompt, legacy_handle, role, location,
        availability, tagline, summary, bio_json, email, github, website,
        avatar_url, resume_url, cta_primary_json, cta_secondary_json, seo_json
      ) VALUES (
        1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `).run(
      profile.name,
      profile.handle,
      profile.brand,
      profile.brandPrompt || `~/${profile.handle}`,
      profile.legacyHandle || '',
      profile.role,
      profile.location,
      profile.availability,
      profile.tagline,
      profile.summary,
      JSON.stringify(profile.bio || []),
      profile.email,
      profile.github,
      profile.website || '#summary',
      '/assets/hero-avatar.webp',
      '',
      JSON.stringify({ label: 'View Projects', href: '#projects' }),
      JSON.stringify({ label: 'Contact Me', href: '#contact' }),
      JSON.stringify({
        title: `${profile.brand} — ${profile.name} | Terminal Portfolio & CV`,
        description: profile.summary,
        ogImage: '',
      })
    )

    const insertSocial = db.prepare(`
      INSERT OR REPLACE INTO social_links (id, label, handle, url, icon_key, is_visible, sort_order)
      VALUES (?, ?, ?, ?, ?, 1, ?)
    `)
    socialLinks.forEach((s, idx) => {
      insertSocial.run(s.id, s.label, s.handle || '', s.url, s.iconKey || 'github', idx)
    })

    const insertCat = db.prepare(`
      INSERT OR REPLACE INTO skill_categories (id, title, description, accent_gradient, icon_key, is_visible, sort_order)
      VALUES (?, ?, ?, ?, ?, 1, ?)
    `)
    const insertSkill = db.prepare(`
      INSERT INTO skills (category_id, name, level, score, icon_key, is_visible, sort_order)
      VALUES (?, ?, ?, ?, ?, 1, ?)
    `)
    const levelToScore = { Advanced: 90, Proficient: 75, Working: 60 }

    skillCategories.forEach((cat, cIdx) => {
      insertCat.run(
        cat.id,
        cat.title,
        cat.description || '',
        cat.accentGradient || '',
        cat.id,
        cIdx
      )
      cat.skills.forEach((skill, sIdx) => {
        insertSkill.run(
          cat.id,
          skill.name,
          skill.level || 'Proficient',
          levelToScore[skill.level] || 75,
          skill.iconKey || 'code',
          sIdx
        )
      })
    })

    const insertTimeline = db.prepare(`
      INSERT OR REPLACE INTO timeline_items (
        id, kind, role, organization, period, location, type, summary,
        highlights_json, stack_json, is_visible, sort_order
      ) VALUES (?, 'experience', ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `)
    experience.forEach((item, idx) => {
      insertTimeline.run(
        item.id,
        item.role,
        item.organization,
        item.period || '',
        item.location || '',
        item.type || '',
        item.summary || '',
        JSON.stringify(item.highlights || []),
        JSON.stringify(item.stack || []),
        idx
      )
    })

    const insertProject = db.prepare(`
      INSERT OR REPLACE INTO projects (
        id, slug, title, category, short_description, description,
        highlights_json, tech_stack_json, live_url, repo_url,
        screenshots_json, thumbnail_preset_json, featured, is_visible, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `)
    projects.forEach((p, idx) => {
      insertProject.run(
        p.id,
        p.id,
        p.title,
        p.category,
        p.shortDescription || '',
        p.description || '',
        JSON.stringify(p.highlights || []),
        JSON.stringify(p.techStack || []),
        p.liveUrl || '',
        p.repoUrl || '',
        JSON.stringify(p.screenshots || []),
        JSON.stringify(p.thumbnailPreset || {}),
        p.featured ? 1 : 0,
        idx
      )
    })

    const insertCert = db.prepare(`
      INSERT OR REPLACE INTO certificates (
        id, title, issuer, category, badge_text, issue_date, credential_id,
        verify_url, image_url, source_platform, external_id, summary,
        highlights_json, visual_preset_json, is_visible, sort_order
      ) VALUES (?, ?, ?, ?, ?, '', '', ?, '', 'manual', ?, ?, ?, ?, 1, ?)
    `)
    certificates.forEach((c, idx) => {
      insertCert.run(
        c.id,
        c.title,
        c.issuer,
        c.category || '',
        c.badgeText || '',
        c.verifyUrl || '',
        c.id,
        c.summary || '',
        JSON.stringify(c.highlights || []),
        JSON.stringify(c.visualPreset || {}),
        idx
      )
    })

    const insertNote = db.prepare(`
      INSERT OR REPLACE INTO notes (
        id, slug, title, date, read_time, tags_json, summary, content_json, is_visible, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `)
    notes.forEach((n, idx) => {
      insertNote.run(
        n.slug,
        n.slug,
        n.title,
        n.date || '',
        n.readTime || '3 min read',
        JSON.stringify(n.tags || []),
        n.summary || '',
        JSON.stringify(n.content || []),
        idx
      )
    })

    const insertTheme = db.prepare(`
      INSERT OR REPLACE INTO theme_config (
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
      'seeded_v1',
      new Date().toISOString()
    )
    seedLanguagesAndStatsIfEmpty(db)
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
  console.log(result.seeded ? 'Seeded SQLite database successfully.' : 'Database already seeded.')
}
