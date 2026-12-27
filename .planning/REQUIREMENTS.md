# Requirements: Rana Sen — Developer Portfolio Website

Every requirement below has a unique ID mapped to its implementation phase (1–5), concrete acceptance criteria, and verification method.

---

## 1. Git Version Control & Hygiene (`GIT-*`)

- [ ] **GIT-01** — **Repository Init & Identity** *(Phase 1)*
  - **Requirement:** Initialize the local repository on `main` (`git init -b main`) and verify/set `user.name` and `user.email`.
  - **Acceptance Criteria:** `git branch --show-current` returns `main`; `git config user.name` and `git config user.email` are non-empty.

- [ ] **GIT-02** — **Ignore-First Commit** *(Phase 1)*
  - **Requirement:** Commit `.gitignore` (excluding `node_modules/`, `dist/`, `.env*`, editor junk) **before** running `npm install`.
  - **Acceptance Criteria:** Earliest setup commit on `main` tracks `.gitignore` prior to `package-lock.json` / installed dependencies; `.planning/` remains tracked in Git.

- [ ] **GIT-03** — **Phase Feature Branching** *(Phases 1–5)*
  - **Requirement:** Perform all phase implementation work on its dedicated branch:
    - Phase 1: `feat/phase-1-foundation`
    - Phase 2: `feat/phase-2-navbar-hero`
    - Phase 3: `feat/phase-3-about-skills`
    - Phase 4: `feat/phase-4-certificates-projects`
    - Phase 5: `feat/phase-5-contact-footer-qa`
  - **Acceptance Criteria:** `git branch` lists the phase branches and feature commits exist on their corresponding branches before merging.

- [ ] **GIT-04** — **Atomic Conventional Commits** *(Phases 1–5)*
  - **Requirement:** Use atomic Conventional Commits with explicit scopes (e.g., `chore(git):`, `chore(setup):`, `docs(gsd):`, `feat(navbar):`, `feat(hero):`, `style(theme):`, `fix(responsive):`).
  - **Acceptance Criteria:** `git log --oneline` shows clean, single-purpose commits following `<type>(<scope>): <summary>`.

- [ ] **GIT-05** — **Verified `--no-ff` Merges** *(Phases 1–5)*
  - **Requirement:** Merge each completed phase branch into `main` with `git merge --no-ff <branch>` **only after** `npm run build` succeeds with zero errors and `git status -s` is clean.
  - **Acceptance Criteria:** Merge commits appear on `main` for every phase with clean working tree prior to merge.

- [ ] **GIT-06** — **Phase Release Tags** *(Phases 1–5)*
  - **Requirement:** Tag `main` upon completing each phase: `v0.1-phase-1`, `v0.2-phase-2`, `v0.3-phase-3`, `v0.4-phase-4`, `v1.0-portfolio-complete`.
  - **Acceptance Criteria:** `git tag` lists all five tags pointing to their respective phase merge commits on `main`.

- [ ] **GIT-07** — **Safety & Local-Only Guardrails** *(Phases 1–5)*
  - **Requirement:** Never execute `git push`, `git remote add`, `git reset --hard`, `git push --force`, or `git clean -fd` without explicit user confirmation.
  - **Acceptance Criteria:** `git remote -v` is empty (no remotes added) and no destructive history rewrites occur.

- [ ] **GIT-08** — **End-of-Phase Audit Output** *(Phases 1–5)*
  - **Requirement:** At the end of every phase, verify repository state with `git status -s`, `git branch`, `git tag`, and `git log --oneline -n 6`.
  - **Acceptance Criteria:** Outputs confirm clean working tree, expected branch/tag presence, and accurate commit history.

---

## 2. Core Platform & Build Foundation (`CORE-*`)

- [ ] **CORE-01** — **React + Vite (JavaScript) Scaffold** *(Phase 1)*
  - **Requirement:** Set up React with Vite using JavaScript (`.js`/`.jsx`) and clean folder architecture (`src/components/`, `src/data/`, `src/hooks/`, etc.).
  - **Acceptance Criteria:** `npm run dev` starts cleanly and `npm run build` emits a production bundle in `dist/` with zero errors.

