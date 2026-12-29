import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDb, safeJsonParse } from './db.js'
import { UPLOADS_DIR } from './routes/upload.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.join(__dirname, '..')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const PUBLIC_MEDIA_DIR = path.join(PUBLIC_DIR, 'media')
const SNAPSHOT_FILE = path.join(PUBLIC_DIR, 'portfolio-live.json')

const UPLOAD_REF_REGEX = /\/uploads\/([a-f0-9-]+\.(png|jpg|jpeg|webp|gif|pdf))/gi

function readPublishedPortfolio(db) {
  const profileRow = db.prepare('SELECT * FROM profile WHERE id = 1').get()
  const profile = profileRow
    ? {
        name: profileRow.name,
        handle: profileRow.handle,
        brand: profileRow.brand,
        brandPrompt: profileRow.brand_prompt,
        legacyHandle: profileRow.legacy_handle,
        role: profileRow.role,
        location: profileRow.location,
        availability: profileRow.availability,
        tagline: profileRow.tagline,
        summary: profileRow.summary,
        bio: safeJsonParse(profileRow.bio_json, []),
        email: profileRow.email,
        github: profileRow.github,
        website: profileRow.website,
        avatarUrl: profileRow.avatar_url,
        resumeUrl: profileRow.resume_url,
        ctaPrimary: safeJsonParse(profileRow.cta_primary_json, {}),
        ctaSecondary: safeJsonParse(profileRow.cta_secondary_json, {}),
        seo: safeJsonParse(profileRow.seo_json, {}),
      }
    : null

  const socialLinks = db
    .prepare('SELECT * FROM social_links WHERE is_visible = 1 ORDER BY sort_order ASC')
    .all()
    .map((s) => ({
      id: s.id,
      label: s.label,
      handle: s.handle,
      url: s.url,
      iconKey: s.icon_key,
    }))

  const catRows = db
    .prepare('SELECT * FROM skill_categories WHERE is_visible = 1 ORDER BY sort_order ASC')
    .all()
  const skillRows = db
    .prepare('SELECT * FROM skills WHERE is_visible = 1 ORDER BY sort_order ASC')
    .all()
  const skillCategories = catRows.map((c) => ({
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

  const experience = db
    .prepare(
      "SELECT * FROM timeline_items WHERE kind = 'experience' AND is_visible = 1 ORDER BY sort_order ASC"
    )
    .all()
    .map((t) => ({
      id: t.id,
      role: t.role,
      organization: t.organization,
      period: t.period,
      location: t.location,
      type: t.type,
      summary: t.summary,
      highlights: safeJsonParse(t.highlights_json, []),
      stack: safeJsonParse(t.stack_json, []),
    }))

  const education = db
    .prepare(
      "SELECT * FROM timeline_items WHERE kind = 'education' AND is_visible = 1 ORDER BY sort_order ASC"
    )
    .all()
    .map((t) => ({
      id: t.id,
      role: t.role,
      organization: t.organization,
      period: t.period,
      location: t.location,
      type: t.type,
      summary: t.summary,
      highlights: safeJsonParse(t.highlights_json, []),
      stack: safeJsonParse(t.stack_json, []),
    }))

  const projects = db
    .prepare('SELECT * FROM projects WHERE is_visible = 1 ORDER BY sort_order ASC')
    .all()
    .map((p) => ({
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

  const certificates = db
    .prepare('SELECT * FROM certificates WHERE is_visible = 1 ORDER BY sort_order ASC')
    .all()
    .map((c) => ({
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

  const notes = db
    .prepare('SELECT * FROM notes WHERE is_visible = 1 ORDER BY sort_order ASC')
    .all()
    .map((n) => ({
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

  const languages = db
    .prepare('SELECT * FROM languages WHERE is_visible = 1 ORDER BY sort_order ASC')
    .all()
    .map((l) => ({
      id: l.id,
      name: l.name,
      level: l.level,
    }))

  const stats = db
    .prepare('SELECT * FROM stats WHERE is_visible = 1 ORDER BY sort_order ASC')
    .all()
    .map((s) => ({
      id: s.id,
      value: s.value,
      label: s.label,
      detail: s.detail || '',
    }))

  const themeRow = db
    .prepare("SELECT * FROM theme_config WHERE id = 'published'")
    .get()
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

export function exportLiveSnapshot() {
  const db = getDb()
  const payload = readPublishedPortfolio(db)
  let serialized = JSON.stringify(payload, null, 2)

  const referenced = new Set()
  for (const match of serialized.matchAll(UPLOAD_REF_REGEX)) {
    if (match[1]) referenced.add(match[1])
  }

  let mediaCount = 0
  if (referenced.size > 0) {
    fs.mkdirSync(PUBLIC_MEDIA_DIR, { recursive: true })
    const resolvedUploadsDir = path.resolve(UPLOADS_DIR)
    const resolvedMediaDir = path.resolve(PUBLIC_MEDIA_DIR)

    for (const filename of referenced) {
      const srcPath = path.resolve(UPLOADS_DIR, filename)
      const destPath = path.resolve(PUBLIC_MEDIA_DIR, filename)
      if (
        !srcPath.startsWith(resolvedUploadsDir + path.sep) ||
        !destPath.startsWith(resolvedMediaDir + path.sep)
      ) {
        continue
      }
      if (!fs.existsSync(srcPath)) continue
      const srcStat = fs.lstatSync(srcPath)
      if (!srcStat.isFile() || srcStat.isSymbolicLink()) continue

      fs.copyFileSync(srcPath, destPath)
      mediaCount += 1
      serialized = serialized.replaceAll(`/uploads/${filename}`, `/media/${filename}`)
    }
  }

  fs.mkdirSync(PUBLIC_DIR, { recursive: true })
  fs.writeFileSync(SNAPSHOT_FILE, `${serialized}\n`, 'utf8')

  const counts = {
    socialLinks: payload.socialLinks.length,
    skillCategories: payload.skillCategories.length,
    skills: payload.skillCategories.reduce((sum, c) => sum + c.skills.length, 0),
    experience: payload.experience.length,
    education: payload.education.length,
    projects: payload.projects.length,
    certificates: payload.certificates.length,
    notes: payload.notes.length,
    languages: payload.languages.length,
    stats: payload.stats.length,
  }

  return {
    ok: true,
    outputPath: 'public/portfolio-live.json',
    mediaCount,
    counts,
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = exportLiveSnapshot()
  console.log(
    `[export-snapshot] Wrote ${result.outputPath} (${result.mediaCount} media file(s) copied).`
  )
}
