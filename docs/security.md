# Authentication security

Environment examples contain placeholders only. Diagnostics never contain passwords, hashes, cookies, JWTs, OAuth tokens, SMTP credentials, or secrets. Listing ownership is checked against the database and session on every mutation; cross-host resources return an unavailable response.

## Secrets, passwords, and tokens

Passwords use bcrypt with cost 12 and are never logged or returned. Verification and reset tokens use 32 cryptographically random bytes; PostgreSQL stores only deterministic SHA-256 hashes because the raw high-entropy token is needed solely for link lookup. SMTP, OAuth, Auth.js, and database secrets remain server-only. Generate `AUTH_SECRET` with `npx auth secret` and never commit `.env.local`.

## Request and redirect security

Auth.js retains its built-in CSRF protections for provider and credentials endpoints. Custom mutation routes require JSON and reject a present `Origin` that does not match `NEXT_PUBLIC_APP_URL`; their bodies are Zod validated. State-changing GET routes are not used. Callback destinations accept only normalized internal paths, preventing protocol-relative and external redirects.

## Abuse and error handling

Registration, credentials login, recovery, reset, and resend operations use a shared IP/account-aware in-memory limiter. This is suitable only for single-process development: production must use a shared store such as Redis with trusted proxy/IP configuration. APIs return normalized errors without stack traces, Prisma internals, hashes, or existence disclosures. Logs contain safe summaries; development-only mail fallback prints the link when SMTP is absent and never runs in production.

## Session and production limitations

JWT sessions cannot be centrally enumerated or deleted. Atithi uses `sessionVersion` to invalidate existing JWTs after password reset and refreshes role/status from PostgreSQL during server authentication. Middleware remains an early navigation convenience; critical operations must call database-backed guards. Production should add Redis-backed rate limiting, audited SMTP delivery, observability with secret redaction, strong CSP, finalized legal pages, OAuth/SMTP integration tests, security headers review, dependency scanning, and periodic secret rotation.

The Phase 3 audit leaves three high-severity transitive findings in the existing Next 15 dependency tree (`postcss` and `sharp`). npm's available remediation upgrades to Next 16, which changes framework conventions and is deferred to a dedicated compatibility phase rather than hidden behind a forced major upgrade.