- [ ] **CORE-02** — **Tailwind CSS v4.3 & `@tailwindcss/vite`** *(Phase 1)*
  - **Requirement:** Install and configure Tailwind CSS v4.3 using the `@tailwindcss/vite` plugin and `@import "tailwindcss";`.
  - **Acceptance Criteria:** Utility classes compile properly in dev and production builds without legacy v3 config conflicts.

- [ ] **CORE-03** — **Class-Based Dark Mode Persisted in `localStorage`** *(Phase 1)*
  - **Requirement:** Define `@custom-variant dark (&:where(.dark, .dark *));` in the global stylesheet and persist user theme selection in `localStorage`, defaulting cleanly on first load.
  - **Acceptance Criteria:** Toggling theme adds/removes `.dark` on `<html>`, updates `localStorage`, and persists across page reloads without errors.

- [ ] **CORE-04** — **Animation Libraries (`framer-motion` + `aos`)** *(Phase 1)*
  - **Requirement:** Install `framer-motion` and `aos`. Initialize `AOS.init({ duration: 800, once: true })` inside `App.jsx` (import `aos/dist/aos.css`).
  - **Acceptance Criteria:** Scroll-reveal elements animate once over 800ms; Framer Motion components render and animate smoothly with zero warnings.

- [ ] **CORE-05** — **Icon Libraries (`lucide-react` + `react-icons`)** *(Phase 1)*
  - **Requirement:** Install and use `lucide-react` for UI controls (menu, theme toggle, close, filters, external links) and `react-icons` for tech stack & social brand icons.
  - **Acceptance Criteria:** All UI and brand icons render crisply in both light and dark modes with proper sizing/contrast.

- [ ] **CORE-06** — **Google Fonts Typography** *(Phase 1)*
  - **Requirement:** Load Google Fonts `Space Grotesk` / `Plus Jakarta Sans` (headings/display) and `Inter` (body) in `index.html` and map font utility classes in Tailwind CSS.
  - **Acceptance Criteria:** Computed `font-family` confirms Google Fonts apply to headings and body copy.

---

## 3. UI Sections, Design Parity & Interactions (`UI-*`)

- [ ] **UI-01** — **Visual Parity & Design System** *(Phase 1–5)*
  - **Requirement:** Model layout, spacing, glassmorphic card styling, color palette, and typography after the OualiCode React/Tailwind/Framer Motion portfolio architecture. Capture exact visual tokens in `CONTEXT.md` whenever reference screenshots are supplied during `/gsd:discuss-phase`.
  - **Acceptance Criteria:** Consistent surface hierarchy, glassmorphism borders/backdrop blur, accent colors, and spacing across all sections in both light and dark modes.

- [ ] **UI-02** — **Responsive Navigation Bar** *(Phase 2)*
  - **Requirement:** Sticky/fixed glassmorphic navbar featuring Rana Sen (`vfxrana`) branding, smooth-scroll section links, theme toggle (`lucide-react`), and mobile drawer/menu toggle for `375px` viewports.
  - **Acceptance Criteria:** All links navigate to valid sections; mobile menu opens/closes smoothly and locks or dismisses cleanly on link click.

- [ ] **UI-03** — **Hero Section with Framer Motion Stagger** *(Phase 2)*
  - **Requirement:** High-impact hero introducing Rana Sen (`vfxrana`), Full-Stack & AI Agentic Developer, West Bengal, India, with Framer Motion staggered entrance animations, primary/secondary CTAs, and social links (`react-icons`).
  - **Acceptance Criteria:** Staggered entrance plays cleanly on initial load; CTAs scroll to Projects / Contact sections without layout shift.

