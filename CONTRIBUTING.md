# Contributing

Thank you for helping improve the project. Keep changes focused, reproducible, and compatible with the Cloudflare Worker/D1 architecture.

## Fork, Branch, and Pull Request Workflow

1. Fork the repository and clone your fork.
2. Add the upstream remote:

   ```bash
   git remote add upstream https://github.com/RawInference-cmd/rawinference-cmd_portfolio.git
   ```

3. Update `main`, create a focused branch, and push it to your fork:

   ```bash
   git switch main
   git pull --ff-only upstream main
   git switch -c feat/short-description
   ```

4. Commit the implementation and push the branch:

   ```bash
   git push -u origin feat/short-description
   ```

5. Open a pull request targeting `main`. Describe the change, include test evidence, and link related issues.

## Conventional Commits

Use one of these prefixes:

- `feat:` new functionality
- `fix:` bug fix
- `docs:` documentation updates
- `test:` test coverage
- `chore:` maintenance, tooling, or CI

Example:

```text
fix(skills): reject deletes for populated categories
```

## Mandatory Local Git Hooks

Enable the repository hooks in every clone:

```bash
git config core.hooksPath .githooks
```

- `pre-commit` blocks sensitive filenames and common credential patterns, then runs the repository lint command.
- `commit-msg` removes AI-authored attribution trailers from commit messages.

## Authorship Policy

Every commit must be attributed solely to the human contributor who authored it. Git identity must use that contributor's verified global or repository-local name and email.

Do not add `Co-authored-by` trailers for Claude, Copilot, Anthropic, or any other AI tool or bot. The `commit-msg` hook automatically removes matching AI attribution trailers.

## Pre-PR Verification

Run this checklist before opening or updating a pull request:

```bash
npm ci
npm run lint
npm run test:unit
npm run test:security
npm run test:e2e
npm run build
git diff --check
```

All commands must pass before review. The Playwright setup may require `npx playwright install --with-deps chromium` on a fresh machine.

## Security and Hygiene

- Never commit `.env`, `.dev.vars`, API keys, passwords, private keys, D1 databases, or uploaded media.
- Never place Cloudflare secrets or Turnstile private keys in source control or `wrangler.jsonc`.
- Validate all outbound URLs and preserve SSRF/DNS protections.
- Preserve CSP-compatible, local-only icon usage; do not introduce CDN icon dependencies.
- Report vulnerabilities privately instead of opening a public security issue.
- See the [live deployment guide](./docs/LIVE_DEPLOYMENT.md) and [security audit notes](./docs/SECURITY-AUDIT.md) for current operational controls.
