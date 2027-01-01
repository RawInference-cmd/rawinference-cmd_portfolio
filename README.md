# `rawinference-cmd` — Terminal Portfolio, Executive A4 CV & Admin Studio

Interactive **Material Ocean Dark / Material Lighter** Terminal Portfolio, 2-Page Executive A4 Print CV, and Full-Stack CMS Admin Studio for **Rana Sen** (`@rawinference-cmd`) — Full-Stack & AI Agentic Developer from West Bengal, India.

[![Live Site](https://img.shields.io/badge/Live-portfolio.rawinference--cmd.cv-009688?logo=cloudflare&logoColor=white)](https://portfolio.rawinference-cmd.cv)
[![CI](https://github.com/RawInference-cmd/rawinference-cmd_portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/RawInference-cmd/rawinference-cmd_portfolio/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=0F111A)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS v4.3](https://img.shields.io/badge/Tailwind_CSS-v4.3-06B6D4?logo=tailwindcss&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-部署-F38020?logo=cloudflare&logoColor=white)
![Cloudflare D1](https://img.shields.io/badge/Cloudflare-D1-F38020?logo=cloudflare&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-009688.svg)](./LICENSE)

---

## Screenshots Gallery

| Material Ocean Dark (Default) | Protected Admin Studio Login | Responsive Mobile (390px) |
| :---: | :---: | :---: |
| ![Material Ocean Dark Portfolio](docs/screenshots/portfolio-dark.png) | ![Admin Studio Login](docs/screenshots/admin-login.png) | ![Responsive Mobile Portfolio](docs/screenshots/mobile-dark.png) |

---

## Key Features

### Public Portfolio & Terminal Experience
- **Material Ocean Dark (Default) & Material Lighter Toggle** — zero-FOUC theme bootstrap persisted in `localStorage` (`portfolio-material-theme`).
- **Classic macOS CSS Cursors** — refined pointer/interaction polish across both themes.
- **Interactive Shell Prompt Bar & CLI Motion Suite** — boot sequence, looping `rawinference-cmd` typewriter, scroll-triggered command headers, Braille spinners, animated ASCII skill bars, scramble decode FX, and 60fps `HeroPulseCanvas`.
- **2-Page Executive A4 Print CV** — crisp white print layout accessible from the header print button or the `print` CLI command; automatically hydrated from live CMS data and omits empty sections.
- **Project Screenshot Gallery & Engineering Notes** — interactive project inspector modal with multi-image `screenshots[]` gallery (`←`/`→` keyboard navigation + cover image fallback) and engineering notes reader modal.
- **Production Frontend Polish** — lazy-loaded `/admin` code splitting (`React.lazy` + `Suspense`), React `ErrorBoundary`, terminal-styled `404 Not Found` view, dynamic OpenGraph/Twitter meta tags, and live section ordering/visibility driven by `theme.sections`.

### Admin Studio (`/admin`) — v4.0.0
- **14 Complete CMS Tabs** — `Overview` (clickable stat cards + Quick Action shortcuts), `Profile & Hero`, `Stats & KPIs`, `Experience`, `Education`, `Skills`, `Skill Categories`, `Projects`, `Certs & Badges`, `Notes / Blog`, `Languages`, `Appearance Studio`, `Auto-Sync Hub`, and `Contact & SEO`.
- **Drag-and-Drop Media & PDF Uploads** — admin media upload support backed by the Worker and Cloudflare storage.
- **Bulk Select & Atomic SQLite Transactions** — multi-select checkboxes, Select All, and Bulk Action Bars across both `ResourceEditor` (`Show` / `Hide` / `Delete`) and `SyncHub` (`Approve Selected` / `Dismiss Selected`) backed by `BEGIN`/`COMMIT`/`ROLLBACK` transactions.
- **Live Cross-Tab Sync** — saves, deletions, publishes, and bulk actions broadcast via `BroadcastChannel` (with `localStorage` fallback) so open public portfolio tabs refresh instantly without reloading.
- **Appearance Studio** — Dark/Light theme presets, custom color tokens, heading/body fonts, border radius, card styles, layout variants (`terminal`, `bento`, `split`), live preview pane, and section order/visibility controls.

### Auto-Sync Hub
- **Credly Public JSON Feed** — fetches and normalizes verified badges cleanly.
- **Google Cloud Skills Boost (`skills.google` / `cloudskillsboost.google`)** — robust single/double-quote HTML badge parser with parallel sync execution and retries.
- **Google Developer Profile (`g.dev`)** — safe local headless Chrome/Edge fallback (`spawn` array args to bounded temp file, strict pre-check via `validateSyncUrl`, bounded timeout & 2MB read cap) with Angular `tile badge` parsing.
- **LinkedIn Hybrid Importer** — upload `.json`, `.txt`, or readable `.pdf` files directly (or paste text) to stage credentials safely.
- **Smart Overwrite & History Controls** — `skip`, `reimport_deleted`, and `force_all` sync modes, `Deleted earlier` auto re-import detection, `Update / Overwrite` staging for live certificates, per-platform `Force Re-sync`, and `Clear Sync History`.

---

## Architecture

```mermaid
flowchart LR
    Visitor["Public Portfolio SPA (React 19 + Vite)"] -->|GET /api/portfolio| Worker["Cloudflare Worker API"]
    Admin["Admin Studio /admin (Lazy Chunk)"] -->|Auth + CRUD + Bulk + Uploads| Worker
    Admin -.->|BroadcastChannel / storage event| Visitor
    Worker --> DB["Cloudflare D1"]
    Worker -->|safeFetch + SSRF/DNS Guard| Sync["External Sync Adapters"]
    Sync --> Credly["Credly JSON Feed"]
    Sync --> GCP["Google Cloud Skills Boost"]
    Sync --> GDev["Google Dev Profile (Headless Chrome)"]
    Sync --> LinkedIn["LinkedIn Hybrid Importer"]
```

---

## Interactive CLI Commands

| Command | Description |
| :--- | :--- |
| `help` | List all available commands and shortcuts |
| `whoami` | Jump to profile summary & identity |
| `experience` | Jump to experience & education timeline |
| `skills` | Jump to categorized skills matrix |
| `projects` / `ls` | Jump to featured & all projects |
| `certs` | Jump to verified certificates & badges |
| `notes` | Jump to engineering notes / blog |
| `contact` | Jump to contact section |
| `social` | Display GitHub, LinkedIn, and social links |
| `email` | Print direct contact email |
| `date` | Print current local system date/time |
| `history` | Show commands run in the current session |
| `cat <file>` | Inspect virtual files (e.g., `profile.json`, `README.md`) |
| `theme` | Toggle Material Ocean Dark / Material Lighter |
| `fx` | Toggle visual motion / scramble FX |
| `print` | Open the 2-page Executive A4 Print CV |
| `clear` | Clear terminal output log |
| `sudo hire-me` | Run the recruiter quick-connect easter egg |

> Supports `Tab` autocomplete and `↑` / `↓` command history navigation.

---

## Quick Start (Local Development)

```bash
npm ci
cp .dev.vars.example .dev.vars
npx wrangler d1 execute portfolio_rawinference-cmd --local --file=worker/db/schema.sql
npm run cf:dev
```

- **Local Worker and portfolio:** Wrangler serves the Worker API and Workers Static Assets together.

---

## Auto-Deploy to Live Site (Cloudflare + GitHub)

Push a reviewed change to `main`; GitHub Actions runs lint/build, tests, Chromium smoke, dependency audit, secret scanning, and SAST before deploying the Worker, D1 schema, and static assets.

---

## Production Build & Deployment

```bash
npm run build
npx wrangler deploy
```

### Environment Variables

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `ADMIN_USERNAME` | Yes | — | Worker secret for Admin Studio |
| `ADMIN_PASSWORD_HASH` | Yes | — | Worker secret containing the configured password hash |
| `SESSION_SECRET` | Yes | — | Worker secret used to sign sessions |
| `TURNSTILE_SECRET_KEY` | If enabled | — | Private Worker secret for Cloudflare Turnstile |
| `VITE_TURNSTILE_SITE_KEY` | If enabled | — | Public site key supplied at build time |
| `VITE_CONTACT_ENDPOINT` | No | — | Optional contact form delivery endpoint |
| `VITE_ANALYTICS_PROVIDER` | No | — | Optional local analytics seam provider |
| `VITE_ANALYTICS_ID` | No | — | Optional analytics measurement/site ID |

---

## CI/CD & Security

- **CI Pipeline:** Pushes and pull requests to `main` run lint/build, unit and security tests, Playwright Chromium smoke, `npm audit`, Gitleaks, Semgrep, and CodeQL. A successful push to `main` deploys the Worker, D1 schema, and static assets.
- **Security Controls (`SECURITY.md`):**
  - Salted `scrypt` password hashing with timing-safe verification.
  - Signed HTTP-only cookies (`HttpOnly`, `SameSite=Lax`, `Secure` in production).
  - Same-origin CSRF validation (`requireSameOrigin`) on all mutating API routes.
  - SSRF/DNS-validated outbound fetcher (`safeFetch`) with HTTPS-only allowlists, private/loopback IP blocking, size caps, and manual redirect re-validation.
  - Strict magic-byte + MIME-type upload verification, randomized UUID filenames, path-traversal guards, and `X-Content-Type-Options: nosniff`.
  - Same-origin CSRF checks, Cloudflare Turnstile challenge, and D1-backed Worker API.

---

## Project Structure

```text
.
├── .github/workflows/ci.yml   # GitHub Actions CI pipeline
├── .github/workflows/         # CI, deployment, and CodeQL
├── docs/screenshots/          # README preview screenshots
├── public/robots.txt          # Crawler rules (/admin & /api/ disallowed)
├── worker/
│   ├── index.js               # Cloudflare Worker entrypoint
│   ├── db/                    # D1 client, schema, and seed
│   ├── routes/                # public, admin, auth, media, sync
│   └── security/              # Worker security controls
└── src/
    ├── admin/                 # Lazy-loaded Admin Studio (components & pages)
    ├── components/            # Hero, Blocks, Print CV, ErrorBoundary, 404
    ├── data/portfolioData.js  # Default static fallback data
    ├── hooks/                 # useTheme and interactive hooks
    ├── lib/                   # API client, PortfolioContext, liveSync, theme
    ├── App.jsx                # Root public portfolio layout
    └── main.jsx               # Router with lazy /admin & ErrorBoundary
```

---

## License & Author

- **Author:** Rana Sen (`@rawinference-cmd`) — Full-Stack & AI Agentic Developer
- **License:** [MIT](./LICENSE) — Copyright © 2026 Rana Sen
