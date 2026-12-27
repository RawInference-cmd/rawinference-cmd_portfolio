# Phase 6: Real Project Links & Screenshot Gallery — Context

**Gathered:** 2026-12-28
**Status:** Ready for execution (`feat/phase-6-project-gallery`)
**Milestone:** `v2.1`

<decisions>
- **D-01:** Add `screenshots: []` and cleanly parameterized `liveUrl` / `repoUrl` schema on every project inside `src/data/portfolioData.js` so real URLs/screenshots can be dropped in later with zero component edits.
- **D-02:** Render a clean Material-framed **Screenshot Gallery** inside the Project Inspector Modal (`cat ./projects/<id>.md`) with **Prev/Next buttons**, **keyboard `ArrowLeft`/`ArrowRight` navigation**, and **indicator dots**.
- **D-03:** When `screenshots` is empty, render a crisp offline-first Material preview banner using `project.thumbnailPreset` (zero broken images).
- **D-04:** Verify `oxlint` (`0 warnings, 0 errors`), `npm run build`, merge `--no-ff` into `main`.
</decisions>

<canonical_refs>
- `.planning/milestones/v2.1-REQUIREMENTS.md` (`PROJ-01`–`PROJ-03`)
- `.planning/milestones/v2.1-ROADMAP.md`
- `src/data/portfolioData.js`
- `src/components/TerminalBlocks.jsx`
</canonical_refs>
