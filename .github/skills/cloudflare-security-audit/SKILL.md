---
name: cloudflare-security-audit
description: Security review checklist for Cloudflare Workers, D1, and static portfolio deployments.
---

# Cloudflare Security Audit

- [ ] Check OWASP Top 10, authorization boundaries, and secrets in responses/logs.
- [ ] Use prepared D1 statements; validate dynamic SQL identifiers against fixed allowlists.
- [ ] Verify passwords with WebCrypto PBKDF2 and compare derived bytes in constant time.
- [ ] Enforce CSRF protection and exact Origin/Referer checks on state-changing requests.
- [ ] Validate Turnstile tokens server-side when the deployment enables Turnstile.
- [ ] Rate-limit login, sync, and other expensive actions with atomic D1 updates.
- [ ] Prevent SSRF with HTTPS host allowlists, blocked redirects, timeouts, and a 2 MB response cap.
- [ ] Review untrusted content for XSS, CSS injection, and prototype-pollution paths.
- [ ] Set restrictive CSP, HSTS, and baseline browser security headers.
- [ ] Review dependency CVEs and check Worker/D1 binding permissions and deployment configuration.
