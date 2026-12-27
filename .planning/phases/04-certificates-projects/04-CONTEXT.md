# Phase 4: Certificates & Projects Showcase — Context

**Gathered:** 2026-12-27
**Status:** Ready for execution
**Phase Branch:** `feat/phase-4-certificates-projects`
**Release Tag:** `v0.4-phase-4`

<domain>
## Phase Boundary

Build `Certificates.jsx` (3-column responsive grid + Framer Motion `AnimatePresence` lightbox modal) and `Projects.jsx` (interactive category filter tabs with `layout` + `AnimatePresence`, 16:9 hover-zoom thumbnails, tech pills, Live/Code buttons, AND Project Detail Modal aligning `REQUIREMENTS.md` `UI-08` with `ROADMAP.md` Phase 4). Wire both into `App.jsx` on branch `feat/phase-4-certificates-projects`.
</domain>

<decisions>
## Implementation Decisions

### 1. Both Inspection Modals Included (Aligns `UI-08` + `ROADMAP.md`)
- **D-01:** `Certificates.jsx` includes a Framer Motion **`AnimatePresence` Lightbox Modal** displaying full certificate details, issuer, category, highlights checklist, stylized credential banner, and verification link (`Escape` + backdrop click close, body scroll lock).
- **D-02:** `Projects.jsx` includes BOTH direct **Live / Code** buttons on every card AND a Framer Motion **`AnimatePresence` Project Detail Modal** triggered by clicking the thumbnail or "Details" button — showing full `description`, `highlights`, tech stack pills, and Live/Code links (`Escape` + backdrop click close, body scroll lock).

### 2. Offline-First Stylized Artwork & 16:9 Thumbnails
- **D-03:** Render rich stylized CSS/SVG preset artwork directly from `certificate.visualPreset` and `project.thumbnailPreset` (`gradient`, `monogram`, `pattern`, `label`, `iconKey`) — crisp at every resolution, zero broken external images, instant load, easy to swap with real screenshots later.
- **D-04:** Project cards strictly enforce `aspect-video` (16:9) thumbnail containers with smooth CSS/motion hover-zoom (`group-hover:scale-105`).

### 3. Layout & Filter Transitions
- **D-05:** `Certificates.jsx`: 3-column responsive grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) displaying all 5 certificates with AOS `fade-up` reveals.
- **D-06:** `Projects.jsx`: Interactive filter tabs (`All`, `AI & Automation`, `Full-Stack SaaS`, `Cloud & APIs`) with animated Framer Motion `layoutId` active pill + `layout` & `AnimatePresence` transitions across the 2-column responsive project grid.

### 4. Local-Only Git Hygiene
- **D-07:** Branch `feat/phase-4-certificates-projects` off `main`, atomic commits per component, verify `npm run build`, merge `--no-ff` to `main`, annotated tag `v0.4-phase-4`.
</decisions>

<canonical_refs>
- `.planning/ROADMAP.md`
- `.planning/REQUIREMENTS.md` (`UI-08` reconciled with D-01 & D-02)
- `src/data/portfolioData.js` — `certificates`, `projectCategories`, `projects`
</canonical_refs>

<deferred>
None raised during Phase 4 discussion.
</deferred>

---
*Phase 4 context created: 2026-12-27*
