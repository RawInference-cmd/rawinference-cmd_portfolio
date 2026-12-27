# Project: Rana Sen — Developer Portfolio Website

## 1. Overview

| Field | Value |
|-------|-------|
| **Owner / Identity** | Rana Sen (`vfxrana`) |
| **Role** | Full-Stack & AI Agentic Developer |
| **Location** | West Bengal, India |
| **Architecture Reference** | OualiCode React / Tailwind CSS / Framer Motion Portfolio Architecture |
| **Data Source** | Centralized `src/data/portfolioData.js` (zero placeholder / "Lorem ipsum" copy) |
| **Execution Mode** | Local-only development, build, and verification |

This project builds a modern, responsive, high-performance developer portfolio website for **Rana Sen (`vfxrana`)**, showcasing full-stack engineering, cloud/DevOps credentials, and AI agentic workflow projects. Every section is data-driven from a single source of truth (`src/data/portfolioData.js`), styled with Tailwind CSS v4.3, and animated with Framer Motion and AOS.

---

## 2. Goals

1. **Production-Ready Developer Presence:** Present Rana Sen's engineering skills, verified certifications, and flagship software/AI projects with polished typography, glassmorphic cards, and cohesive light/dark themes.
2. **Modular Architecture:** Follow the OualiCode React/Tailwind/Framer Motion component structure for clean separation between layout, UI sections, reusable motion primitives, and centralized data.
3. **Flawless Responsive Parity:** Guarantee clean layout and zero horizontal overflow across mobile (`375px`), tablet (`768px`), and desktop (`1440px`) viewports with zero console errors.
4. **Strict Local Git Hygiene:** Maintain an auditable, branch-per-phase local Git history with Conventional Commits, `--no-ff` merges, and semantic phase tags.

---

## 3. Tech Stack (Non-Negotiable)

| Layer | Choice | Notes / Configuration |
|-------|--------|-----------------------|
| **Core** | React + Vite (JavaScript) | Pure JS/JSX (no TypeScript migration) |
| **Styling** | Tailwind CSS v4.3 (`@tailwindcss/vite`) | Class-based dark mode via `@custom-variant dark (&:where(.dark, .dark *));`, persisted in `localStorage` |
| **Animations** | `framer-motion` + `aos` | `framer-motion` for hero stagger, hover micro-interactions, filter layout transitions, and modals. `aos` for scroll-reveal animations initialized in `App.jsx` (`duration: 800, once: true`). |
| **Icons** | `lucide-react` + `react-icons` | `lucide-react` for UI controls; `react-icons` for tech stack & social brand icons |
| **Typography** | Google Fonts | `Space Grotesk` / `Plus Jakarta Sans` (headings/display) + `Inter` (body) |

---

## 4. Real Content Scope (`src/data/portfolioData.js`)

All portfolio content must be centralized in `src/data/portfolioData.js` with authentic copy and **zero "Lorem ipsum" text**.

### Identity
- **Name:** Rana Sen
- **Handle:** `vfxrana`
- **Title:** Full-Stack & AI Agentic Developer
- **Location:** West Bengal, India

### Skills
- **Frontend:** React, Tailwind CSS, Vite, JavaScript (JS)
- **Backend / DB:** Python, PHP, Laravel, Node.js, Go, MySQL, MongoDB
- **AI / Agents:** Gemini API, LangChain, Multi-Agent Workflows
- **Cloud / DevOps:** Google Cloud, AWS, Azure, Docker, Kubernetes, Git

### Certificates
1. Google Cloud Gold League (38 Badges)
2. Prompt Design in Vertex AI
3. Linux Foundation LFS101
4. Kaggle Intensive AI Agents Course
5. ISRO IIRS AI/ML for Geodata Analysis

### Projects
1. **Prokolpo Sathi** — PHP / Laravel SaaS
2. **Unified AI Workflow Automation Engine** — Python + Gemini API
3. **Pets Cloud REST API** — Go + Cloud Firestore
4. **Modern Developer Portfolio** — React + Tailwind v4.3 + Framer Motion

---

## 5. Design Parity & Verification Standards

