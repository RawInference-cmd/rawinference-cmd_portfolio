# Live Deployment Instructions

This document provides step-by-step instructions to deploy the Cloudflare Worker + D1 Portfolio Admin API to your live domain.

## Prerequisites

1. **Cloudflare Account**: Ensure you're logged into the correct Cloudflare account
2. **wrangler CLI**: `npm install -g wrangler`
3. **API Token**: Create one at https://developers.cloudflare.com/fundamentals/api/get-started/create-token/

## Step 1: Update wrangler.jsonc with Correct Database ID

Open `wrangler.jsonc` and replace the placeholder database ID:

```json
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "rawinference-portfolio-db",
    "database_id": "YOUR_ACTUAL_DATABASE_ID"
  }
]
```

To get your database ID:
```bash
npx wrangler d1 list
```

## Step 2: Generate Secure Secrets

### Generate Password Hash

```bash
npm run cf:hash
# Or: node worker/hash-password.js
```

Enter your desired admin password when prompted. Copy the generated PBKDF2 hash.

### Generate SESSION_SECRET

Generate a random 32+ character secret:
```bash
# On Linux/Mac:
openssl rand -hex 32

# Or use any random string generator (minimum 16 chars recommended)
```

## Step 3: Deploy Secrets to Cloudflare Workers

```bash
# Set admin username
npx wrangler secret put ADMIN_USERNAME
# Enter: admin

# Set admin password hash (preferred)
npx wrangler secret put ADMIN_PASSWORD_HASH
# Enter: your-generated-pbkdf2-hash

# Set session secret
npx wrangler secret put SESSION_SECRET
# Enter: your-generated-secret
```

Alternatively, set all at once by editing wrangler.jsonc:

```json
{
  "vars": {
    "ADMIN_USERNAME": "admin",
    "ADMIN_PASSWORD_HASH": "your-hash-here"
  },
  "secrets": {
    "SESSION_SECRET": "your-generated-secret-here"
  }
}
```

## Step 4: Initialize Database Schema

```bash
npx wrangler d1 execute portfolio_rawinference-cmd --remote --file=worker/schema.sql
```

Note: Use `--local` for local D1, `--remote` for the live database.

## Step 5: Build and Deploy

```bash
# Build the project
npm run build

# Deploy to Cloudflare
npx wrangler deploy
```

## Step 6: Verify Deployment

1. Visit: `https://portfolio.rawinference-cmd.cv/health`
2. Should return: `{"ok": true, "runtime": "cloudflare-worker"}`
3. Visit: `https://portfolio.rawinference-cmd.cv/admin`
4. Login with your configured credentials

## Troubleshooting

### 405 Method Not Allowed on /api/auth/login

This error occurs when Cloudflare's static asset handler intercepts the request before it reaches the Worker.

**Solution**: Ensure `run_worker_first` is configured in `wrangler.jsonc`:

```json
"assets": {
  "directory": "./dist",
  "binding": "ASSETS",
  "not_found_handling": "single-page-application",
  "run_worker_first": ["/api/*", "/uploads/*"]
}
```

Then redeploy:
```bash
npm run build
npx wrangler deploy
```

### 503 Service Unavailable - "Admin credentials are not configured"

The Worker secrets haven't been deployed or the database ID is incorrect.

**Solution**: 
1. Run `npx wrangler secret list` to verify secrets are set
2. Check `wrangler.jsonc` database ID matches your D1 database

### 503 Service Unavailable - "Database binding (DB) is not configured"

The D1 database binding is missing or has wrong ID.

**Solution**: 
1. Verify database ID in `wrangler.jsonc`
2. Run `npx wrangler d1 list` to find correct ID

## File Changes Log

| File | Change |
|------|--------|
| `.dev.vars` | Local dev secrets (NOT for production) |
| `.dev.vars.example` | Template for local dev |
| `wrangler.jsonc` | Update `database_id` with actual ID |

## Production Checklist

- [ ] `wrangler.jsonc` has correct `database_id`
- [ ] Cloudflare secrets set: `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`
- [ ] Database schema initialized (remote D1)
- [ ] `npm run build` succeeds
- [ ] `npx wrangler deploy` completes successfully
- [ ] `/health` endpoint returns `{"ok": true}`
- [ ] `/admin` login works with configured credentials