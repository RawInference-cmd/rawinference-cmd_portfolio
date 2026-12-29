# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `v3.2.x` | Yes |
| `< v3.2.0` | No |

## Reporting a Vulnerability

Please **do not** open public issues for security vulnerabilities.

Instead, report vulnerabilities privately through one of these channels:
- **GitHub Private Vulnerability Reporting** (Security → Advisories → Report a vulnerability)
- **Direct contact**: `231649321+RawInference-cmd@users.noreply.github.com`

Please include:
1. Affected endpoint, file, or component.
2. Steps to reproduce or a minimal proof of concept.
3. Potential impact and any suggested remediation.

We aim to acknowledge reports within **72 hours** and provide a fix or mitigation plan as quickly as possible.

## Built-in Security Controls

- **Authentication**: Admin routes (`/api/admin/*`) require a valid HMAC-signed session stored in an `HttpOnly`, `SameSite=Lax` (`Secure` in production) cookie. Passwords support `scrypt` hashing via `ADMIN_PASSWORD_HASH` (`node server/hash-password.js <password>`).
- **Rate Limiting**: Login attempts and sync triggers are rate-limited to prevent brute-force and upstream abuse.
- **CSRF Protection**: State-changing `/api` requests enforce `Origin`/`Referer` same-origin validation (`requireSameOrigin`).
- **SSRF & DNS Protection**: External Auto-Sync fetches use `safeFetch()` with HTTPS-only enforcement, host allowlists, DNS resolution checks blocking loopback/private/link-local/metadata IPs, bounded body sizes, and validated manual redirects.
- **Upload Validation**: Binary uploads (`POST /api/admin/upload`) are auth-protected, limited to 5MB, validated against strict file magic bytes matching declared `Content-Type`, saved with UUID filenames inside gitignored `server/uploads/`, served with `X-Content-Type-Options: nosniff`, and guarded against path traversal on read/delete.
- **HTTP Hardening**: Production responses send strict security headers including `Content-Security-Policy` (`frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'self'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- **XSS Hygiene**: Dynamic URLs across both the public portfolio and Admin Studio pass through `safeUrl()` / `sanitizeHttpUrl()`.
- **Crawler Hygiene**: `public/robots.txt` disallows `/admin` and `/api/`.
