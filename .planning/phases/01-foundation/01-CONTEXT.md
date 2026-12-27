# Phase 1: Git Bootstrap, Foundation, Theme Engine & Data Layer — Context

**Gathered:** 2026-12-27
**Status:** Ready for planning
**Phase Branch:** `feat/phase-1-foundation`
**Release Tag:** `v0.1-phase-1`

<domain>
## Phase Boundary

Initialize the local-only Git repository and baseline `.planning/` commit on `main`, scaffold the Vite + React (JavaScript) application, install required animation/icon/styling dependencies, configure Tailwind CSS v4.3 class-based dark mode and Google Fonts typography, wire global AOS + `localStorage`-persisted theme state, and author the centralized real-data layer (`src/data/portfolioData.js`).

Visual sections (Navbar, Hero, About, Skills, Certificates, Projects, Contact, Footer) belong to Phases 2–5.
</domain>

<decisions>
## Implementation Decisions

### 1. Default Theme & Persistence
- **D-01:** Default initial theme on first visit (when no `localStorage` key is present) is **Dark mode** (`<html class="dark">`).
- **D-02:** Toggling theme persists the user's explicit choice (`"dark"` or `"light"`) in `localStorage` and syncs the `.dark` class on `document.documentElement` immediately to prevent flash of wrong theme.

### 2. Color Palette & Theme Tokens (Tailwind v4.3)
- **D-03:** Lock the **Electric Cyan / Blue + Violet gradient on Deep Slate** palette (classic OualiCode tech aesthetic) into `src/index.css` via Tailwind v4.3 `@theme` tokens and semantic light/dark CSS variables:
  - Dark mode canvas: Deep Slate `#0B1120` (with elevated card surfaces e.g. `#0F172A` / `slate-900/70` glassmorphism and subtle `slate-800` borders).
  - Light mode canvas: Crisp cool off-white `#F8FAFC` / `#FFFFFF` with high-contrast `slate-900` typography and subtle `slate-200` borders.
  - Primary accents: Electric Cyan (`#06B6D4`) / Blue (`#3B82F6`) transitioning to Violet (`#8B5CF6`) for gradients, highlights, active indicators, and glow accents.

### 3. Typography
- **D-04:** Use **Google Fonts `Space Grotesk`** for headings/display typography and **`Inter`** for body text, loaded in `index.html` and mapped cleanly via Tailwind v4.3 font utilities (`font-display` / `font-sans`).

### 4. Local Git Identity (Bootstrap Safety)
- **D-05:** Because global Git `user.name` and `user.email` are unset, Phase 1 bootstrap configures **local repository** identity only (never `--global`):
  - `git config --local user.name "Rana Sen"`
  - `git config --local user.email "231649321+RawInference-cmd@users.noreply.github.com"`
- **D-06:** Initialize with `git init -b main`, create and commit `.gitignore` **first** (before `npm install` or staging code), commit `.planning/` files on `main`, and only then branch `feat/phase-1-foundation`. Strictly local-only (no remotes, no `git push`).

### 5. Agent's Discretion (Sensible Defaults)
- **D-07:** Use `localStorage` key `"portfolio-theme"` (or `"theme"`) with an inline bootstrap `<script>` in `index.html` so Dark mode applies before React mounts (zero FOUC).
- **D-08:** Centralize all copy, 4 skill categories, 5 certificates, 4 projects, and social links in `src/data/portfolioData.js` with zero placeholder "Lorem ipsum" copy. Keep external social/project URLs cleanly parameterized so the user can swap any live demo URLs at any time without touching components.
- **D-09:** Provide lightweight, local-first SVG/styled gradient placeholder artwork slots (under `src/assets/` or data-driven visual presets) so the app builds offline with zero broken external images.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents (researcher, planner, executor) MUST read these before planning or executing Phase 1:**

- `.planning/PROJECT.md` — Project vision, identity (`Rana Sen` / `vfxrana`), non-negotiable stack, and strict local-only Git protocol
- `.planning/REQUIREMENTS.md` — Checkable requirement IDs (`GIT-*`, `CORE-*`, `DATA-*`, `UI-*`, `QA-*`) and traceability matrix
- `.planning/ROADMAP.md` — Exact 5-phase scope, Phase 1 tasks, branch `feat/phase-1-foundation`, tag `v0.1-phase-1`
- `.planning/STATE.md` — Current project position and architectural decisions
</canonical_refs>

<code_context>
## Existing Code Context

- Workspace is currently clean (no `package.json`, no `src/`, no `.git`).
- Only `.planning/` planning artifacts exist on disk.
- Toolchain verified in preflight: `git 2.56.1.windows.2`, `node v26.14.0`, `npm 11.21.3`.
</code_context>

<specifics>
## Specific Ideas & Notes

- Modeled after the OualiCode React/Tailwind/Framer Motion portfolio architecture.
- Tailwind v4.3 must use `@tailwindcss/vite` and `@custom-variant dark (&:where(.dark, .dark *));`.
- AOS initialized globally in `App.jsx` with `duration: 800, once: true`.
- Minor cross-doc alignment reminder (for Phase 4 planning, not blocking Phase 1): reconcile `REQUIREMENTS.md` `UI-08` (Project Detail Modal) with `ROADMAP.md` Phase 4 (Certificate Lightbox Modal + Live/Code project links).
</specifics>

<deferred>
## Deferred Ideas

None raised during Phase 1 discussion.
</deferred>

---
*Phase 1 context created: 2026-12-27*
