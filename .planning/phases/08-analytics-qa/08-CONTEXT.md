# Phase 8: Analytics Seam & `v2.1` QA Release — Context

**Gathered:** 2026-12-28
**Status:** Ready for execution (`feat/phase-8-analytics-qa`)
**Release Tag:** `v2.1-content-notes-analytics`

<decisions>
- **D-01:** Create `src/utils/analytics.js` exposing `trackEvent(name, props)` and `trackPageView()` gated by `VITE_ANALYTICS_PROVIDER` (`plausible` | `umami` | `ga4`) and `VITE_ANALYTICS_ID` (zero third-party network calls in local dev).
- **D-02:** Instrument key events across `App.jsx` (`theme_toggle`, `print_cv`), `TerminalBlocks.jsx` (`project_view`, `cert_view`, `note_read`), and `TerminalPromptBar.jsx` (`sudo_hire_me`).
- **D-03:** Run `oxlint`, `npm run build`, merge `--no-ff` into `main`, and tag `v2.1-content-notes-analytics`.
</decisions>
