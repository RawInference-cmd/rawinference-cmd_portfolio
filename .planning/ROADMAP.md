# Roadmap: Rana Sen (`vfxrana`) Developer Portfolio

**Architecture:** OualiCode-inspired single-page React/Tailwind/Framer Motion developer portfolio
**Stack:** Vite + React (JavaScript) · Tailwind CSS v4.3 (`@tailwindcss/vite`, `@custom-variant dark (&:where(.dark, .dark *));`) · Framer Motion · AOS · `lucide-react` · `react-icons` · Local-only Git
**Total Phases:** 5
**Current Status:** Phase 0 of 5 — Project initialized, awaiting user approval before planning Phase 1

---

## Strict Git Hygiene Rules (Local-Only)

All phases follow this disciplined local-only Git workflow:

1. **Local-only repository:** Do **not** add remotes or run `git push`. All history, branches, and annotated tags remain strictly local.
2. **One branch per phase:** Branch off verified `main` using the exact phase branch name listed below.
3. **Conventional Commits:** Use atomic, scoped commits per component or task:
   - `chore(git): ...` / `chore(plan): ...` / `chore(setup): ...`
   - `feat(theme): ...` / `feat(data): ...` / `feat(navbar): ...` / `feat(hero): ...`
   - `feat(about): ...` / `feat(skills): ...` / `feat(certificates): ...` / `feat(projects): ...`
   - `feat(contact): ...` / `feat(footer): ...`
   - `style(...): ...` / `fix(...): ...` / `docs(plan): ...`
4. **End-of-phase gate:** Never merge until `npm run build` passes cleanly and responsive/interactive checks pass at `375px`, `768px`, and `1440px` (where UI exists).
5. **Standard end-of-phase commands:**
   ```bash
   npm run build
   git status
   git checkout main
   git merge --no-ff <phase-branch> -m "merge: complete <phase-name>"
   git tag -a <phase-tag> -m "<release-summary>"
   git log --oneline --decorate --graph -n 10
   ```

---

## Phase Overview

- [ ] **Phase 1: Git Bootstrap, Foundation, Theme Engine & Data Layer** (`feat/phase-1-foundation` → `v0.1-phase-1`)
- [ ] **Phase 2: Navbar & Hero Section** (`feat/phase-2-navbar-hero` → `v0.2-phase-2`)
- [ ] **Phase 3: About & Skills Sections** (`feat/phase-3-about-skills` → `v0.3-phase-3`)
- [ ] **Phase 4: Certificates & Projects Showcase** (`feat/phase-4-certificates-projects` → `v0.4-phase-4`)
- [ ] **Phase 5: Contact, Footer & Final QA Audit** (`feat/phase-5-contact-footer-qa` → `v1.0-portfolio-complete`)

---

## Phase Details

### Phase 1: Git Bootstrap, Foundation, Theme Engine & Data Layer (`feat/phase-1-foundation`)

**Goal:** Initialize local Git history, scaffold the Vite + React (JavaScript) application, configure Tailwind CSS v4.3 dark mode and typography, wire up global AOS + `localStorage`-synced theme state, and author the centralized real-data layer.

**Depends on:** User approval of `.planning/` artifacts
**Branch:** `feat/phase-1-foundation`
**Tag:** `v0.1-phase-1`

**Tasks & Deliverables:**
- Run Git preflight (`git --version`, `node -v`, `npm -v`, local `user.name`/`user.email` if global config is missing), initialize local repository on `main`, create `.gitignore` (excluding `node_modules/`, `dist/`, `.env*`, OS/editor noise), and commit `.planning/` files on `main`.
- Create and switch to branch `feat/phase-1-foundation`.
- Scaffold Vite + React (JavaScript) project and install dependencies:
  - `tailwindcss`
  - `@tailwindcss/vite`
  - `framer-motion`
  - `aos`
  - `lucide-react`
  - `react-icons`
