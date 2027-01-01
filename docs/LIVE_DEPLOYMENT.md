# Live deployment and release guide

The portfolio runs as a Cloudflare Worker with Workers Static Assets and a D1 database. The current release is `v4.1.1`; `wrangler.jsonc` supplies the `DB` and `ASSETS` bindings and the Worker version reported by `/api/health`.

## CI and deployment gates

Pull requests and pushes to `main` run the CI workflow. Deployment runs only for a push to `main` after all six CI jobs pass:

- `lint-build`: lint, production build, and Wrangler dry run.
- `tests`: unit tests and Worker security tests.
- `e2e`: Playwright browser tests.
- `dep-audit`: `npm audit` at the high severity threshold.
- `secret-scan`: Gitleaks.
- `sast`: Semgrep OWASP, JavaScript, and React rules.

CodeQL runs as a separate workflow on pushes, pull requests, and a weekly schedule; it is not one of the six `deploy` job dependencies. Configure repository branch protection to require the checks appropriate for your deployment policy.

The deploy job applies `worker/db/schema.sql` to the configured D1 database before deploying the Worker and built `dist/` assets. Worker startup also ensures the application schema exists and applies its non-destructive `audit_logs.ip_hash` compatibility migration.

## GitHub Actions configuration

Configure these repository secrets:

- `CLOUDFLARE_API_TOKEN`: token authorized to deploy the Worker and manage its D1 database.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.

If Turnstile is enabled, set the public `VITE_TURNSTILE_SITE_KEY` as a repository Actions variable. The deploy build reads this variable; it is public frontend configuration, not a private secret.

Set Worker secrets with Wrangler rather than committing them to `wrangler.jsonc`:

```sh
npx wrangler secret put ADMIN_USERNAME
npx wrangler secret put ADMIN_PASSWORD_HASH
npx wrangler secret put SESSION_SECRET
npx wrangler secret put TURNSTILE_SECRET_KEY
```

`ADMIN_PASSWORD_HASH` is generated with `npm run cf:hash -- "<password>"`. `ADMIN_PASSWORD` is a localhost-only development fallback and must not be configured for production.

## Local development

```sh
npm ci
cp .dev.vars.example .dev.vars
npm run cf:db:init:local
npm run cf:dev
```

Replace the local password and session placeholders in `.dev.vars`; local authentication is restricted to loopback hosts when `LOCAL_DEV=true`. The local Turnstile test flow uses `TURNSTILE_DEV_TEST_KEY=true` and requires the matching public test site key in `.env`.

For a production-like build and Worker configuration check:

```sh
npm run build
npx wrangler deploy --dry-run
```

## Manual deployment

Authenticate Wrangler in the deployment environment, then apply the schema and deploy:

```sh
npx wrangler d1 execute portfolio_rawinference-cmd --remote --file=worker/db/schema.sql
npx wrangler deploy
```

The schema uses idempotent `CREATE TABLE IF NOT EXISTS` and seed statements. Review the workflow and Wrangler configuration before applying schema changes to an existing production database.

## Release verification

- Check GitHub Actions, including CI and CodeQL results, for the release commit.
- Confirm the Worker health endpoint reports the expected version and a healthy D1 binding.
- Verify `/admin` authentication, Turnstile when enabled, and authenticated state-changing requests.
- Confirm public assets load and updates persist in D1.
- Check Cloudflare deployment logs and the deployed Worker after each release.

Repository hooks are activated with `git config core.hooksPath .githooks`. The `pre-commit` hook checks staged changes and runs lint; `commit-msg` removes matching attribution trailer lines.
