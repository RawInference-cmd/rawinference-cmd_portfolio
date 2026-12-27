# Phase 7: Engineering Notes / Blog (`ls ./notes`) — Context

**Gathered:** 2026-12-28
**Status:** Ready for execution (`feat/phase-7-notes-blog`)
**Milestone:** `v2.1`

<decisions>
- **D-01:** Add 1 clean, ready-to-clone sample note template in `notes[]` inside `src/data/portfolioData.js` (zero Lorem ipsum — real intro template about building `rawinference-cmd`).
- **D-02:** Render `#notes` (`$ ls -la ./notes`) in `src/components/TerminalBlocks.jsx` with `MaterialFileIcon type="markdown"`, tag filter tabs, and `cat ./notes/<slug>.md` reader modal (`TypewriterText` titlebar, `Escape`/backdrop close).
- **D-03:** Wire `notes` and `cat notes/<slug>.md` commands inside `TerminalPromptBar.jsx`.
- **D-04:** Verify `oxlint`, `npm run build`, merge `--no-ff` into `main`.
</decisions>
