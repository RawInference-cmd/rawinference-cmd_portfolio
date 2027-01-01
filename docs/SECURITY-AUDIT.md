# Security architecture and audit notes

This source-based control inventory reflects the Cloudflare Worker/D1 architecture in `v4.1.1`. It documents controls visible in the repository; it is not a third-party penetration test or an assessment of Cloudflare account settings.

## Architecture and implemented controls

- `worker/index.js` routes API and upload requests through the Worker and applies the shared security headers to responses. D1 access is through the `DB` binding; static content is served through `ASSETS`.
- `worker/security/middleware.js` defines the Content Security Policy and browser security headers, enforces HTTPS outside localhost development, checks same-origin mutation requests, and validates signed CSRF tokens.
- Worker authentication uses signed sessions, login rate limits stored in D1, and optional Turnstile verification. Production credentials belong in Wrangler secrets, not `wrangler.jsonc`.
- Sync adapters use shared URL validation and safe-fetch controls; upload handlers validate media types and filenames before storage.
- Skill categories and their skills are independently managed. Skill writes require an existing category (`400` otherwise), and single or bulk deletion of a category with assigned skills is rejected with `409`. Focused regression tests cover these cases in `tests/worker/skills.test.js`.
- `src/lib/skillIcons.jsx` is the local icon registry. It renders local Lucide components or inline SVG brand marks; it does not load icon assets from a CDN, keeping icon rendering compatible with the strict CSP.
- `worker/db/schema.sql` and `worker/db/schema.js` define matching tables, columns, defaults, and constraints. Schema creation and seed statements are idempotent; Worker startup applies a guarded additive migration for `audit_logs.ip_hash`.

## Repository and CI safeguards

- `.githooks/pre-commit` blocks sensitive staged files and common credential patterns, then runs Oxlint.
- `.githooks/commit-msg` strips matching attribution trailer lines from commit messages.
- `.github/workflows/ci.yml` runs lint/build/Wrangler dry run, unit and Worker security tests, Playwright E2E, `npm audit`, Gitleaks, and Semgrep. The deploy job runs on `main` only after its six CI dependencies pass.
- `.github/workflows/codeql.yml` runs JavaScript/TypeScript security-extended analysis on pushes, pull requests, and a weekly schedule. CodeQL is a separate workflow from the six CI jobs required by the deploy job.

## Operational requirements

- Store `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and Worker credentials in GitHub Actions secrets or Wrangler secrets as appropriate.
- Keep local `.env` and `.dev.vars` files out of version control. Example files contain non-secret placeholders only.
- Review CI, CodeQL, Wrangler, and Cloudflare deployment results for each release. CI checks do not replace production configuration review or ongoing security testing.
