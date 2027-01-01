# Cloudflare Workers deployment

The portfolio is deployed as a Cloudflare Worker with Workers Static Assets and a D1 database. Merges to `main` run the full CI security and test matrix; deployment runs only after all six required jobs pass.

## GitHub Actions secrets

Configure these repository secrets before merging a deployment:

- `CLOUDFLARE_API_TOKEN`: token authorized to deploy Workers and manage the portfolio D1 database.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.

If Turnstile is enabled, configure the public `VITE_TURNSTILE_SITE_KEY` as a repository Actions variable so the production frontend build can include it.

Set Worker secrets with Wrangler rather than committing them to `wrangler.jsonc`:

```sh
npx wrangler secret put ADMIN_USERNAME
npx wrangler secret put ADMIN_PASSWORD_HASH
npx wrangler secret put SESSION_SECRET
npx wrangler secret put TURNSTILE_SECRET_KEY
```

The production deploy workflow reads the public Turnstile site key from the `VITE_TURNSTILE_SITE_KEY` repository Actions variable. Keep private keys and tokens out of source control.

## D1 and local development

Install dependencies and create local Worker secrets:

```sh
npm ci
cp .dev.vars.example .dev.vars
npx wrangler d1 execute portfolio_rawinference-cmd --local --file=worker/db/schema.sql
npm run cf:dev
```

The production deploy workflow applies `worker/db/schema.sql` to the configured D1 database before deploying the Worker and its `dist/` static assets. The D1 database binding and SPA/API asset routing are configured in `wrangler.jsonc`.

For a local production-like build:

```sh
npm run build
npx wrangler deploy --dry-run
```

To deploy manually, authenticate Wrangler in your local environment, then run:

```sh
npx wrangler d1 execute portfolio_rawinference-cmd --remote --file=worker/db/schema.sql
npx wrangler deploy
```

## Verify production

- Confirm the Worker health endpoint returns its healthy response.
- Confirm `/admin` login, Turnstile challenge, and authenticated state-changing requests work.
- Verify public assets load and content persists in D1.
- Review GitHub Actions and Cloudflare deployment logs after each release.
