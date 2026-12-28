# `rawinference-cmd` — Terminal Portfolio, Executive CV & Admin Studio

Interactive **Material Ocean Dark / Material Lighter** Terminal Portfolio & CV for **Rana Sen** (`@rawinference-cmd`), Full-Stack & AI Agentic Developer from West Bengal, India — backed by an Express + SQLite CMS, drag-and-drop media uploads, live cross-tab sync, and an automated badge/credential sync hub.

## Features

- **Material Ocean Dark (Default) & Material Lighter Toggle** — persisted theme state with classic macOS-style CSS cursors, zero-FOUC bootstrap, and crisp typography.
- **Interactive CLI Prompt Bar** — built-in shell commands (`help`, `whoami`, `experience`, `skills`, `projects`/`ls`, `certs`, `notes`, `contact`, `social`, `email`, `date`, `history`, `cat <file>`, `theme`, `fx`, `print`, `clear`, `sudo hire-me`) with `Tab` autocomplete and `↑`/`↓` command history.
- **CLI Motion Suite** — boot sequence, looping `rawinference-cmd` typewriter, scroll-triggered command headers, Braille spinners, animated ASCII skill bars, scramble decode FX, and `HeroPulseCanvas`.
- **2-Page Executive A4 Print CV** — print-ready layout accessible from the header print action or the `print` CLI command; automatically hydrated from live CMS data and omits empty sections.
- **Project Screenshot Gallery & Engineering Notes** — project inspector modal with multi-image `screenshots[]` gallery (`←`/`→` keyboard navigation and cover image fallback) plus an engineering notes reader modal.
- **Admin Studio (`/admin`)** — full CMS for Profile & Hero, Stats & KPIs, Experience, Education, Skills, Skill Categories, Projects, Certificates & Badges, Notes / Blog, Languages, and Contact & SEO:
  - Drag-and-drop local **image & PDF uploads** (`server/uploads/`).
  - **Bulk Select & Delete / Show / Hide** powered by atomic SQLite transactions.
  - **Live cross-tab sync** (`BroadcastChannel` + `localStorage` fallback) so edits in `/admin` refresh an open public tab instantly without reloading.
  - **Appearance Studio** with Dark/Light presets, custom color tokens, fonts, layout variants, and live section **visibility & ordering**.
  - Lazy-loaded via `React.lazy()` so public visitors do not download the Admin Studio bundle.
- **Auto-Sync Hub** — stage new credentials safely before publishing:
  - **Credly** public JSON feed sync.
  - **Google Cloud Skills Boost** (`skills.google` / `cloudskillsboost.google`) HTML badge parser.
  - **Google Developer Profile (`g.dev`)** honest partial status note (JS-rendered profiles are flagged cleanly).
  - **LinkedIn Hybrid Importer** with file picker for `.json`, `.txt`, and readable `.pdf` text (plus paste fallback).
  - **Smart Overwrite**, **Deleted-Earlier** auto re-import detection, **Force Re-sync** per platform, and **Clear Sync History**.

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Generate a hashed admin password and set ADMIN_PASSWORD_HASH in .env
node server/hash-password.js <your-password>

# 4. Run the API server (port 3001) and Vite dev server (port 5173) in separate terminals
npm run server
npm run dev
```

- Public portfolio: `http://localhost:5173/`
- Admin Studio: `http://localhost:5173/admin`

## Production Build & Start

```bash
npm run build
npm start
```

### Key Environment Variables
- `PORT` — HTTP server port (default `3001`).
- `HOST` — Bind interface (default `127.0.0.1`).
- `NODE_ENV` — Set to `production` when deploying.
- `SESSION_SECRET` — Strong random secret used to sign HTTP-only session cookies.
- `ADMIN_USERNAME` / `ADMIN_PASSWORD_HASH` — Admin Studio credentials.

## Verification

```bash
npx oxlint src server
npm run build
```

## Security

- **Auth-protected Admin API** — all CMS, upload, theme, and sync mutation routes require authentication.
- **HTTP-only session cookies** — signed session tokens with `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- **Same-origin CSRF protection** — validates `Origin` / `Referer` on mutating API routes.
- **SSRF & DNS-validated sync fetcher** — enforces `https:`, host allowlists, private/loopback IP blocking, response size caps, and manual redirect re-validation.
- **Strict upload validation** — allowlisted MIME types verified against file **magic bytes**, stored under randomized UUID filenames in `server/uploads/`, and served with `X-Content-Type-Options: nosniff`.
- **Search hygiene** — `public/robots.txt` allows `/` and disallows `/admin` and `/api/`.