- Configure Tailwind v4.3 in CSS with `@custom-variant dark (&:where(.dark, .dark *));`, smooth scrolling (`scroll-behavior: smooth`), and modern Google Fonts (`Space Grotesk` / `Plus Jakarta Sans` for headings + `Inter` for body text).
- Initialize AOS globally (`AOS.init({ duration: 800, once: true })`) and create a reusable theme state/hook synced with `localStorage` and the root `.dark` class (preventing flash of wrong theme where possible).
- Create `src/data/portfolioData.js` pre-populated with real, complete data:
  - **Identity:** Rana Sen (`vfxrana`), Full-Stack & AI Agentic Developer, West Bengal, India.
  - **Skills:**
    - Frontend: React, Tailwind CSS, Vite, JS
    - Backend/DB: Python, PHP, Laravel, Node.js, Go, MySQL, MongoDB
    - AI/Agents: Gemini API, LangChain, Multi-Agent Workflows
    - Cloud/DevOps: Google Cloud, AWS, Azure, Docker, Kubernetes, Git
  - **Certificates (5):**
    1. Google Cloud Gold League (38 Badges)
    2. Prompt Design in Vertex AI
    3. Linux Foundation LFS101
    4. Kaggle Intensive AI Agents Course
    5. ISRO IIRS AI/ML for Geodata Analysis
  - **Projects (4):**
    1. Prokolpo Sathi (PHP/Laravel SaaS)
    2. Unified AI Workflow Automation Engine (Python + Gemini API)
    3. Pets Cloud REST API (Go + Cloud Firestore)
    4. Modern Developer Portfolio (React + Tailwind v4.3 + Framer Motion)

**Git Checkpoint:**
- Commit `.planning/` and `.gitignore` on `main` (`chore(git): initialize local repo and planning baseline`).
- Atomic commits on `feat/phase-1-foundation` for scaffold/deps, Tailwind/theme/AOS setup, and `src/data/portfolioData.js`.
- Verify `npm run build` succeeds with zero errors.
- Merge `--no-ff` to `main` and create annotated tag `v0.1-phase-1`.

**Success Criteria:**
1. Local Git repository exists on `main` with clean `.gitignore` and zero remotes.
2. `npm run build` exits cleanly with Tailwind v4.3, Framer Motion, AOS, `lucide-react`, and `react-icons` installed.
3. Dark/light `.dark` class toggles reliably and persists across reloads via `localStorage`.
4. `src/data/portfolioData.js` exports all real identity, skill, certificate (5), and project (4) records.
5. Tag `v0.1-phase-1` points to the `--no-ff` merge commit on `main`.

---

### Phase 2: Navbar & Hero Section (`feat/phase-2-navbar-hero`)

**Goal:** Build the persistent sticky navigation bar and the high-impact above-the-fold Hero section with glassmorphism, theme toggle, responsive mobile drawer, and animated tech badges.

**Depends on:** Phase 1 (`v0.1-phase-1`)
**Branch:** `feat/phase-2-navbar-hero`
**Tag:** `v0.2-phase-2`

**Tasks & Deliverables:**
- Branch `feat/phase-2-navbar-hero` from verified `main`.
- Build sticky glassmorphic `Navbar.jsx`:
  - Active link highlighting synced with scroll position / section anchors.
  - Animated Dark/Light theme toggle using `lucide-react` icons (`Sun` / `Moon`).
  - Framer Motion mobile drawer menu with smooth enter/exit transitions and tap-outside/link-click close.
- Build 2-column `Hero.jsx`:
  - Framer Motion staggered entrance animation.
  - Availability pill indicator.
  - Gradient role headline tailored to Full-Stack & AI Agentic Developer (`Rana Sen`).
  - Primary and secondary CTA buttons (e.g., View Projects / Contact Me).
  - Social icon row using `react-icons`.
  - Stylized portrait/avatar container backed by `src/assets/`.
  - Floating animated tech badges around the visual frame.
- Wire both components into `App.jsx` with clean dark/light surface transitions.

**Git Checkpoint:**
- Atomic commits per component (`feat(navbar): ...`, `feat(hero): ...`).
- Verify `npm run build` passes.
- Verify responsive layouts at `375px`, `768px`, and `1440px` (no overflow, readable contrast in both themes).
- Merge `--no-ff` to `main` and create annotated tag `v0.2-phase-2`.

