# Security Policy

## Supported Versions

| Version | Status |
| :--- | :--- |
| `4.1.x` | Supported |
| `4.0.x` | Security fixes only |
| `< 4.0` | Unsupported |

## Vulnerability Reporting

Report suspected vulnerabilities through GitHub Private Vulnerability Reporting:

1. Open the repository's **Security** tab.
2. Select **Advisories**.
3. Choose **Report a vulnerability** for `RawInference-cmd/rawinference-cmd_portfolio`.

Please include:

- Affected component, route, or deployment
- Reproduction steps or a minimal proof of concept
- Expected and actual impact
- Any proposed mitigation

We aim to acknowledge valid reports within 48 hours. Please keep findings confidential until coordinated disclosure is complete, and do not open public issues for security bugs.

## Current Security Hardening and Controls

- The Cloudflare Worker applies CSP and security headers to HTML, SPA, API, and upload responses.
- Mutating API routes require same-origin context and authenticated sessions; CSRF and session controls are enforced by Worker middleware.
- Cloudflare D1 is the application data store for the Worker-first architecture.
- Skill creation requires an existing category and returns `400` for an invalid category.
- Skill-category deletion returns `409` while skills remain assigned to the category.
- The skill icon system is 100% local: `src/lib/skillIcons.jsx` uses local SVG/Lucide components with no CDN icon dependency.
- Outbound sync fetching uses validation, HTTPS/DNS checks, private-address blocking, redirects, size limits, and timeout protections.
- Upload handling validates MIME/magic types and uses randomized filenames and path-safety controls.
- CI runs unit tests, Worker security tests, Playwright E2E tests, Gitleaks secret scanning, Semgrep SAST, `npm audit`, and CodeQL.
- Local Git hooks are configured through `git config core.hooksPath .githooks`; `pre-commit` guards secrets/artifacts and `commit-msg` removes AI attribution trailers.

Secrets must be supplied through Cloudflare Worker secrets or local `.dev.vars`/environment configuration. Never commit passwords, private keys, session secrets, D1 databases, or real Turnstile secrets.

See the [security architecture and audit notes](./docs/SECURITY-AUDIT.md) and the [live deployment guide](./docs/LIVE_DEPLOYMENT.md).
