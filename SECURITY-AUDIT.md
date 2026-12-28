# Security Audit Report — `rawinference-cmd` (`v3.0-admin-panel`)

**Skill:** `cloudflare/security-audit-skill` (installed globally at `C:\Users\vfxra\.gemini\config\skills\security-audit`)
**Branch:** `sec/cloudflare-security-audit` (branched from `main` at `fe15c12`)
**Mode:** Source-grounded multi-surface audit (3 parallel hunters + 1 independent verifier)
**Status:** Report ready — awaiting owner approval before applying fixes

---

## Summary

- **CRITICAL:** `0`
- **HIGH:** `2`
- **MEDIUM:** `8`
- **LOW:** `6`
- **Verified Clean:** Zero SQL injection (`?` placeholders everywhere), zero `dangerouslySetInnerHTML`/`innerHTML`/`eval`, zero client-side secret storage, all mutation routes gated by `requireAuth`, server binds to `127.0.0.1`, `.env` and `server/data/*.db*` strictly gitignored.

---

## HIGH Findings

### 1. Authenticated SSRF with Redirect Following in Sync Adapters
- **Locations:** `server/routes/sync.js:146-199`, `server/sync/adapters/credly.js:11-35,74`, `cloudSkillsBoost.js:13-30`, `googleDevProfile.js:11-28`, `linkedinImport.js:8-22`
- **Risk:** `PUT /api/admin/sync/sources` stores unvalidated `profileUrl`; all 4 adapters call `fetch()` without `https:` scheme enforcement, per-platform hostname allowlist, DNS/private/loopback/metadata IP blocking (`127.0.0.1`, `169.254.169.254`, RFC1918, `::1`, `::ffff:127.0.0.1`), or manual redirect re-validation.
- **Smallest Fix:** Shared `safeFetch(url, allowedHosts, opts)` helper enforcing `https:` only, exact/subdomain allowlist, DNS IP blocklist, and `redirect: 'manual'`; validate `profileUrl` in `PUT /sync/sources`.

### 2. Stored XSS via Unvalidated URL Schemes (Sync Queue → Admin `SyncHub`)
- **Locations:** `server/routes/sync.js:14-48,63-128,259`, `credly.js:57-58`, `cloudSkillsBoost.js:72`, `googleDevProfile.js:61,89`, `linkedinImport.js:74,96`, `src/admin/pages/SyncHub.jsx:284-292`
- **Risk:** `javascript:` or `data:` URLs from external badge feeds, pasted LinkedIn JSON imports, or `POST /suggestions/:id/approve` payload overrides are persisted without scheme validation and rendered directly in `<a href={item.verifyUrl}>` inside `/admin`.
- **Smallest Fix:** Server-side `sanitizeHttpUrl()` (`https:`/`http:` only) on ingest, commit, and override + client-side `safeUrl()` helper guarding `SyncHub.jsx` and `TerminalBlocks.jsx`.

---

## MEDIUM Findings

3. **Missing `secure` flag on `clearSessionCookie` & silent `EPHEMERAL_SECRET` fallback** (`server/middleware/auth.js:9-13,81-96`)
4. **Missing HTTP security headers & `x-powered-by` disclosure** (`server/index.js:21-24`) — add `app.disable('x-powered-by')`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and CSP
5. **No CSRF `Origin`/`Referer` verification on cookie-authenticated mutations & login** (`server/index.js`, `server/routes/auth.js`)
6. **Unbounded `loginAttempts` Map growth & proxy-unaware `req.ip` rate limiting** (`server/middleware/auth.js:8,109-129`)
7. **Missing input/schema validation & `REORDER_TABLES` prototype lookup** (`server/routes/admin.js:103,109`, `server/routes/theme.js:33-65`, `server/routes/sync.js:146-160,253,274`, `src/lib/themeRuntime.js:75-97`)
8. **Unbounded upstream responses, missing sync rate limit & unbounded LinkedIn staging** (`credly.js:36`, `cloudSkillsBoost.js:39`, `googleDevProfile.js:38`, `sync.js:170,202`, `linkedinImport.js:51-190`)
9. **Quadratic regex backtracking (ReDoS risk) on upstream HTML** (`cloudSkillsBoost.js:41-50`, `googleDevProfile.js:42,74`) — cap HTML size before regex matching
10. **Suggestion dedupe bypass for skills & double-commit race (TOCTOU)** (`server/sync/dedupe.js:8-28,61-77`, `server/routes/sync.js:250-297`)

---

## LOW Findings

11. **Error detail leakage & missing global Express error handler** (`admin.js:116`, `sync.js:269,296`, `server/index.js`)
12. **Non-constant-time username comparison** (`server/routes/auth.js:41-42`)
13. **Session claim type/user check & plaintext `ADMIN_PASSWORD` warning** (`server/middleware/auth.js:22-35,73-74`)
14. **Global `2mb` JSON body limit on unauthenticated routes** (`server/index.js:23`) — lower to `'100kb'` globally
15. **Latent unvalidated URL sinks in public portfolio & CMS forms** (`TerminalBlocks.jsx:130,727,737,1018,1237,1246,1311`, `cmsConfig.js`, `ProfileEditor.jsx`)
16. **`VITE_CONTACT_ENDPOINT` validation & fetch timeout** (`TerminalBlocks.jsx:70,376-403`)
