# Admin Panel & Auto-Sync Hub — Architecture Blueprint

## 1. Directory Layout (Planned)

```text
server/
  index.js                 # Express app, middleware, /api/* routes, static dist serving
  db.js                    # node:sqlite DatabaseSync connection, schema DDL, helpers
  seed.js                  # Idempotent seed from src/data/portfolioData.js
  middleware/
    auth.js                # Signed HTTP-only cookie session + requireAuth + rateLimit
  routes/
    auth.js                # /api/auth/login, /logout, /me
    public.js              # /api/portfolio (published data + active theme + visible sections)
    admin.js               # /api/admin/* CRUD for all CMS sections + theme draft/publish/reset
    sync.js                # /api/admin/sync/* source config, run sync, LinkedIn upload, suggestions
  sync/
    dedupe.js              # Fingerprint normalization & duplicate detection against DB + dismissed
    adapters/
      credly.js            # Public Credly JSON badge feed parser
      cloudSkillsBoost.js  # Google Cloud Skills Boost public profile HTML/JSON extractor
      googleDevProfile.js  # g.dev public profile extractor
      linkedinImport.js    # Anti-bot safe URL probe + LinkedIn PDF/JSON parser
  data/
    portfolio.db           # Gitignored SQLite database file

src/
  main.jsx                 # BrowserRouter (/ -> PublicPortfolio, /admin -> AdminApp)
  lib/
    api.js                 # Typed fetch helper with credentials: 'include'
    themeRuntime.js        # Runtime CSS variable & layout preset injector
  admin/
    AdminApp.jsx           # Protected shell + sidebar nav + session gate
    LoginView.jsx          # Material Terminal admin login screen
    pages/
      DashboardHome.jsx    # Overview counts, sync status, quick publish
      ProfileEditor.jsx    # Hero & identity, avatar, CTAs, resume
      SkillsEditor.jsx     # Categories & skills CRUD + reorder
      TimelineEditor.jsx   # Experience & Education CRUD + reorder
      ProjectsEditor.jsx   # Projects CRUD, screenshots, featured toggle
      CertsEditor.jsx      # Certifications & Badges CRUD + source badges
      NotesEditor.jsx      # Engineering notes/blog CRUD
      SettingsEditor.jsx   # Contact, socials, SEO meta & analytics
      AppearanceStudio.jsx # Palette presets, custom tokens, fonts, layout, section order + live preview
      SyncHub.jsx          # Source URLs, Sync All, LinkedIn PDF/JSON import, Suggestion Review Queue
```

---

## 2. SQLite Schema (`node:sqlite`)

- `profile` (`id=1`, `name`, `handle`, `brand`, `role`, `location`, `availability`, `tagline`, `summary`, `bio_json`, `email`, `github`, `avatar_url`, `resume_url`, `cta_primary_json`, `cta_secondary_json`, `seo_json`, `updated_at`)
- `social_links` (`id`, `label`, `handle`, `url`, `icon_key`, `is_visible`, `sort_order`)
- `skill_categories` (`id`, `title`, `description`, `icon_key`, `is_visible`, `sort_order`)
- `skills` (`id`, `category_id`, `name`, `level`, `score`, `icon_key`, `is_visible`, `sort_order`)
- `timeline_items` (`id`, `kind` `'experience'|'education'`, `role`, `organization`, `period`, `location`, `type`, `summary`, `highlights_json`, `stack_json`, `is_visible`, `sort_order`)
- `projects` (`id`, `slug`, `title`, `category`, `short_description`, `description`, `highlights_json`, `tech_stack_json`, `live_url`, `repo_url`, `screenshots_json`, `thumbnail_preset_json`, `featured`, `is_visible`, `sort_order`)
- `certificates` (`id`, `title`, `issuer`, `category`, `badge_text`, `issue_date`, `credential_id`, `verify_url`, `image_url`, `source_platform`, `external_id`, `summary`, `highlights_json`, `visual_preset_json`, `is_visible`, `sort_order`)
- `notes` (`id`, `slug`, `title`, `date`, `read_time`, `tags_json`, `summary`, `content_json`, `is_visible`, `sort_order`)
- `theme_config` (`id` `'draft'|'published'`, `preset_name`, `mode`, `tokens_json`, `typography_json`, `ui_json`, `layout_variant`, `sections_json`, `updated_at`)
- `sync_sources` (`platform` PK, `profile_url`, `enabled`, `last_synced_at`, `last_status`, `last_message`)
- `suggestions` (`id`, `platform`, `item_type` `'certificate'|'experience'|'skill'`, `fingerprint` UNIQUE, `external_id`, `verify_url`, `payload_json`, `status` `'pending'|'approved'|'dismissed'`, `created_at`, `resolved_at`)
- `sync_logs` (`id`, `platform`, `status`, `fetched_count`, `new_count`, `duplicate_count`, `message`, `created_at`)

---

## 3. API Surface

### Public
- `GET /api/health` — server & DB check
- `GET /api/portfolio` — published portfolio content + active `published` theme config + visible ordered sections

### Auth
- `POST /api/auth/login` (rate-limited)
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Admin (Protected by `requireAuth`)
- `PUT /api/admin/profile`
- `GET|POST|PUT|DELETE /api/admin/skills`, `/skill-categories`, `/timeline`, `/projects`, `/certificates`, `/notes`, `/socials`
- `POST /api/admin/reorder` (`{ table, orderedIds[] }`)
- `GET|PUT /api/admin/theme/draft`
- `POST /api/admin/theme/publish`
- `POST /api/admin/theme/reset`
- `GET|PUT /api/admin/sync/sources`
- `POST /api/admin/sync/run` (`{ platform: 'all' | 'credly' | 'gcp' | 'gdev' | 'linkedin' }`)
- `POST /api/admin/sync/import/linkedin` (multipart PDF / JSON upload)
- `GET /api/admin/suggestions`
- `POST /api/admin/suggestions/:id/approve` (optional edited payload)
- `POST /api/admin/suggestions/:id/dismiss`
- `POST /api/admin/suggestions/approve-all`
- `GET /api/admin/sync/logs`

---

## 4. Environment Variables (`.env.example` additions in Phase 1)

```env
PORT=3001
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-me-locally
ADMIN_PASSWORD_HASH=
SESSION_SECRET=replace-with-long-random-hex-secret
```

## 5. Dev & Production Workflow
- Dev: `vite.config.js` proxies `/api/*` → `http://127.0.0.1:3001`; `npm run dev:all` starts both Vite and `node server/index.js` cleanly.
- Prod: `npm run build` outputs `dist/`, served cleanly by `node server/index.js` with SPA fallback for `/admin`.
