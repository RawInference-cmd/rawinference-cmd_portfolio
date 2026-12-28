# Project State

## Project Reference

- **Project:** Rana Sen (`@rawinference-cmd`) Developer Portfolio, Executive CV & Admin Studio
- **Architecture:** React + Vite + Tailwind CSS v4.3 + Framer Motion single-page terminal portfolio backed by Express + SQLite CMS
- **Roadmap:** [ROADMAP.md](file:///c:/Users/vfxra/OneDrive/Desktop/Rana's%20Portfolio/.planning/ROADMAP.md)
- **Last Updated:** 2026-12-29

## Current Position

- **Current Branch:** `fix/v3.2-polish-and-print-cv` (10 atomic commits from `main` `8fa1be9` to `9110081`)
- **Status:** Production-ready pending final diff security/audit pass & user merge approval
- **Progress:** `v3.2` implementation complete (`100%`)

```
Progress: [██████████] 100% (v3.2 production hardening & audit-ready)
```

## Git / Branch / Tag Status

- **Repository State:** Local-only Git (no remotes, no `git push`)
- **Active Branch:** `fix/v3.2-polish-and-print-cv` (`10` atomic commits from `main` `8fa1be9` through `9110081`)
- **Previous Baseline Tag:** `v2.3-clean-onboard`
- **Target Release Tag:** `v3.2-production-ready` (after `--no-ff` merge to `main`)
- **Unstaged Note:** `server/seed.js` has an unstaged working-tree diff reverting `DEFAULT_THEME_CONFIG` to `Material Lighter` (flagged for user review before merge).

## Completed v3.2 Capabilities

- **2-Page Executive A4 Print CV:** Print-ready white A4 layout hydrated from live CMS data with empty sections cleanly omitted.
- **Drag-and-Drop Media & PDF Uploads:** Local upload API (`server/routes/upload.js`) with auth, `requireSameOrigin`, strict magic-byte validation, randomized UUID filenames in `server/uploads/` (gitignored), `X-Content-Type-Options: nosniff`, and Vite `/uploads` proxy.
- **Complete 14-Tab Admin CMS (`/admin`):** `Overview` (with Quick Action shortcut cards), `Profile & Hero`, `Stats & KPIs`, `Experience`, `Education`, `Skills`, `Skill Categories`, `Projects`, `Certs & Badges`, `Notes / Blog`, `Languages`, `Appearance Studio`, `Auto-Sync Hub`, and `Contact & SEO`.
- **Live Public / Print CV Hydration & Cross-Tab Sync:** `PortfolioContext` fetches `/api/portfolio` with `{ cache: 'no-store' }`, strictly trusts live arrays (including empty `[]`), and subscribes to `BroadcastChannel` + `localStorage` notifications via `src/lib/liveSync.js`.
- **Bulk Select & Atomic Bulk APIs:** Multi-select checkboxes, Select All, and Bulk Action Bars in both `ResourceEditor` (`Show`, `Hide`, `Delete`) and `SyncHub` (`Approve Selected`, `Dismiss Selected`), backed by atomic SQLite transactions (`POST /api/admin/bulk` and `POST /api/admin/suggestions/bulk`).
- **Auto-Sync Hub Upgrades:**
  - Timeouts raised to `35s` with retry backoff and parallel execution (`Promise.all`).
  - Smart Overwrite (`syncAction: 'overwrite'` updates existing certs without duplication), Deleted-Earlier auto re-import detection (`reimport_deleted`), Sync Mode selector (`skip` / `reimport_deleted` / `force_all`), per-platform Force Re-sync, and Clear Sync History (`POST /api/admin/sync/clear-history`).
  - **Credly JSON feed:** 30 verified badges synced cleanly.
  - **Google Cloud Skills Boost (`skills.google`):** Fixed single-quote HTML parser extracting 105 verified badges.
  - **Google Developer Profile (`g.dev`):** Safe local headless Chrome/Edge fallback (`execFile` array args, `validateSyncUrl` pre-check, bounded timeout/buffer, temp dir cleanup) with Angular `tile badge` parser (9 real badges verified on captured live DOM).
  - **LinkedIn Hybrid Importer:** File picker for `.json`, `.txt`, and readable `.pdf` text alongside paste fallback.
- **Visual Polish & Cursors:** Material Ocean Dark default theme with Material Lighter toggle and classic macOS CSS cursors.
- **Production Frontend & Hardening:**
  - Lazy-loaded `/admin` code splitting (`React.lazy` + `Suspense`).
  - `ErrorBoundary` and terminal-styled `NotFound` (404) route.
  - Dynamic OpenGraph & Twitter meta tags synced from `profile.seo`.
  - Live `theme.sections` visibility and ordering applied in `TerminalBlocks`.
  - `public/robots.txt` disallowing `/admin` and `/api/`.
  - `npm start` script, configurable `HOST` (default `127.0.0.1`), and graceful `SIGTERM`/`SIGINT` SQLite shutdown.
  - Updated `README.md` with full local dev, production start, verification, and security documentation.

## Key Architectural Decisions

| Area | Decision | Rationale |
|------|----------|-----------|
| Core Framework | React + Vite (JavaScript) | Fast dev/build pipeline with lazy `/admin` code splitting |
| Styling & Themes | Tailwind CSS v4.3 (`@custom-variant dark`) | Material Ocean Dark default with zero-FOUC Material Lighter toggle |
| CMS & Persistence | Express 5 + `node:sqlite` + local `server/uploads/` | Zero external DB/cloud deps, atomic transactions, strict magic-byte validation |
| Live Sync | `BroadcastChannel` + `localStorage` fallback | Instant cross-tab public portfolio & Print CV updates after `/admin` edits |
| Sync Security | `safeFetch()` + `validateSyncUrl()` + `sanitizeHttpUrl()` | HTTPS-only, host allowlists, DNS/private IP blocking, manual redirects, no shell interpolation |
| Version Control | Local-only Git, branch-per-phase, Conventional Commits | Clean auditable milestones without touching external remotes |

## Blockers / Risks

- Unstaged working-tree diff in `server/seed.js` reverting `DEFAULT_THEME_CONFIG` to `Material Lighter` — confirm whether to discard or keep before merging.
- No technical blockers; `npx oxlint src server` and `npm run build` pass cleanly.

## Next Action

**Next Action:** Review the final consolidated security + audit-fix report, resolve the unstaged `server/seed.js` diff, then merge `fix/v3.2-polish-and-print-cv` into `main` (`--no-ff`) and tag `v3.2-production-ready` when approved by the user.
