# `rawinference-cmd` — Terminal Portfolio & Executive A4 CV

[![v4.1.1](https://img.shields.io/badge/release-v4.1.1-009688)](https://github.com/RawInference-cmd/rawinference-cmd_portfolio/releases/tag/v4.1.1)
[![CI](https://github.com/RawInference-cmd/rawinference-cmd_portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/RawInference-cmd/rawinference-cmd_portfolio/actions/workflows/ci.yml)
[![CodeQL](https://github.com/RawInference-cmd/rawinference-cmd_portfolio/actions/workflows/codeql.yml/badge.svg)](https://github.com/RawInference-cmd/rawinference-cmd_portfolio/actions/workflows/codeql.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-009688.svg)](./LICENSE)

[Live portfolio](https://portfolio.rawinference-cmd.cv)

## Core Highlights (`v4.1.1`)

- **Cloudflare full stack:** Worker entrypoint, D1 database, and Vite-built SPA assets.
- **Terminal Portfolio:** Interactive CLI navigation, animated terminal motion, themes, and live CMS content.
- **Executive A4 Printable CV:** A two-page print layout fed by the live portfolio data.
- **Admin Studio:** Protected CMS and operations UI at [`/admin`](https://portfolio.rawinference-cmd.cv/admin).
- **Dynamic skill categories:** Categories can be managed independently; assigning an unknown category returns `400`, and deleting a category with assigned skills returns `409`.
- **CSP-safe icon registry:** `src/lib/skillIcons.jsx` provides 100% local SVG/Lucide skill and category icons with no CDN icon dependency.

## Architecture & Preview

| Portfolio | Admin Login | Mobile |
| :---: | :---: | :---: |
| ![Portfolio](docs/screenshots/portfolio-dark.png) | ![Admin Studio login](docs/screenshots/admin-login.png) | ![Mobile portfolio](docs/screenshots/mobile-dark.png) |

```text
Browser
  |  HTTP/HTTPS
  v
Cloudflare Worker
  |- Security headers / CSP
  |- API routes
  `- SPA assets
       |
       +--> D1 Database
       `--> Vite Frontend
```

The Worker runs before static assets, applies security headers to HTML, SPA, API, and upload responses, and routes API traffic to D1-backed resources.

## Project Evolution & Version History

| Milestone | Release | Verified change |
| :--- | :--- | :--- |
| Foundation | `v0.1-phase-1` | Git bootstrap, foundation, theme engine, and data layer |
| Portfolio UI | `v0.2` - `v0.4` | Navbar, hero, About/Skills, certificates, and project showcase |
| Terminal portfolio | `v1.0` - `v2.3` | Complete portfolio, terminal CLI/CV, notes, analytics, SEO, and polished onboarding |
| Admin & CMS | `v3.0` - `v3.3.1` | Full-stack Admin Studio, sync hub, security hardening, and live portfolio hydration |
| Worker-first release | `v4.0.0` | Worker-first modular architecture, D1, test pyramid, and DevSecOps CI/CD |
| SPA hardening | `v4.0.1` | Worker security headers applied to HTML/SPA routes and theme initialization externalized |
| Dynamic skills | `v4.1.0` | Dynamic skill-category sync, `409` non-empty delete guard, and unified CSP-safe SVG icon registry |
| Hygiene release | `v4.1.1` | Documentation sync, LF enforcement, Worker vendor chunk splitting, and release hygiene |

## Quick Start

Requirements:

- Node.js 22
- npm
- Cloudflare Wrangler

```bash
npm ci
cp .dev.vars.example .dev.vars
npm run cf:hash -- "replace-with-a-long-password"
npm run cf:dev
```

The `.dev.vars.example` defaults to localhost-only development authentication. Replace its password and session placeholders before starting the local Worker; production deployments must use `ADMIN_PASSWORD_HASH`. The repository also provides scripts to initialize and verify D1.

## D1 Setup & Verification

```bash
npm run cf:db:init:local
npm run cf:dev
npx wrangler d1 execute portfolio_rawinference-cmd --remote --file=worker/db/schema.sql
curl http://127.0.0.1:8787/api/health
```

The Worker creates missing schema objects and seeds baseline skill categories and configuration when it first processes a request. Run the remote schema command before deploying schema changes to an existing remote database.

## Verification Commands

```bash
npm run lint
npm run test:unit
npm run test:security
npm run test:e2e
npm run build
npx wrangler deploy --dry-run
```

CI uses Node.js 22 for lint, build, unit and Worker security tests, E2E, dependency audit, Gitleaks secret scanning, and Semgrep SAST. CodeQL runs separately on pushes, pull requests, and its weekly schedule.

## Environment Variables & Bindings

| Name | Type | Required | Purpose |
| :--- | :--- | :---: | :--- |
| `DB` | D1 binding | Yes | Portfolio and Admin data access |
| `ASSETS` | Workers Assets binding | Yes | Vite SPA/static asset delivery |
| `VERSION` | Wrangler var | No | Health/version reporting; configured as `4.1.1` in `wrangler.jsonc` |
| `ADMIN_USERNAME` | Worker secret | Production yes | Admin login username |
| `ADMIN_PASSWORD_HASH` | Worker secret | Production yes | PBKDF2/scrypt-compatible password hash used by the Worker |
| `SESSION_SECRET` | Worker secret | Production yes | Signed, HTTP-only session/token secret of at least 32 characters |
| `TURNSTILE_SECRET_KEY` | Worker secret | If enabled | Cloudflare Turnstile server verification secret |
| `LOCAL_DEV` | Worker var | No | Enables local-only development authentication behavior |
| `ADMIN_PASSWORD` | Worker secret | Local fallback only | Plain local fallback when `LOCAL_DEV=true`; never use in production |
| `TURNSTILE_DEV_TEST_KEY` | Worker var | Local only | Enables the local Turnstile test key flow |
| `VITE_TURNSTILE_SITE_KEY` | Build variable | If enabled | Public Turnstile widget site key |
| `VITE_CONTACT_ENDPOINT` | Build variable | No | Optional contact form endpoint |
| `VITE_ANALYTICS_PROVIDER` | Build variable | No | Optional analytics provider seam |
| `VITE_ANALYTICS_ID` | Build variable | No | Optional analytics measurement ID |

The D1 binding is named `portfolio_rawinference-cmd` with binding `DB`. No secrets are stored in `wrangler.jsonc` or committed to Git.

## Admin Studio

Open `/admin` and authenticate with the configured Admin credentials. The CMS provides profile, skills, skill categories, projects, certificates, notes, appearance, sync, audit-log, and media operations.

## Security

- Worker CSP and security headers cover HTML, SPA, API, and upload responses.
- Mutating API routes enforce same-origin CSRF checks and authenticated sessions.
- Skill updates require an existing category (`400`); category deletion with assigned skills is rejected (`409`).
- The icon system uses local SVG/Lucide components and is not backed by a CDN.
- Local Git hooks include a staged-change/lint guard and a commit-message check that removes matching attribution trailers.
- CI runs lint/build, unit and Worker security tests, Playwright Chromium tests, Gitleaks, Semgrep, and `npm audit`; CodeQL is a separate workflow.

See [SECURITY.md](./SECURITY.md) for the security policy and reporting process.
See the [deployment guide](./docs/LIVE_DEPLOYMENT.md) and [security audit notes](./docs/SECURITY-AUDIT.md) for operational details.

## License

[MIT License](./LICENSE). Copyright `2026-2027` Rana Sen (`RawInference-cmd`).
