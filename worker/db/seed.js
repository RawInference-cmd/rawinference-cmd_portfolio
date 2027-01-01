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

export async function seedDatabase(db) {
  const theme = DEFAULT_THEME_CONFIG
  const batch = [
    db.prepare(
      `INSERT OR IGNORE INTO profile (
        id, name, handle, brand, brand_prompt, legacy_handle, role, location,
        availability, tagline, summary, bio_json, email, github, website,
        avatar_url, resume_url, cta_primary_json, cta_secondary_json, seo_json
      ) VALUES (1, '', '', '', '', '', '', '', '', '', '', '[]', '', '', '', '', '', '{}', '{}', '{}')`
    ),
  ]

  for (const id of ['draft', 'published']) {
    batch.push(
      db.prepare(
        `INSERT OR IGNORE INTO theme_config (
          id, preset_name, mode, tokens_json, typography_json, ui_json, layout_variant, sections_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id,
        theme.preset_name,
        theme.mode,
        JSON.stringify(theme.tokens),
        JSON.stringify(theme.typography),
        JSON.stringify(theme.ui),
        theme.layout_variant,
        JSON.stringify(theme.sections)
      )
    )
  }
  for (const platform of ['credly', 'gcp', 'gdev', 'linkedin']) {
    batch.push(
      db.prepare(
        'INSERT OR IGNORE INTO sync_sources (platform, profile_url, enabled) VALUES (?, \'\', 1)'
      ).bind(platform)
    )
  }
  const categories = [
    ['frontend', 'Frontend & UI', 'Web user interfaces and frontend engineering', 'linear-gradient(135deg, #3B82F6 0%, #10B981 100%)', 'layout'],
    ['backend-db', 'Backend & Databases', 'Server APIs, distributed systems, and databases', 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)', 'database'],
    ['ai-agents', 'AI & Agentic Workflows', 'LLM integrations, agentic workflows, and AI tooling', 'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)', 'cpu'],
    ['cloud-devops', 'Cloud & DevOps', 'Cloud infrastructure, CI/CD pipelines, and containerization', 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)', 'cloud'],
  ]
  for (const [id, title, description, gradient, icon] of categories) {
    batch.push(
      db.prepare(
        `INSERT OR IGNORE INTO skill_categories
         (id, title, description, accent_gradient, icon_key, is_visible, sort_order)
         VALUES (?, ?, ?, ?, ?, 1, 0)`
      ).bind(id, title, description, gradient, icon)
    )
  }
  batch.push(
    db.prepare("INSERT OR IGNORE INTO meta_kv (key, value) VALUES ('seeded_fresh_v3_3', 'worker-init')")
  )
  await db.batch(batch)
}