**Success Criteria:**
1. Sticky navbar stays translucent/glassmorphic on scroll with accurate active link highlighting.
2. Animated theme toggle switches between Dark and Light modes seamlessly.
3. Mobile drawer menu opens/closes smoothly via Framer Motion on narrow viewports.
4. Hero renders 2-column on desktop and stacks cleanly on `375px` mobile with floating badges intact and zero horizontal overflow.
5. Tag `v0.2-phase-2` points to the `--no-ff` merge commit on `main`.

---

### Phase 3: About & Skills Sections (`feat/phase-3-about-skills`)

**Goal:** Deliver the developer narrative, credibility stats strip, and categorized interactive technical skills matrix.

**Depends on:** Phase 2 (`v0.2-phase-2`)
**Branch:** `feat/phase-3-about-skills`
**Tag:** `v0.3-phase-3`

**Tasks & Deliverables:**
- Branch `feat/phase-3-about-skills` from verified `main`.
- Build 2-column `About.jsx`:
  - AOS scroll-reveal animations (`data-aos="fade-up"`).
  - Authentic developer story centered on Rana Sen (`vfxrana`), West Bengal, India.
  - 3-card quick-stats strip:
    - `3+ Years Experience`
    - `38+ Cloud Badges`
    - `Full-Stack & AI Builder`
- Build categorized `Skills.jsx` grid:
  - Powered directly by `src/data/portfolioData.js` categories (Frontend, Backend/DB, AI/Agents, Cloud/DevOps).
  - Authentic brand icons via `react-icons`.
  - Framer Motion hover lift and subtle glow effects with crisp dark/light contrast.

**Git Checkpoint:**
- Atomic commits per component (`feat(about): ...`, `feat(skills): ...`).
- Verify `npm run build` passes.
- Verify responsive layouts at `375px`, `768px`, and `1440px`.
- Merge `--no-ff` to `main` and create annotated tag `v0.3-phase-3`.

**Success Criteria:**
1. `About.jsx` renders balanced 2-column layout with AOS `fade-up` reveals and all 3 required quick-stat cards.
2. `Skills.jsx` displays all 4 skill categories with `react-icons` brand icons and Framer Motion hover feedback.
3. Both light and dark themes maintain high legibility and border/surface contrast.
4. Tag `v0.3-phase-3` points to the `--no-ff` merge commit on `main`.

---

### Phase 4: Certificates & Projects Showcase (`feat/phase-4-certificates-projects`)

**Goal:** Showcase verified cloud/AI credentials with an interactive inspection lightbox and present portfolio projects with smooth animated category filtering.

**Depends on:** Phase 3 (`v0.3-phase-3`)
**Branch:** `feat/phase-4-certificates-projects`
**Tag:** `v0.4-phase-4`

**Tasks & Deliverables:**
- Branch `feat/phase-4-certificates-projects` from verified `main`.
- Build `Certificates.jsx`:
  - 3-column responsive grid displaying all 5 certificates from `portfolioData.js`.
  - AOS scroll-reveal animations.
  - Framer Motion `AnimatePresence` lightbox modal to inspect full certificate details, issuer info, badges/highlights, and verification links (with keyboard `Escape` and backdrop close support).
- Build `Projects.jsx`:
  - Interactive category filter tabs: `All`, `AI & Automation`, `Full-Stack SaaS`, `Cloud & APIs`.
  - Framer Motion `layout` + `AnimatePresence` transitions when switching filter categories.
  - 16:9 hover-zoom thumbnail containers, concise descriptions, tech stack pills, and Live/Code action buttons for all 4 projects.

**Git Checkpoint:**
- Atomic commits per component (`feat(certificates): ...`, `feat(projects): ...`).
- Verify `npm run build` passes.
- Verify responsive layouts at `375px`, `768px`, and `1440px`.
- Merge `--no-ff` to `main` and create annotated tag `v0.4-phase-4`.

