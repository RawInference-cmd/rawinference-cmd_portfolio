# Phase 2: Navbar & Hero Section — Context

**Gathered:** 2026-12-27
**Status:** Ready for planning
**Phase Branch:** `feat/phase-2-navbar-hero`
**Release Tag:** `v0.2-phase-2`

<domain>
## Phase Boundary

Create the persistent sticky glassmorphic `Navbar.jsx` and the 2-column above-the-fold `Hero.jsx` section on branch `feat/phase-2-navbar-hero`, wired into `App.jsx` with seamless Dark/Light theme transitions and verified responsive behavior across `375px`, `768px`, and `1440px` viewports.

About/Skills (Phase 3), Certificates/Projects (Phase 4), and Contact/Footer (Phase 5) remain out of scope for this phase (smooth anchor targets may be lightweight placeholders or deferred until their phase adds the sections).
</domain>

<decisions>
## Implementation Decisions

### 1. Hero Portrait / Avatar Visual (`src/assets/`)
- **D-01:** Generate a custom stylized developer avatar/portrait illustration saved directly into `src/assets/` (e.g., `src/assets/hero-avatar.png`) matching the Deep Slate `#0B1120` + Electric Cyan (`#06B6D4`) / Blue (`#3B82F6`) / Violet (`#8B5CF6`) palette.
- **D-02:** Wrap the image inside a stylized gradient-bordered/glassmorphic portrait frame so the user can swap in a real headshot later by simply replacing the asset file or updating one import.

### 2. Navbar Brand Mark & Desktop Layout
- **D-03:** Left: Gradient monogram badge (`RS`) + `"Rana Sen"` wordmark in `Space Grotesk`.
- **D-04:** Center: Single-line navigation links from `portfolioData.js` (`navLinks`) with active-section scroll highlighting.
- **D-05:** Right: Animated Dark/Light theme toggle (`lucide-react` `Sun` / `Moon`) + compact `"Hire Me"` CTA button (scrolling to `#contact`).
- **D-06:** Mobile (`< md`): Clean hamburger button opening a Framer Motion animated drawer menu with backdrop dim, tap-outside close, link-click close, and theme toggle + `"Hire Me"` action inside.

### 3. Hero CTAs & Floating Animated Tech Badges
- **D-07:** Primary CTA: `"View Projects"` (`#projects`) with Electric Cyan → Blue → Violet gradient styling.
- **D-08:** Secondary CTA: `"Contact Me"` (`#contact`) with crisp glass/outline styling adapting cleanly to both dark and light modes.
- **D-09:** Floating animated tech badges orbiting/accenting the portrait container (via Framer Motion continuous gentle float): **React**, **Python**, **Gemini AI**, **Google Cloud** — using authentic `react-icons` icons.

### 4. Motion & Visual Parity (Carried Forward from Phase 1)
- **D-10:** Hero uses Framer Motion staggered entrance animation (`initial` → `animate`, smooth spring/ease, honoring `prefers-reduced-motion` where appropriate).
- **D-11:** Keep `Dark` mode default on `#0B1120` canvas with crisp `#F8FAFC` light mode contrast, `Space Grotesk` headings, and `Inter` body text.
- **D-12:** Zero horizontal overflow across `375px` (mobile), `768px` (tablet), and `1440px` (desktop). Keep floating badges safely inset on mobile so they never widen the viewport.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents (planner, executor) MUST read these before planning or executing Phase 2:**

- `.planning/phases/01-foundation/01-CONTEXT.md` — Locked palette (`#0B1120`, `#06B6D4`, `#3B82F6`, `#8B5CF6`), typography (`Space Grotesk` + `Inter`), dark default
- `.planning/ROADMAP.md` — Phase 2 scope, branch `feat/phase-2-navbar-hero`, tag `v0.2-phase-2`
- `.planning/REQUIREMENTS.md` — UI, responsive, and Git hygiene requirements
- `src/data/portfolioData.js` — Source of truth for `profile`, `navLinks`, `socialLinks`
- `src/hooks/useTheme.js` — Existing theme toggle hook synced with `localStorage` (`"portfolio-theme"`)
</canonical_refs>

<code_context>
## Existing Code Context

- Phase 1 complete on `main` (tag `v0.1-phase-1`, commit `7d3f64c`).
- `src/hooks/useTheme.js` provides theme state and toggle function.
- `src/data/portfolioData.js` exports `profile`, `navLinks`, `socialLinks`, `stats`, `skillCategories`, `certificates`, `projectCategories`, `projects`.
- `src/index.css` already defines Tailwind v4.3 `@custom-variant dark (&:where(.dark, .dark *));` and `@theme` font/color tokens.
- `src/App.jsx` already initializes `AOS.init({ duration: 800, once: true })`.
- `src/assets/` currently contains only Vite template assets (`hero.png`, `react.svg`, `vite.svg`).
</code_context>

<specifics>
## Specific Ideas & Notes

- Branch `feat/phase-2-navbar-hero` off verified `main` (`v0.1-phase-1`).
- Keep atomic commits: avatar asset, `Navbar.jsx`, `Hero.jsx`, `App.jsx` integration, and state/summary docs.
- Verify `npm run build` exits `0` before merging `--no-ff` to `main` and tagging `v0.2-phase-2`.
</specifics>

<deferred>
## Deferred Ideas

None raised during Phase 2 discussion.
</deferred>

---
*Phase 2 context created: 2026-12-27*
