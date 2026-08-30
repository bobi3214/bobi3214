# Phase 14 security model

## Authentication and sessions

Auth.js uses signed JWT sessions with a 12-hour maximum age and hourly refresh. Server authorization reloads the user by ID and rejects suspended, deactivated, deleted, or unverified accounts. Passwords use bcrypt cost 12. Reset/verification tokens use 32 random bytes, are stored only as SHA-256 hashes, expire, and are consumed transactionally. OAuth automatic email linking remains disabled; linking requires an authenticated, verified account and matching email.

## Authorization, privacy, and validation

Sensitive services derive actor IDs and roles from the server session. Listing, notification, conversation, travel-plan, review, stay-request, and admin operations scope database queries to the actor or verify membership/ownership. Public queries use explicit projections and approximate listing coordinates; they omit email, phone, exact address/coordinates, DOB, messages, plan notes, evidence keys, tokens, and moderator notes. Mutation DTOs are Zod-validated and explicitly mapped rather than passing raw bodies to Prisma.

## CSRF, origins, URLs, and XSS

Auth.js owns CSRF handling for its routes. Custom high-risk cookie-authenticated mutations validate `Origin` (or same-site fetch/referer context) against `NEXT_PUBLIC_APP_URL`. The app is same-origin and does not enable broad CORS. Redirects accept internal paths only. External profile URLs allow HTTP(S); notification actions are relative. React renders user content as text. The only `dangerouslySetInnerHTML` is escaped server-generated JSON-LD.

## Headers and uploads

Production sends CSP, HSTS, `nosniff`, frame denial/`frame-ancestors`, strict referrer policy, and a restrictive permissions policy. Development alone permits `unsafe-eval` for Next tooling. CSP permits local assets, approved OpenStreetMap tiles, and Google profile images. Uploads require authentication/ownership, size and MIME allowlists, JPEG/PNG/WebP magic bytes, generated UUID names, and resolved-path containment; SVG/executable/path-traversal content is rejected. The current local storage retains original image metadata: production should add decoding/re-encoding and object-storage malware scanning.

## Abuse, sockets, logging, and errors

Policies differ for login, registration, recovery, submissions, messages, uploads, reviews, reports, admin actions, and suggestions. The in-memory store is development/single-instance only; startup rejects `RATE_LIMIT_STORE=memory` in production. A shared Redis adapter must be wired before deployment. Socket.IO validates origin and JWT/account state on every connection/reconnection, joins user rooms server-side, verifies conversation membership before room joins/actions, caps payloads, validates payloads, and rate-limits joins/messages/typing. The structured logger redacts sensitive field names and production debug output. API errors and error pages omit stacks and internals.

## Known limitations

Redis wiring, upload re-encoding/EXIF stripping, malware scanning, centralized log transport, and penetration testing remain deployment work. CSP uses `unsafe-inline` because Next.js currently emits inline bootstrap/style content; nonce-based CSP is a future framework-level improvement. Never deploy `app/babi.txt`; it is an unrelated local file and is not committed.

## Dependency audit — 2026-08-30

`npm audit fix` was run without `--force`. It updated compatible transitive packages, including NanoID 3.3.18, and reduced findings from seven high to six high. Remaining findings are Next 15's bundled PostCSS/Sharp chain and Prisma CLI's deepmerge-ts configuration chain. npm only offers Next 16 (breaking framework upgrade) or Prisma 6.12 (breaking downgrade), so neither was applied. Production deployment must track upstream fixed compatible releases and reassess before launch. `npm install` also warns that Node 22.12 is below `eslint-visitor-keys`' supported 22.x floor; use Node 22.13+ (or a supported Node 20.19+/24+) in CI/production.
