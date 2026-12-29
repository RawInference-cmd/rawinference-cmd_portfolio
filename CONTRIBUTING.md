# Contributing

Thanks for your interest in contributing to **rawinference-cmd**.

## Local Development Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure local values:
   ```bash
   cp .env.example .env
   node server/hash-password.js "<your-local-password>"
   ```
   Paste the generated `scrypt:...` value into `ADMIN_PASSWORD_HASH` and set a strong `SESSION_SECRET`.
3. Run the API server and Vite dev server in separate terminals:
   ```bash
   npm run server
   npm run dev
   ```
4. Open `http://localhost:5173/` (public portfolio) or `http://localhost:5173/admin` (Admin Studio).

## Branching & Commit Conventions

- Create a focused feature/fix branch from `main` (e.g., `feat/my-feature` or `fix/my-bug`).
- Use Conventional Commits:
  - `feat:` new functionality
  - `fix:` bug fix
  - `chore:` maintenance, tooling, CI
  - `docs:` documentation updates
  - `style:` formatting or UI styling changes
- Keep commits small, focused, and atomic.

## Quality Gate (Before Opening a PR)

Run both checks locally — CI enforces the same gates:

```bash
npx oxlint src server
npm run build
```

Both commands must exit `0` with **0 warnings and 0 errors** from `oxlint`.

## Security & Hygiene Rules

- Never commit `.env`, API keys, passwords, SQLite databases (`server/data/*.db*`), or uploaded media (`server/uploads/`).
- Validate all dynamic URLs through `safeUrl()` (frontend) and `sanitizeHttpUrl()` / `validateSyncUrl()` (backend).
- Add no unnecessary dependencies when Node/Web built-ins suffice.

## Pull Request Checklist

- [ ] Branch created from latest `main`
- [ ] `npx oxlint src server` passes with 0 warnings / 0 errors
- [ ] `npm run build` succeeds
- [ ] No secrets, `.env`, DB files, or `server/uploads/` tracked in Git
- [ ] Clear PR description explaining what changed and how it was tested
