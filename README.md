# `rawinference-cmd` — Terminal Portfolio & CV

Interactive **Material Lighter / Material Ocean Dark** Terminal CV for **Rana Sen** (`@rawinference-cmd`), Full-Stack & AI Agentic Developer from West Bengal, India.

## Features
- **Material Theme Lighter (Default) & Ocean Dark Toggle** — persisted in `localStorage` (`portfolio-material-theme`) with zero-FOUC bootstrap and VS Code Material Icon Theme file badges.
- **Interactive Shell Prompt Bar** — supports `help`, `whoami`, `experience`, `skills`, `projects`/`ls`, `certs`, `notes`, `contact`, `social`, `email`, `date`, `history`, `cat <file>`, `theme`, `fx`, `print`, `clear`, and `sudo hire-me` with `Tab` autocomplete and `↑`/`↓` history.
- **CLI Motion Suite** — boot sequence, looping `rawinference-cmd` typewriter, scroll-triggered command headers, Braille spinners, live ASCII skill progress bars, scramble decode FX, 60fps `HeroPulseCanvas`, and Material minimal trailing pointer.
- **Project Screenshot Gallery & Engineering Notes** — configurable `screenshots[]` gallery inside Project Inspector Modal (`←`/`→` keyboard nav + offline fallback) and `#notes` (`$ ls -la ./notes`) reader modal.
- **Print-Ready A4 CV** — click the header printer button or run `print` for a clean white A4 export.
- **Zero-Network Local Analytics Seam** — configure optional `VITE_ANALYTICS_PROVIDER` and `VITE_ANALYTICS_ID` in `.env` (see `.env.example`).

## Development
```bash
npm install
npm run dev      # Start local Vite dev server
npx oxlint src   # Lint source files
npm run build    # Production build to dist/
```

## Customization
Edit a single file — `src/data/portfolioData.js` — to update:
- Real `liveUrl`, `repoUrl`, and `screenshots[]` per project
- Email, LinkedIn, X/Twitter, and certificate `verifyUrl` links
- Engineering notes inside `notes[]`
