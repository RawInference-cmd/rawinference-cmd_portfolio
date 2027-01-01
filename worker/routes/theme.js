import { safeJsonParse } from '../db/client.js'
import { DEFAULT_THEME_CONFIG } from '../db/seed.js'
import { clampString, jsonResponse, validateThemeColor } from '../security.js'
import { readJsonBody } from './resources/helpers.js'

function themeFromRow(row) {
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

async function readTheme(db, id) {
  const row = await db.prepare('SELECT * FROM theme_config WHERE id = ?').bind(id).first()
  return themeFromRow(row)
}

function sanitizeDraft(body) {
  const base = DEFAULT_THEME_CONFIG
  const tokens = { ...base.tokens }
  if (body.tokens && typeof body.tokens === 'object' && !Array.isArray(body.tokens)) {
    for (const key of Object.keys(tokens)) {
      const value = body.tokens[key]
      if (validateThemeColor(value)) {
        tokens[key] = value.trim()
      }
    }
  }
  const fonts = ['JetBrains Mono', 'Inter', 'Space Grotesk', 'Plus Jakarta Sans']
  const typography = {
    headingFont: fonts.includes(body.typography?.headingFont)
      ? body.typography.headingFont
      : base.typography.headingFont,
    bodyFont: fonts.includes(body.typography?.bodyFont)
      ? body.typography.bodyFont
      : base.typography.bodyFont,
    baseScale: Math.min(1.3, Math.max(0.8, Number(body.typography?.baseScale) || 1)),
  }
  const ui = {
    radius: ['sharp', 'rounded', 'pill'].includes(body.ui?.radius)
      ? body.ui.radius
      : base.ui.radius,
    cardStyle: ['bordered', 'glass', 'elevated'].includes(body.ui?.cardStyle)
      ? body.ui.cardStyle
      : base.ui.cardStyle,
  }
  const sections = Array.isArray(body.sections)
    ? body.sections.slice(0, 20).map((section, index) => ({
        id: clampString(section?.id || `section-${index}`, 40),
        label: clampString(section?.label || 'Section', 40),
        visible: section?.visible !== false,
        order: index,
      }))
    : base.sections
  return {
    presetName: clampString(body.presetName || base.preset_name, 60),
    mode: body.mode === 'light' ? 'light' : 'dark',
    tokens,
    typography,
    ui,
    layoutVariant: ['terminal', 'bento', 'split'].includes(body.layoutVariant)
      ? body.layoutVariant
      : 'terminal',
    sections,
  }
}

async function writeTheme(db, id, theme) {
  await db.prepare(
    `INSERT INTO theme_config (
      id, preset_name, mode, tokens_json, typography_json, ui_json,
      layout_variant, sections_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET
      preset_name = excluded.preset_name,
      mode = excluded.mode,
      tokens_json = excluded.tokens_json,
      typography_json = excluded.typography_json,
      ui_json = excluded.ui_json,
      layout_variant = excluded.layout_variant,
      sections_json = excluded.sections_json,
      updated_at = CURRENT_TIMESTAMP`
  ).bind(
    id,
    theme.presetName || theme.preset_name,
    theme.mode,
    JSON.stringify(theme.tokens),
    JSON.stringify(theme.typography),
    JSON.stringify(theme.ui),
    theme.layoutVariant || theme.layout_variant,
    JSON.stringify(theme.sections)
  ).run()
}

export async function handleThemeRoutes(request, env) {
  const url = new URL(request.url)
  const path = url.pathname
  const method = request.method.toUpperCase()
  const db = env.DB

  if (path === '/api/admin/theme/draft' && method === 'GET') {
    return jsonResponse({ draft: await readTheme(db, 'draft') })
  }
  if (path === '/api/admin/theme/draft' && method === 'PUT') {
    const body = await readJsonBody(request, 200 * 1024, [
      'presetName', 'mode', 'tokens', 'typography', 'ui', 'layoutVariant', 'sections',
    ])
    const draft = sanitizeDraft(body && typeof body === 'object' ? body : {})
    await writeTheme(db, 'draft', draft)
    return jsonResponse({ ok: true, draft })
  }
  if (path === '/api/admin/theme/publish' && method === 'POST') {
    const draft = await readTheme(db, 'draft')
    await writeTheme(db, 'published', draft)
    return jsonResponse({ ok: true, published: draft })
  }
  if (path === '/api/admin/theme/reset' && method === 'POST') {
    const base = {
      ...DEFAULT_THEME_CONFIG,
      presetName: DEFAULT_THEME_CONFIG.preset_name,
      layoutVariant: DEFAULT_THEME_CONFIG.layout_variant,
    }
    await Promise.all([
      writeTheme(db, 'draft', base),
      writeTheme(db, 'published', base),
    ])
    return jsonResponse({ ok: true, draft: base })
  }
  return null
}
