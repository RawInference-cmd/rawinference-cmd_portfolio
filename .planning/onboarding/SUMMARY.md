# Onboarding Summary — `rawinference-cmd` Terminal CLI CV (`v2.3-clean-onboard`)

**Updated:** 2026-12-28
**Active Branch:** `main` (tag `v2.3-clean-onboard`)
**Remote Policy:** Local-only Git (zero remotes, zero `git push`)

---

## 1. Clean Active Architecture (Zero Legacy Dead Code)

All 22 unreferenced legacy files from `v1.0` / `v1.5` / `v1.8` and the unused `aos` package have been removed from `main` (still safely preserved in earlier Git tags/branches).

### Source Files (`15` Active Files)
| File | Role |
|---|---|
| `index.html` | Title `rawinference-cmd — Rana Sen \| Terminal Portfolio & CV`, custom `/favicon.svg`, SEO/OG/Twitter meta, `theme-color`, `JetBrains Mono`, no-FOUC `portfolio-material-theme` (light default) |
| `public/favicon.svg` | Custom Material Ocean/Teal `>_` terminal favicon |
| `.env.example` | Documents optional `VITE_CONTACT_ENDPOINT`, `VITE_ANALYTICS_PROVIDER`, `VITE_ANALYTICS_ID` |
| `README.md` | Full `rawinference-cmd` documentation |
| `src/index.css` | Tailwind v4.3 `@custom-variant dark`, Material Lighter (`#FAFAFA`) & Material Ocean (`#0F111A`) tokens, `.tui-block`, `.crt-scanlines`, `.cli-cursor`, `.orbit-ring`, A4 `@media print` |
| `src/main.jsx` | React 19 entry point |
| `src/App.jsx` | Window chrome header, `SECTION_TABS` (`summary`..`notes`..`contact`), `trackPageView()`, `BootSequence`, `TerminalHero`, `TerminalBlocks`, `TerminalPromptBar`, `TerminalCursor` |
| `src/hooks/useTheme.js` | `THEME_STORAGE_KEY = 'portfolio-material-theme'`, defaults to `'light'` |
| `src/utils/analytics.js` | Zero-network local seam (`plausible` / `umami` / `ga4`) |
| `src/data/portfolioData.js` | Single source of truth: `profile`, `stats`, `experience` (3), `languages` (3), `skillCategories` (4), `projects` (4 w/ `screenshots: []`), `certificates` (5), `notes` (1 template), `socialLinks` |
| `src/assets/hero-avatar.webp` | Optimized real profile photo (`69.74 kB`) |
| `src/components/BootSequence.jsx` | `v2.1.0` cinematic `[  OK  ]` boot overlay with live `CliSpinner` & ASCII progress bar |
| `src/components/TerminalHero.jsx` | `neofetch --profile`, ASCII banner, looping `rawinference-cmd` typewriter, `HeroPulseCanvas`, orbiting radar ring (`SYS:ON` / `AI:RDY`), `cat ./summary.md` |
| `src/components/TerminalBlocks.jsx` | 6 `.tui-block` sections (`git log` experience, `skills.json`, `ls -la ./projects` + Gallery Modal, `gpg --verify ./certs` + Lightbox Modal, `ls -la ./notes` + Reader Modal, `send-mail` + `cd ~ (top)` footer) |
| `src/components/TerminalPromptBar.jsx` | Live shell (`help`, `whoami`, `experience`, `skills`, `projects`/`ls`, `certs`, `notes`, `contact`, `social`, `email`, `date`, `history`, `cat <file>`, `theme`, `fx`, `print`, `clear`, `sudo hire-me`), `Tab` autocomplete, `↑/↓` history |
| `src/components/CliMotion.jsx` | Zero-CLS CLI animation primitives (`CliSpinner`, `TypewriterText`, `CliCommandHeader`, `AsciiProgressBar`, `ScrambleText`) |
| `src/components/HeroPulseCanvas.jsx` | 60fps `<canvas>` binary/hex micro-rain + mouse-reactive 22-node wave mesh |
| `src/components/TerminalCursor.jsx` | Material Minimal Pointer (preserves native cursor + trailing Material Teal ring) |
| `src/components/MaterialFileIcon.jsx` | VS Code Material Icon Theme color-coded file/folder badges |

---

## 2. Release Tags (Local-Only)

| Tag | Milestone |
|---|---|
| `v0.1-phase-1` .. `v1.0-portfolio-complete` | Original OualiCode-style React portfolio |
| `v2.0-terminal-cli` | `rawinference-cmd` Material Lighter/Ocean Terminal CLI CV |
| `v2.1-content-notes-analytics` | Project screenshot gallery, engineering notes, analytics seam |
| `v2.2-polish-audit` | Custom favicon, OG/Twitter SEO, `.env.example`, `README.md`, Material theme parity, CLI commands |
| **`v2.3-clean-onboard`** | **Removed 22 legacy dead files & unused `aos` package; clean 0-warning repo** |