- [ ] **UI-04** — **About Section** *(Phase 3)*
  - **Requirement:** Concise, authentic developer bio highlighting full-stack engineering, AI agentic systems, and cloud credentials with AOS scroll-reveal (`duration: 800, once: true`).
  - **Acceptance Criteria:** Content reads directly from `portfolioData.js`; responsive two-column/stacked layout fits cleanly across all viewports.

- [ ] **UI-05** — **Categorized Skills Grid** *(Phase 3)*
  - **Requirement:** Display skills grouped into 4 categories (Frontend, Backend/DB, AI/Agents, Cloud/DevOps) with `react-icons` badges and Framer Motion hover micro-interactions.
  - **Acceptance Criteria:** All required skills appear under the right category with clean hover elevation/glow effects.

- [ ] **UI-06** — **Certificates Showcase** *(Phase 4)*
  - **Requirement:** Display all 5 verified certificates in responsive glassmorphic cards with issuing org metadata, credential badges, and AOS scroll-reveal animations.
  - **Acceptance Criteria:** All 5 certificates render cleanly with balanced card heights and readable contrast in light/dark themes.

- [ ] **UI-07** — **Filterable Projects Grid & Layout Transitions** *(Phase 4)*
  - **Requirement:** Showcase all 4 flagship projects with category filter pills powered by Framer Motion layout transitions (`AnimatePresence` / `layout`).
  - **Acceptance Criteria:** Switching filters smoothly animates project cards in/out and accurately filters displayed items.

- [ ] **UI-08** — **Project Detail Modal** *(Phase 4)*
  - **Requirement:** Interactive Framer Motion modal showing full project overview, stack tags, highlights, and repo/demo links when a project card is clicked.
  - **Acceptance Criteria:** Modal opens smoothly, traps focus cleanly or supports `Escape` key & backdrop click dismissal, and scrolls safely on `375px` viewports.

- [ ] **UI-09** — **Contact Section & Footer** *(Phase 5)*
  - **Requirement:** Contact section with accessible contact form UI (client-side validation/feedback only, no backend deployment required), direct contact details/social links (`react-icons`), and polished footer featuring copyright for Rana Sen (`vfxrana`).
  - **Acceptance Criteria:** Form provides clear client-side validation states; social links render properly; footer stacks neatly on mobile.

---

## 4. Centralized Real Content (`DATA-*`)

- [ ] **DATA-01** — **Single Source of Truth** *(Phase 1)*
  - **Requirement:** Centralize all identity, navigation, bio, skills, certificates, projects, and social links in `src/data/portfolioData.js`.
  - **Acceptance Criteria:** Section components import data from `src/data/portfolioData.js` rather than hardcoding content strings.

- [ ] **DATA-02** — **Zero Placeholder Copy** *(Phases 1–5)*
  - **Requirement:** Ensure zero "Lorem ipsum" or filler text exists anywhere in code or rendered UI.
  - **Acceptance Criteria:** Automated search across `src/` for `lorem ipsum` (case-insensitive) returns 0 matches.

- [ ] **DATA-03** — **Owner Identity Data** *(Phase 1)*
  - **Requirement:** Encode exact identity: **Rana Sen** (`vfxrana`), **Full-Stack & AI Agentic Developer**, **West Bengal, India**.
  - **Acceptance Criteria:** Rendered Hero, About, Navbar/Meta `<title>`, and Footer reflect accurate identity details.

- [ ] **DATA-04** — **Complete Skills Data** *(Phase 3)*
  - **Requirement:** Populate all required skills:
    - **Frontend:** React, Tailwind CSS, Vite, JS
    - **Backend/DB:** Python, PHP, Laravel, Node.js, Go, MySQL, MongoDB
    - **AI/Agents:** Gemini API, LangChain, Multi-Agent Workflows
    - **Cloud/DevOps:** Google Cloud, AWS, Azure, Docker, Kubernetes, Git
  - **Acceptance Criteria:** Every listed technology appears accurately in `src/data/portfolioData.js` and renders in the Skills section.