**Success Criteria:**
1. `Certificates.jsx` displays all 5 certificates in a responsive 3-column desktop grid and opens/closes the `AnimatePresence` lightbox cleanly.
2. `Projects.jsx` filters all 4 projects smoothly across `All`, `AI & Automation`, `Full-Stack SaaS`, and `Cloud & APIs` with `layout` + `AnimatePresence`.
3. Project thumbnails keep strict 16:9 aspect ratio with smooth hover zoom and working Live/Code link slots.
4. Tag `v0.4-phase-4` points to the `--no-ff` merge commit on `main`.

---

### Phase 5: Contact, Footer & Final QA Audit (`feat/phase-5-contact-footer-qa`)

**Goal:** Complete the conversion section and footer, execute full multi-breakpoint/theme QA verification, and cut the final `v1.0-portfolio-complete` local release tag.

**Depends on:** Phase 4 (`v0.4-phase-4`)
**Branch:** `feat/phase-5-contact-footer-qa`
**Tag:** `v1.0-portfolio-complete`

**Tasks & Deliverables:**
- Branch `feat/phase-5-contact-footer-qa` from verified `main`.
- Build 2-column `Contact.jsx`:
  - Direct contact info cards (location, email, availability, social profiles).
  - Validated contact form (name, email, subject/message) with client-side validation errors, submitting/loading state, and inline toast confirmation.
  - Clean submission handler structured for drop-in EmailJS or Formspree integration.
- Build `Footer.jsx`:
  - Quick navigation links matching navbar anchors.
  - Social icons row (`react-icons`).
  - Dynamic copyright (`© 2026 Rana Sen`).
  - Smooth "Back to Top" scroll trigger.
- Final QA Audit:
  - Run final production build (`npm run build`).
  - Verify Dark/Light mode switching and persistence across all sections.
  - Verify all interactive states: navbar scroll highlight, mobile drawer, certificate lightbox, project filter tabs, contact form validation + toast, back-to-top button.
  - Verify responsive geometry at `375px`, `768px`, and `1440px` — zero horizontal overflow, zero console errors.

**Git Checkpoint:**
- Atomic commits per component (`feat(contact): ...`, `feat(footer): ...`, `chore(qa): ...`).
- Merge `--no-ff` to `main` and create annotated tag `v1.0-portfolio-complete`.
- Display final `git log --oneline --decorate --graph` summary.

**Success Criteria:**
1. `Contact.jsx` validates inputs properly, shows loading state, displays inline toast confirmation, and is ready for EmailJS/Formspree wiring.
2. `Footer.jsx` renders quick links, social icons, `© 2026 Rana Sen`, and smooth Back to Top trigger.
3. Production build passes with zero errors; all interactive states and breakpoints (`375px`, `768px`, `1440px`) pass QA with zero horizontal overflow and zero console errors.
4. Tag `v1.0-portfolio-complete` points to the final `--no-ff` merge commit on `main`.

---

## Progress

| Phase | Name | Branch | Tag | Plans Complete | Status | Completed |
|-------|------|--------|-----|----------------|--------|-----------|
| 1 | Git Bootstrap, Foundation, Theme Engine & Data Layer | `feat/phase-1-foundation` | `v0.1-phase-1` | 0/2 | Planned (ready to execute) | — |
| 2 | Navbar & Hero Section | `feat/phase-2-navbar-hero` | `v0.2-phase-2` | 0/TBD | Not started (awaiting approval) | — |
| 3 | About & Skills Sections | `feat/phase-3-about-skills` | `v0.3-phase-3` | 0/TBD | Not started (awaiting approval) | — |
| 4 | Certificates & Projects Showcase | `feat/phase-4-certificates-projects` | `v0.4-phase-4` | 0/TBD | Not started (awaiting approval) | — |
| 5 | Contact, Footer & Final QA Audit | `feat/phase-5-contact-footer-qa` | `v1.0-portfolio-complete` | 0/TBD | Not started (awaiting approval) | — |

---
*Roadmap created: 2026-12-27 · Local-only Git workflow · No remote push*
