# Project State

## Project Reference

- **Project:** Rana Sen (`vfxrana`) Developer Portfolio
- **Architecture:** OualiCode-inspired React + Tailwind CSS v4.3 + Framer Motion single-page portfolio
- **Roadmap:** [ROADMAP.md](file:///c:/Users/vfxra/OneDrive/Desktop/Rana's%20Portfolio/.planning/ROADMAP.md)
- **Last Updated:** 2026-12-27

## Current Position

- **Current Phase:** `Admin Panel — All 5 Phases Complete` (Merge-Ready on `feat/admin-panel-auto-sync`)
- **Active Plan:** `.planning/admin-panel/ROADMAP.md`
- **Status:** Full E2E QA passed (auth `401`, theme draft/publish/reset, CMS CRUD, LinkedIn import + dedupe, zero tracked secrets)
- **Progress:** `v2.3` live on `main` · Admin Panel `5 / 5` implementation phases complete (100%)

```
Progress: [██████████] 100% (v2.0 shipped)
```

## Git / Branch / Tag Status

- **Repository State:** Local-only Git on `main`
- **Active Branch:** `feat/admin-panel-auto-sync` (`main` untouched at `e41af90` / `v2.3-clean-onboard`)
- **Latest Tag:** `v2.3-clean-onboard` (`v0.1-phase-1` .. `v2.2-polish-audit`, `v2.3-clean-onboard`)
- **Remote Policy:** Local-only Git (no remotes, no `git push`)

## Key Architectural Decisions

| Area | Decision | Rationale |
|------|----------|-----------|
| Core Framework | React + Vite (JavaScript) | Fast dev/build pipeline matching the OualiCode portfolio architecture without TypeScript overhead |
| Styling & Dark Mode | Tailwind CSS v4.3 via `@tailwindcss/vite` with `@custom-variant dark (&:where(.dark, .dark *));` | Native Vite plugin integration and explicit class-based dark mode toggled via `localStorage` |
| Animation Stack | Framer Motion + AOS (`duration: 800, once: true`) | Framer Motion handles interactive/stateful UI (Hero entrance, mobile drawer, lightbox, filter layout); AOS handles lightweight scroll reveals |
| Icon Libraries | `lucide-react` + `react-icons` | `lucide-react` for crisp UI/navigation/theme controls; `react-icons` for authentic developer brand/tech/social logos |
| Typography | Google Fonts (`Space Grotesk` / `Plus Jakarta Sans` + `Inter`) | Modern editorial display contrast paired with highly legible body copy |
| Data Layer | Centralized `src/data/portfolioData.js` | Single source of truth pre-populated with real Rana Sen (`vfxrana`) identity, skills, 5 certificates, and 4 projects |
| Contact Form | Client-side validation + loading state + inline toast, EmailJS/Formspree-ready handler | Works offline/locally out of the box with a clean drop-in seam for production form delivery |
| Version Control | Local-only Git, branch-per-phase, Conventional Commits, `--no-ff` merges, annotated tags | Clean auditable milestones without touching external remotes |

## Real Content Inventory (Planned for `src/data/portfolioData.js`)

- **Identity:** Rana Sen (`vfxrana`), Full-Stack & AI Agentic Developer, West Bengal, India
- **Skills Categories (4):** Frontend, Backend/DB, AI/Agents, Cloud/DevOps
- **Certificates (5):** Google Cloud Gold League (38 Badges), Prompt Design in Vertex AI, Linux Foundation LFS101, Kaggle Intensive AI Agents Course, ISRO IIRS AI/ML for Geodata Analysis
- **Projects (4):** Prokolpo Sathi (PHP/Laravel SaaS), Unified AI Workflow Automation Engine (Python + Gemini API), Pets Cloud REST API (Go + Cloud Firestore), Modern Developer Portfolio (React + Tailwind v4.3 + Framer Motion)

## Blockers / Risks

- No blockers. Local Git identity (`Rana Sen` / `231649321+RawInference-cmd@users.noreply.github.com`) is configured locally.

## Next Action

**Next Action:** Review `.planning/admin-panel/SPEC.md`, `ARCHITECTURE.md`, and `ROADMAP.md`. Approve to start **Phase 1 — Data Layer, Migration & Admin Authentication**.