- [ ] **DATA-05** — **Complete Certificates Data** *(Phase 4)*
  - **Requirement:** Populate all 5 required certificates:
    1. Google Cloud Gold League (38 Badges)
    2. Prompt Design in Vertex AI
    3. Linux Foundation LFS101
    4. Kaggle Intensive AI Agents Course
    5. ISRO IIRS AI/ML for Geodata Analysis
  - **Acceptance Criteria:** All 5 certificates are defined in `src/data/portfolioData.js` and rendered in the Certificates section.

- [ ] **DATA-06** — **Complete Projects Data** *(Phase 4)*
  - **Requirement:** Populate all 4 required projects:
    1. Prokolpo Sathi (PHP/Laravel SaaS)
    2. Unified AI Workflow Automation Engine (Python + Gemini API)
    3. Pets Cloud REST API (Go + Cloud Firestore)
    4. Modern Developer Portfolio (React + Tailwind v4.3 + Framer Motion)
  - **Acceptance Criteria:** All 4 projects are defined in `src/data/portfolioData.js` with category tags, tech stacks, concise descriptions, and modal details.

---

## 5. Quality Assurance & Verification (`QA-*`)

- [ ] **QA-01** — **Production Build Verification** *(Phases 1–5)*
  - **Requirement:** Run `npm run build` at the conclusion of every phase before merging.
  - **Acceptance Criteria:** Exit code 0, zero build errors, clean bundle output.

- [ ] **QA-02** — **Mobile Viewport (`375px`)** *(Phase 5)*
  - **Requirement:** Verify rendered site in local dev server / browser at `375px` width.
  - **Acceptance Criteria:** Zero horizontal overflow, readable text scaling, functional mobile nav drawer, properly sized modal.

- [ ] **QA-03** — **Tablet Viewport (`768px`)** *(Phase 5)*
  - **Requirement:** Verify rendered site in local dev server / browser at `768px` width.
  - **Acceptance Criteria:** Zero horizontal overflow, balanced 2-column grids where appropriate, clean header spacing.

- [ ] **QA-04** — **Desktop Viewport (`1440px`)** *(Phase 5)*
  - **Requirement:** Verify rendered site in local dev server / browser at `1440px` width.
  - **Acceptance Criteria:** Zero horizontal overflow, properly constrained container widths, balanced whitespace, smooth scroll & hover animations.

- [ ] **QA-05** — **Zero Console Errors** *(Phase 5)*
  - **Requirement:** Inspect browser DevTools console across navigation, theme toggling, filtering, modal open/close, and contact form interaction.
  - **Acceptance Criteria:** Zero uncaught runtime errors, zero React key warnings, zero broken asset 404s.

- [ ] **QA-06** — **Dark/Light Mode Persistence Check** *(Phase 5)*
  - **Requirement:** Toggle theme, reload page, and verify both light and dark modes across every section.
  - **Acceptance Criteria:** Selected mode persists via `localStorage` and all cards, borders, text, icons, and modals maintain legible contrast in both themes.

---

## 6. Out of Scope (Explicit)

- **Remote Git operations:** No `git push`, `git remote add`, pull requests, or CI/CD pipeline setup without explicit user request.
- **Backend server / API deployment:** No live server hosting, email SMTP relay deployment, or live database provisioning.
- **CMS / Admin Dashboard:** No headless CMS, authentication, or runtime content editor (`src/data/portfolioData.js` is the static source of truth).
- **TypeScript Migration:** Strictly JavaScript (`.js`/`.jsx`) with Vite.
- **Live Cloud Hosting / Domain Setup:** Verification is strictly local via `npm run build` and dev server checks.
- **Third-Party Analytics / Trackers:** No Google Analytics, telemetry scripts, or cookie banners.

---

## 7. Traceability Matrix

