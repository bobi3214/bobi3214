# Backend verification for Phases 1–6

## Request architecture

```text
UI Form
→ Route Handler
→ Zod Validation
→ Authentication and Authorization
→ Service
→ Repository
→ Prisma
→ PostgreSQL
```

Auth.js uses JWT sessions while user, account, verification, reset, profile, and listing records are persisted in PostgreSQL. Session callbacks expose only user ID, email, role, status, and username. Protected mutations derive identity from the server session and never accept a client user or host ID as authority.

Profiles use `User`, `Profile`, normalized language/interest links, social links, preferences, availability, privacy, and approved verification records. Public projection is server-side and excludes credentials, email, private location, token hashes, evidence, and review notes.

Listings use `Listing`, `ListingPhoto`, `Amenity`, `ListingAmenity`, `ListingRule`, `ListingLanguage`, and `NearbyAttraction`. Creation and related writes run in a Prisma transaction. Public selects omit private address, coordinates, emergency notes, and host-only notes. Deletion is soft deletion.

## Development configuration

Development runs on port `3003` with `AUTH_URL` and `NEXT_PUBLIC_APP_URL` set to `http://localhost:3003`, and `AUTH_TRUST_HOST=true`. Google Cloud must allow `http://localhost:3003/api/auth/callback/google`.

```bat
netstat -ano | findstr :3003
taskkill /PID <PID> /F
```

Never put working credentials in `.env.example`; use `.env.local`, which is ignored by Git. Generate `AUTH_SECRET` with `npx auth secret`.

## API and storage behavior

Successful Route Handlers return `{ success: true, data }`. Failures return `{ success: false, error: { code, message, fieldErrors? } }`. Authentication failures use 401, role failures use 403, and private or unavailable owned resources use 404 where existence should not be disclosed.

Development images use `uploads/avatars`, `uploads/covers`, and `uploads/listings`. PostgreSQL stores only relative random keys. JPEG, PNG, and WebP signatures and limits are validated; SVG and executable formats are rejected. The serving route accepts only known folders and UUID-style filenames.

## Audit scope and limitations

The audit exercised registration persistence, pending and active credentials sessions, profile and normalized relation writes, avatar storage, host listing creation/update/publication, photo storage, authorization boundaries, server restart persistence, soft deletion, logout, and disposable-record cleanup. Prisma Studio starts successfully. PostgreSQL was also checked through safe Prisma projections because `psql` is not installed locally.

Google OAuth requires an interactive Google account and matching Google Cloud configuration, so the external consent redirect cannot be fully automated. SMTP delivery depends on external network/provider availability and is bounded by connection timeouts. Payments, booking requests, realtime messaging, moderation, and detailed calendars remain Phase 7+ work.
