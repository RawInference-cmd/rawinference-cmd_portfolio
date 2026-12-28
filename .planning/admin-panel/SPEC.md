# Admin Panel & Auto-Sync Hub — GSD Specification

**Branch:** `feat/admin-panel-auto-sync` (branched cleanly from `main` at `e41af90` / `v2.3-clean-onboard`)
**Status:** Phase 0 — Awaiting User Approval before executing Phase 1
**Remote Policy:** Local-only Git (NEVER commit directly to `main`, NEVER push without confirmation)

---

## 1. Locked Architectural Decisions

| Area | Decision | Rationale |
|---|---|---|
| **Backend API** | Local Node/Express server (`server/`) + Vite dev proxy (`/api/*`) | Zero-cost, 100% local-only runnable, eliminates browser CORS blocks for profile fetching |
| **Database** | SQLite via Node built-in `node:sqlite` (`DatabaseSync`, Node `v26.14.0`) | Zero native C++ build tool failures on Windows; real SQL schema, transactions, single gitignored `server/data/portfolio.db` |
| **Seed Strategy** | Idempotent auto-seed from `src/data/portfolioData.js` on first boot | Zero existing content lost; public site keeps full offline fallback if API is offline |
| **Authentication** | Single-owner `.env` credentials (`ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` / `ADMIN_PASSWORD`, `SESSION_SECRET`) | `crypto.scrypt` password check + HMAC-SHA256 signed HTTP-only `SameSite=Lax` cookie session + login rate limit |
| **Routing** | `react-router-dom` (`/` public portfolio, `/admin` protected studio) | Clean SPA routing with zero bloat |

---

## 2. Core Feature Requirements

### A. Security & Admin Access (`AUTH-*`)
- `AUTH-01`: Protected `/admin` route; unauthenticated visitors see a clean Material Terminal Login view.
- `AUTH-02`: `POST /api/auth/login` verifies credentials with `crypto.scrypt` / `crypto.timingSafeEqual` and sets an HTTP-only `SameSite=Lax` signed session cookie (`admin_session`).
- `AUTH-03`: `POST /api/auth/logout` clears the cookie; `GET /api/auth/me` verifies active session.
- `AUTH-04`: Express auth middleware (`requireAuth`) protects ALL `/api/admin/*` mutation, draft, upload, and sync endpoints (`401 Unauthorized`).
- `AUTH-05`: In-memory login rate limiter (e.g., max 5 attempts / minute / IP → `429 Too Many Requests`).
- `AUTH-06`: No secrets hardcoded; `.env` and `server/data/*.db*` are strictly `.gitignore`d; `.env.example` documents every variable.

### B. A-to-Z Portfolio CMS (`CMS-*`)
Full CRUD, Visibility Toggle (`is_visible`), and Drag-and-Drop / Move Reordering (`sort_order`) for every visible section:
- `CMS-01`: **Hero & Personal Identity** — name, handle/brand, role headline, availability, bio/summary, avatar URL/upload, CTA buttons, resume link/upload.
- `CMS-02`: **Skills** — categories (`Frontend`, `Backend & DB`, `AI & Agents`, `Cloud & DevOps`, custom) + items with proficiency level (`0–100`), icon key, visibility, ordering.
- `CMS-03`: **Experience & Education** — role/degree, organization/school, period, location, type (`experience` | `education`), summary, highlights[], stack[].
- `CMS-04`: **Projects** — title, slug, category, short/full description, highlights[], techStack[], liveUrl, repoUrl, cover/screenshots[], featured toggle, visibility, ordering.
- `CMS-05`: **Certifications & Badges** — title, issuer, issue date, credential ID, verification URL, badge image, source platform tag (`manual` | `credly` | `gcp` | `gdev` | `linkedin`), visibility, ordering.
- `CMS-06`: **Notes / Blog** — slug, title, date, readTime, tags[], summary, content[], visibility.
- `CMS-07`: **Contact, Socials & SEO** — social links, contact info, dynamic `<title>`, meta description, OpenGraph image, analytics seam config.
- `CMS-08`: Public frontend (`/`) hydrates dynamically from `GET /api/portfolio` with graceful fallback to static `src/data/portfolioData.js` if backend isn't running.

### C. Theme, Style & Layout Combination Studio (`THEME-*`)
- `THEME-01`: Color palette editor (primary, secondary, accent, background, surface, text) + 5 built-in presets: **Material Lighter**, **Material Ocean Dark**, **Neon / Cyber**, **Minimal Monochrome**, **Custom**.
- `THEME-02`: Typography selector (Heading + Body font pairing + base font scaling).
- `THEME-03`: UI & Layout combinations — border radius (`sharp` | `rounded` | `pill`), card style (`bordered` | `glass` | `elevated`), layout variant (`terminal` | `bento` | `split`).
- `THEME-04`: **Section Order & Visibility Manager** — dynamically reorder and show/hide portfolio sections.
- `THEME-05`: **Live Preview + Safety** — real-time preview pane inside `/admin`, **Save Draft**, **Publish Changes**, and **Reset to Default**.
- `THEME-06`: Runtime CSS variable injection on public portfolio (`/`) — changes apply instantly with zero rebuild.

### D. Auto-Fetch & Smart Suggestion Hub (`SYNC-*`)
- `SYNC-01`: Source URL configuration for:
  1. **Credly** (public JSON badge feed)
  2. **Google Cloud Skills Boost** (public profile URL)
  3. **Google Developer Profile** (`g.dev/...` public profile URL)
  4. **LinkedIn** (profile URL check + resilient anti-bot fallback)
- `SYNC-02`: All fetching executes server-side (`server/sync/`) with timeout, user-agent, error handling, and per-platform rate-limit protection (no CORS errors).
- `SYNC-03`: **LinkedIn Hybrid PDF/JSON Importer** — upload exported LinkedIn PDF or JSON via `/admin` to extract Experience, Skills, and Certifications into the exact same Suggestion Queue.
- `SYNC-04`: **Deduplication Engine** — compares fetched items against existing DB records AND dismissed records using:
  1. Exact normalized `verify_url`
  2. Exact `external_id` / badge ID
  3. Normalized `title + issuer` fingerprint
- `SYNC-05`: **Smart Suggestion Queue (Staging UI)** — NEVER blindly overwrites live portfolio content:
  - Per-item actions: **Approve & Auto-Add**, **Edit before Adding**, **Dismiss / Ignore** (persisted in `dismissed_fingerprints` so ignored items never reappear).
  - Bulk actions: **Sync All Profiles Now**, **Approve All New Badges**.
  - Per-platform **Last Synced** timestamp & sync status log (`sync_logs`).