- **Visual Parity:** If reference screenshots are provided during `/gsd:discuss-phase`, capture the exact color palette, card styling, glassmorphism treatments, spacing scale, and typography hierarchy in that phase's `CONTEXT.md`.
- **Dark Mode:** Class-based toggle (`dark` class on root element) configured via `@custom-variant dark (&:where(.dark, .dark *));` with preference persisted to `localStorage` and smooth transitions.
- **Responsive Viewports (Local Dev Server):** Verify layout, spacing, navigation, modals, and filters at:
  - `375px` (mobile)
  - `768px` (tablet)
  - `1440px` (desktop)
- **Quality Gates:**
  - `npm run build` succeeds with zero errors.
  - Zero horizontal overflow at all target viewports.
  - Zero runtime/console errors or warnings caused by app code.
  - No placeholder / "Lorem ipsum" strings anywhere in source or rendered DOM.

---

## 6. Strict Git Version Control Protocol

Local-only Git hygiene applies from Step 0 through final QA:

1. **Initialization (Step 0):**
   - Initialize repository with `git init -b main`.
   - Verify or set local `user.name` and `user.email`.
   - Commit `.gitignore` **first** before running `npm install`.
   - Keep `.planning/` tracked in Git throughout all phases.
2. **Phase Feature Branches:**
   - Phase 1: `feat/phase-1-foundation`
   - Phase 2: `feat/phase-2-navbar-hero`
   - Phase 3: `feat/phase-3-about-skills`
   - Phase 4: `feat/phase-4-certificates-projects`
   - Phase 5: `feat/phase-5-contact-footer-qa`
3. **Merge & Tag Policy:**
   - Merge back to `main` using `git merge --no-ff <branch>` **only after** `npm run build` succeeds with zero errors and the working tree is clean.
   - Create annotated/lightweight phase tags on `main`:
     - `v0.1-phase-1`
     - `v0.2-phase-2`
     - `v0.3-phase-3`
     - `v0.4-phase-4`
     - `v1.0-portfolio-complete`
4. **Conventional Commits (Atomic):**
   - Use scoped atomic prefixes such as `chore(git):`, `chore(setup):`, `docs(gsd):`, `feat(navbar):`, `feat(hero):`, `style(theme):`, `fix(responsive):`.
5. **Prohibited Commands:**
   - Never run `git push`, `git remote add`, `git reset --hard`, `git push --force`, or `git clean -fd` without explicit user confirmation.
6. **End-of-Phase Checks:**
   - Run and inspect:
     - `git status -s`
     - `git branch`
     - `git tag`
     - `git log --oneline -n 6`

---

## 7. Phase Roadmap Summary

| Phase | Scope | Branch | Tag |
|-------|-------|--------|-----|
| **Phase 1** | Foundation: Vite/React, Tailwind v4.3, fonts, theme toggle, AOS init, `portfolioData.js` | `feat/phase-1-foundation` | `v0.1-phase-1` |
| **Phase 2** | Navbar & Hero: Responsive navbar, theme switcher, animated Hero with Framer Motion stagger | `feat/phase-2-navbar-hero` | `v0.2-phase-2` |
| **Phase 3** | About & Skills: Developer bio, categorized skill cards with `react-icons` & scroll reveals | `feat/phase-3-about-skills` | `v0.3-phase-3` |
| **Phase 4** | Certificates & Projects: Cert gallery, filterable project grid with layout transitions & detail modal | `feat/phase-4-certificates-projects` | `v0.4-phase-4` |
| **Phase 5** | Contact, Footer & QA: Contact section, social links, footer, multi-viewport & build QA | `feat/phase-5-contact-footer-qa` | `v1.0-portfolio-complete` |

---

## 8. Key Constraints

- **Local-only execution:** No remote Git operations, no cloud deployment, no external backend API dependencies required to run or build locally.
- **Data-driven integrity:** Every visible label, bio, skill, certificate, and project entry comes from `src/data/portfolioData.js`.
- **No TypeScript migration:** Remain in clean modern JavaScript (`.js`/`.jsx`).
- **Accessibility & Performance:** Respect semantic HTML landmarks, keyboard-navigable controls/modals, and reduced motion sensitivity where practical.