| Requirement ID | Category | Phase | Feature Branch | Release Tag | Verification Method |
|----------------|----------|-------|----------------|-------------|---------------------|
| `GIT-01` | Git | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | `git branch --show-current`, `git config` |
| `GIT-02` | Git | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | `git log --reverse --stat` |
| `GIT-03` | Git | 1–5 | All phase branches | `v0.1`–`v1.0` | `git branch` |
| `GIT-04` | Git | 1–5 | All phase branches | `v0.1`–`v1.0` | `git log --oneline` |
| `GIT-05` | Git | 1–5 | All phase branches | `v0.1`–`v1.0` | `git log --merges --oneline` |
| `GIT-06` | Git | 1–5 | `main` | `v0.1`–`v1.0` | `git tag` |
| `GIT-07` | Git | 1–5 | All | `v0.1`–`v1.0` | `git remote -v` (empty) |
| `GIT-08` | Git | 1–5 | All | `v0.1`–`v1.0` | End-of-phase Git checks |
| `CORE-01` | Core | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | `npm run build` |
| `CORE-02` | Core | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | CSS build check |
| `CORE-03` | Core | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | Manual toggle + `localStorage` reload |
| `CORE-04` | Core | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | Code inspection (`App.jsx`) + runtime |
| `CORE-05` | Core | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | `package.json` + visual inspection |
| `CORE-06` | Core | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | `index.html` + computed font check |
| `UI-01` | UI | 1–5 | All phase branches | `v0.1`–`v1.0` | Visual review vs `CONTEXT.md` |
| `UI-02` | UI | 2 | `feat/phase-2-navbar-hero` | `v0.2-phase-2` | Interactive desktop/mobile nav test |
| `UI-03` | UI | 2 | `feat/phase-2-navbar-hero` | `v0.2-phase-2` | Load animation & CTA scroll check |
| `UI-04` | UI | 3 | `feat/phase-3-about-skills` | `v0.3-phase-3` | Visual & responsive review |
| `UI-05` | UI | 3 | `feat/phase-3-about-skills` | `v0.3-phase-3` | Category & hover interaction check |
| `UI-06` | UI | 4 | `feat/phase-4-certificates-projects` | `v0.4-phase-4` | Visual & responsive card check |
| `UI-07` | UI | 4 | `feat/phase-4-certificates-projects` | `v0.4-phase-4` | Filter click transition check |
| `UI-08` | UI | 4 | `feat/phase-4-certificates-projects` | `v0.4-phase-4` | Open/close/Esc/mobile modal check |
| `UI-09` | UI | 5 | `feat/phase-5-contact-footer-qa` | `v1.0-portfolio-complete` | Form validation & footer check |
| `DATA-01` | Data | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | Source audit of `src/data/portfolioData.js` |
| `DATA-02` | Data | 1–5 | All phase branches | `v0.1`–`v1.0` | Case-insensitive `lorem ipsum` search |
| `DATA-03` | Data | 1 | `feat/phase-1-foundation` | `v0.1-phase-1` | Data & rendered DOM check |
| `DATA-04` | Data | 3 | `feat/phase-3-about-skills` | `v0.3-phase-3` | Skill checklist diff |
| `DATA-05` | Data | 4 | `feat/phase-4-certificates-projects` | `v0.4-phase-4` | Certificate checklist diff |
| `DATA-06` | Data | 4 | `feat/phase-4-certificates-projects` | `v0.4-phase-4` | Project checklist diff |
| `QA-01` | QA | 1–5 | All phase branches | `v0.1`–`v1.0` | `npm run build` |
| `QA-02` | QA | 5 | `feat/phase-5-contact-footer-qa` | `v1.0-portfolio-complete` | Dev server check at `375px` |
| `QA-03` | QA | 5 | `feat/phase-5-contact-footer-qa` | `v1.0-portfolio-complete` | Dev server check at `768px` |
| `QA-04` | QA | 5 | `feat/phase-5-contact-footer-qa` | `v1.0-portfolio-complete` | Dev server check at `1440px` |
| `QA-05` | QA | 5 | `feat/phase-5-contact-footer-qa` | `v1.0-portfolio-complete` | DevTools console audit |
| `QA-06` | QA | 5 | `feat/phase-5-contact-footer-qa` | `v1.0-portfolio-complete` | Theme toggle + reload check |
