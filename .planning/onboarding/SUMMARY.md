# Onboarding Summary — `rawinference-cmd` Terminal CLI CV (`v2.0-terminal-cli`)

**Generated:** 2026-12-28
**Active Branch:** `main` (`29b242f`, tag `v2.0-terminal-cli`)
**Remote Policy:** Local-only Git (zero remotes, zero `git push`)

---

## 1. Current Active Architecture (`v2.0-terminal-cli`)

The live application mounted by [src/App.jsx](file:///c:/Users/vfxra/OneDrive/Desktop/Rana's%20Portfolio/src/App.jsx) is a **Material Lighter / Material Ocean Dark Terminal CLI Portfolio & CV** for **Rana Sen (`@rawinference-cmd`)** powered by React 19, Vite 8, Tailwind CSS v4.3 (`@tailwindcss/vite`), Framer Motion, `lucide-react`, `react-icons`, and `JetBrains Mono`.

### Active Modules
| File | Role |
|---|---|
| `index.html` | Title `rawinference-cmd — ~/portfolio [zsh]`, `JetBrains Mono`, no-FOUC `portfolio-material-theme` script (light default) |
| `src/index.css` | Tailwind v4.3 `@custom-variant dark`, Material Lighter (`#FAFAFA` / `#FFFFFF` / `#37474F`) & Material Ocean (`#0F111A` / `#161925` / `#EEFFFF`) tokens, `.tui-block`, `.crt-scanlines`, `.cli-cursor`, `.orbit-ring`, A4 `@media print` |
| `src/hooks/useTheme.js` | `THEME_STORAGE_KEY = 'portfolio-material-theme'`, defaults to `'light'` |
| `src/data/portfolioData.js` | Single source of truth: `profile`, `navLinks`, `stats`, `socialLinks`, `skillCategories` (4), `experience` (3), `languages` (3), `certificates` (5), `projectCategories`, `projects` (4) |
| `src/components/BootSequence.jsx` | ~1.76s cinematic `[  OK  ]` boot overlay with live `CliSpinner`, ASCII progress bar, and instant skip (`Enter`/`Escape`/`Space`) |
| `src/components/TerminalHero.jsx` | `neofetch --profile` block, ASCII banner, looping `rawinference-cmd` typewriter (`--ai`, `--cloud`, `--fullstack`), `HeroPulseCanvas`, real `hero-avatar.webp` (`69.74 kB`) with orbiting radar ring (`SYS:ON` / `AI:RDY`), `cat ./summary.md` |
| `src/components/TerminalBlocks.jsx` | 5 scrollable `.tui-block` sections (`git log` experience, `skills.json` w/ live `AsciiProgressBar`, `ls -la ./projects` w/ flags & Inspector Modal, `gpg --verify ./certs` w/ Lightbox Modal, `send-mail` validated form + toast) |
| `src/components/TerminalPromptBar.jsx` | Persistent bottom live shell (`help`, `whoami`, `experience`, `skills`, `projects`/`ls`, `certs`, `contact`, `cat <file>`, `theme`, `fx`, `print`, `clear`, `sudo hire-me`), `Tab` autocomplete, `↑/↓` history, execution spinner |
| `src/components/CliMotion.jsx` | Reusable zero-CLS CLI animation primitives (`CliSpinner`, `TypewriterText`, `CliCommandHeader`, `AsciiProgressBar`, `ScrambleText`, `usePrefersReducedMotion`) |
| `src/components/HeroPulseCanvas.jsx` | 60fps responsive `<canvas>` (binary/hex micro-rain + mouse-reactive 22-node wave mesh + scan wave) |
| `src/components/TerminalCursor.jsx` | Ultra-clean Material Minimal Pointer (preserves native cursor + smooth trailing Material Teal ring) |
| `src/components/MaterialFileIcon.jsx` | VS Code Material Icon Theme inspired color-coded badges (`MD`, `GIT`, `JSON`, `DIR`, `GPG`, `CFG`) |

### Unreferenced Legacy Components Still in `src/components/`
*(Preserved in repo history & tags; not imported by `src/App.jsx` — safe candidates for future cleanup during v2.1 if desired)*
- **v1.0 OualiCode:** `Navbar.jsx`, `Hero.jsx`, `About.jsx`, `Skills.jsx`, `Certificates.jsx`, `Projects.jsx`, `Contact.jsx`, `Footer.jsx`
- **v1.5 Editorial CV:** `CvToolbar.jsx`, `CvSidebar.jsx`, `CvMain.jsx`, `BrandMark.jsx`
- **v1.8 Bento CV:** `BentoNav.jsx`, `BentoHero.jsx`, `BentoSections.jsx`, `CommandPalette.jsx`
- **Old Asset:** `src/assets/hero-avatar.jpg` (replaced by `src/assets/hero-avatar.webp`)

---

## 2. Git Release History (Local-Only)

| Tag | Milestone |
|---|---|
| `v0.1-phase-1` | Git bootstrap, Tailwind v4.3 foundation, data layer |
| `v0.2-phase-2` | v1.0 Navbar & Hero |
| `v0.3-phase-3` | v1.0 About & Skills |
| `v0.4-phase-4` | v1.0 Certificates & Projects |
| `v1.0-portfolio-complete` | Complete v1.0 OualiCode portfolio |
| **`v2.0-terminal-cli`** | **`rawinference-cmd` Material Lighter/Ocean Terminal CLI CV (current `main`)** |

---

## 3. Verified Quality Baseline

- **`oxlint`:** `0 warnings, 0 errors` on active files
- **`npm run build`:** Exit `0` (`✓ 2705 modules transformed`, `✓ built in 3.54s`)
- **Responsive QA:** Verified `375px`, `768px`, `1440px` — zero horizontal overflow, zero console errors
- **Content Check:** Zero "Lorem ipsum" copy in `src/`

---

## 4. Next Milestone Target (`v2.1` — Feature Milestone)

Planned scope selected during onboarding:
1. Real project live URLs & repo URLs
2. Project screenshots / preview gallery inside Inspector Modal
3. Blog / engineering notes section (e.g., `ls ./notes`, `cat ./notes/<slug>.md`)
4. Lightweight privacy-friendly analytics (e.g., Plausible / Umami / GA4 seam)

**Recommended Next Command:** `/gsd-new-milestone` (or `/gsd-discuss-phase` for `v2.1` planning)
