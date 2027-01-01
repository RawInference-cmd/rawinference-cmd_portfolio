import { rowToProfile, safeJsonParse } from '../db/client.js'
import { jsonResponse } from '../security.js'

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

export async function handlePublicRoutes(request, env) {
  const url = new URL(request.url)
  if (url.pathname !== '/api/portfolio' || request.method !== 'GET') return null
  return jsonResponse(await getPublicPortfolio(env.DB), 200, { 'Cache-Control': 'no-store' })
}
