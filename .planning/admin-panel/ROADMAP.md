# Admin Panel & Auto-Sync Hub — Phased Roadmap

**Branch:** `feat/admin-panel-auto-sync`
**Rule:** Stop after Phase 0 for approval. After each subsequent phase: verify locally (`oxlint`, `npm run build`, runtime check), make an atomic Conventional Commit, report results, and ask before advancing.

- [x] **Phase 0 — Codebase Audit, Git Branch Setup & GSD Planning** *(STOPPING FOR APPROVAL)*
  - Audited React 19 + Vite 8 + Tailwind v4.3 SPA stack (`v2.3-clean-onboard`)
  - Created & checked out `feat/admin-panel-auto-sync` from `main`
  - Generated `.planning/admin-panel/SPEC.md`, `ARCHITECTURE.md`, and `ROADMAP.md`
  - **Gate:** Waiting for user approval before executing Phase 1

- [x] **Phase 1 — Data Layer, Migration & Admin Authentication**
  - Add `.gitignore` entry for `server/data/*.db*`, update `.env.example`
  - Install `express`, `cookie-parser`, `dotenv`, `react-router-dom`, `multer` (minimal deps only)
  - Build `server/db.js` (`node:sqlite`), `server/seed.js` (idempotent seed from `portfolioData.js`), `server/middleware/auth.js` (`scrypt`, HMAC HTTP-only cookie, rate limit)
  - Build `server/routes/auth.js`, `server/routes/public.js`, `server/index.js`, Vite `/api` proxy
  - Build `/admin` Login UI + protected shell via `react-router-dom`
  - Verify login, session persistence, logout, `401` on unauthenticated mutations, `npm run build`, atomic commit

- [x] **Phase 2 — Dynamic Theme, Style & Layout Combination Engine**
  - Implement runtime CSS variable injector (`src/lib/themeRuntime.js`) supporting presets (`Material Lighter`, `Material Ocean Dark`, `Neon/Cyber`, `Minimal Monochrome`, `Custom`), typography pairings, border radius, card style, layout variants (`terminal`, `bento`, `split`), and section order/visibility
  - Build `AppearanceStudio.jsx` with real-time live preview + **Save Draft**, **Publish Changes**, and **Reset to Default**
  - Verify locally & atomic commit

- [x] **Phase 3 — A-to-Z Content Management (CMS)**
  - Implement `/api/admin/*` CRUD + visibility + reorder routes
  - Build Admin editors for Profile/Hero, Skills, Experience/Education, Projects, Certs/Badges, Notes, Contact/Socials/SEO
  - Bind public portfolio (`/`) dynamically to `GET /api/portfolio` with graceful offline fallback
  - Verify full CRUD round-trip, `npm run build`, atomic commit

- [x] **Phase 4 — Auto-Fetch Engine & Smart Suggestion Hub**
  - Implement `server/sync/dedupe.js` and modular adapters: `credly.js`, `cloudSkillsBoost.js`, `googleDevProfile.js`, `linkedinImport.js` (URL probe + PDF/JSON importer)
  - Build `SyncHub.jsx` UI with source URL config, **Sync All Profiles Now**, **Approve / Edit / Dismiss**, **Approve All New Badges**, timestamps & sync logs
  - Verify locally with mock + real test cases & atomic commit

- [x] **Phase 5 — End-to-End Local QA & Merge Readiness**
  - Run `npx oxlint src server`, `npm run build`, auth security audit, responsive checks, and secret-free `git status` check
  - Provide complete local test guide + exact `git merge --no-ff feat/admin-panel-auto-sync` command
