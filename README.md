# `rawinference-cmd` — Terminal Portfolio, Executive A4 CV & Admin Studio

Interactive **Material Ocean Dark / Material Lighter** Terminal Portfolio, 2-Page Executive A4 Print CV, and Full-Stack CMS Admin Studio for **Rana Sen** (`@rawinference-cmd`) — Full-Stack & AI Agentic Developer from West Bengal, India.

[![Live Site](https://img.shields.io/badge/Live-portfolio.rawinference--cmd.cv-009688?logo=cloudflare&logoColor=white)](https://portfolio.rawinference-cmd.cv)
[![CI](https://github.com/RawInference-cmd/rawinference-cmd_portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/RawInference-cmd/rawinference-cmd_portfolio/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=0F111A)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS v4.3](https://img.shields.io/badge/Tailwind_CSS-v4.3-06B6D4?logo=tailwindcss&logoColor=white)
![Express 5](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-node%3Asqlite-003B57?logo=sqlite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)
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

### Admin Studio (`/admin`) — v3.2
- **14 Complete CMS Tabs** — `Overview` (clickable stat cards + Quick Action shortcuts), `Profile & Hero`, `Stats & KPIs`, `Experience`, `Education`, `Skills`, `Skill Categories`, `Projects`, `Certs & Badges`, `Notes / Blog`, `Languages`, `Appearance Studio`, `Auto-Sync Hub`, and `Contact & SEO`.
- **Drag-and-Drop Media & PDF Uploads** — instant avatar, resume PDF, project cover/screenshot, certificate badge, note cover, and OpenGraph image uploads stored in `server/uploads/`.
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
    Visitor["Public Portfolio SPA (React 19 + Vite)"] -->|GET /api/portfolio| API["Express 5 API Server"]
    Admin["Admin Studio /admin (Lazy Chunk)"] -->|Auth + CRUD + Bulk + Uploads| API
    Admin -.->|BroadcastChannel / storage event| Visitor
    API --> DB["SQLite (node:sqlite WAL)"]
    API --> Uploads["Local Media Store (server/uploads/)"]
    API -->|safeFetch + SSRF/DNS Guard| Sync["External Sync Adapters"]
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
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env

# 3. Generate a hashed admin password and add it to ADMIN_PASSWORD_HASH in .env
node server/hash-password.js <your-password>

# 4. Start the Express + SQLite API server (port 3001)
npm run server

# 5. In a second terminal, start the Vite dev server (port 5173)
npm run dev
```

- **Public Portfolio:** `http://localhost:5173/`
- **Admin Studio:** `http://localhost:5173/admin`

---

## Auto-Deploy to Live Site (Cloudflare + GitHub)

The public site at **[https://portfolio.rawinference-cmd.cv](https://portfolio.rawinference-cmd.cv)** loads live CMS content from the exported static snapshot (`public/portfolio-live.json` + `public/media/*`) when deployed on Cloudflare Pages, while local development uses `/api/portfolio` directly.

1. Edit content, media, or theme locally in **`http://localhost:5173/admin`**.
2. Click **Export Live Snapshot** in the Admin header (or run `npm run deploy-live`).
3. Commit and push the exported snapshot:
   ```bash
   git add public/ && git commit -m "content: update live portfolio" && git push
   ```
4. Cloudflare automatically rebuilds and updates **`https://portfolio.rawinference-cmd.cv`**.

---

## Production Build & Deployment

```bash
npm run build
npm start
```

### Environment Variables

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `PORT` | No | `3001` | HTTP server port |
| `HOST` | No | `127.0.0.1` | Network interface bind address |
| `NODE_ENV` | Recommended | `development` | Set to `production` to enforce secure cookies & CSP |
| `ADMIN_USERNAME` | Yes | `admin` | Admin Studio login username |
| `ADMIN_PASSWORD_HASH` | Yes | — | Salted `scrypt` password hash from `server/hash-password.js` |
| `SESSION_SECRET` | Yes (prod) | Ephemeral (dev) | Strong random secret used to sign HTTP-only session cookies |
| `CHROME_PATH` | No | Auto-detected | Optional Chrome/Chromium/Edge binary path for `g.dev` sync |
| `VITE_CONTACT_ENDPOINT` | No | — | Optional Formspree/API endpoint for contact form delivery |
| `VITE_ANALYTICS_PROVIDER` | No | — | Optional local analytics seam provider |
| `VITE_ANALYTICS_ID` | No | — | Optional analytics measurement/site ID |

---

## CI/CD & Security

- **CI Pipeline (`.github/workflows/ci.yml`):** Runs on pushes and pull requests to `main` — verifies secret hygiene (fails if `.env`, `server/data/*.db`, or `server/uploads/*` are tracked), runs `npx oxlint src server`, builds `dist/`, and uploads build artifacts.
- **Security Controls (`SECURITY.md`):**
  - Salted `scrypt` password hashing with timing-safe verification.
  - Signed HTTP-only cookies (`HttpOnly`, `SameSite=Lax`, `Secure` in production).
  - Same-origin CSRF validation (`requireSameOrigin`) on all mutating API routes.
  - SSRF/DNS-validated outbound fetcher (`safeFetch`) with HTTPS-only allowlists, private/loopback IP blocking, size caps, and manual redirect re-validation.
  - Strict magic-byte + MIME-type upload verification, randomized UUID filenames, path-traversal guards, and `X-Content-Type-Options: nosniff`.
  - Production CSP (`frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'self'`), graceful `SIGTERM`/`SIGINT` SQLite shutdown, and `public/robots.txt` disallowing `/admin` and `/api/`.

---

## Project Structure

```text
.
├── .github/workflows/ci.yml   # GitHub Actions CI pipeline
├── .planning/                 # Project roadmap, specs & state tracking
├── docs/screenshots/          # README preview screenshots
├── public/robots.txt          # Crawler rules (/admin & /api/ disallowed)
├── server/
│   ├── db.js                  # SQLite schema & idempotent migrations
│   ├── seed.js                # Initial portfolio seed data
│   ├── security.js            # safeFetch (SSRF/DNS), URL sanitization, CSRF
│   ├── hash-password.js       # scrypt password hash generator CLI
│   ├── index.js               # Express 5 entrypoint, CSP, /uploads, shutdown
│   ├── middleware/auth.js     # Signed HTTP-only cookie auth & rate limit
│   ├── routes/                # auth, public, admin, theme, upload, sync
│   └── sync/                  # dedupe + Credly, GCP, g.dev, LinkedIn adapters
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
