# Atithi

Phase 5 adds privacy-aware public and private user profiles to the existing foundation, database, authentication, and marketing experience.

Atithi is a hospitality exchange platform for travelers and hosts. Phases 1–4 provide the application foundation, PostgreSQL data model, authentication and authorization, and a complete public marketing website.

## Requirements

- Node.js 20.19+, 22.13+, or 24+ (Prisma supports Node 20.19+, while one ESLint dependency also requires Node 22.13+ on the Node 22 line)
- npm 10+
- PostgreSQL 14+

## Local setup

Create a local database in `psql` or a PostgreSQL administration tool:

```sql
CREATE DATABASE atithi;
```

Then install dependencies and create the local environment file:

```powershell
npm install
Copy-Item .env.example .env.local
```

Set credentials appropriate for your local PostgreSQL instance. The example development values are:

```env
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Atithi
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/atithi
DIRECT_URL=postgresql://postgres:postgres@localhost:5432/atithi
```

`DATABASE_URL` is used by the application runtime; `DIRECT_URL` is used by Prisma CLI migrations. Prisma's configuration loads the same Next.js environment-file precedence, including `.env.local`. Both variables are server-only and must never be prefixed with `NEXT_PUBLIC_` or committed with real credentials.

## Database commands

```bash
npm run db:validate
npm run db:generate
npm run db:migrate -- --name descriptive_change
npm run db:seed
npm run db:studio
```

For first-time setup, `npm run db:migrate` applies the checked-in initial migration. The seed is deterministic and safe to rerun: it upserts one admin, three travelers, three hosts, profiles from Nepalese locations, six listings, and related example records. `npm run db:reset` is destructive and should only be used against a disposable local database.

When changing the schema, edit `prisma/schema.prisma`, run `npm run db:migrate -- --name <change>`, inspect the SQL, regenerate the client, and commit both schema and migration. Prisma Studio opens a local data browser with `npm run db:studio`.

## Application

```bash
npm run dev
```

Open `http://localhost:3003`. `GET /api/health` performs `SELECT 1` and returns application/database status plus an ISO timestamp. A database failure returns HTTP 503 without exposing connection details.

## Authentication

Auth.js v5 uses the Prisma adapter with JWT sessions. Credentials registration, email verification, login/logout, optional Google OAuth, forgot/reset password, session-aware navigation, account-status enforcement, and database-backed role guards are implemented. Protected route foundations are `/dashboard`, `/messages`, `/notifications`, `/wishlist`, `/trips`, `/settings`, and `/admin`; later phases add their business features.

Generate an authentication secret and place it in `.env.local`:

```bash
npx auth secret
```

For Google OAuth, configure both `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`. The local authorized callback URL is:

```text
http://localhost:3003/api/auth/callback/google
```

For SMTP, configure `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASSWORD`. In development only, missing SMTP configuration prints the verification/reset message and URL to the server console. Production never logs these links and requires a complete SMTP group.

Credentials users register as `TRAVELER`/`PENDING_VERIFICATION` and cannot access protected functionality until verified. Google users are activated only with a provider-verified email. Suspended, deactivated, and soft-deleted accounts are rejected. Password reset increments `sessionVersion`, invalidating previous JWTs on their next server validation.

Seeded local logins (development only) all use `AtithiDemo@123`:

| Role     | Email                  |
| -------- | ---------------------- |
| Admin    | `admin@atithi.test`    |
| Traveler | `traveler@atithi.test` |
| Host     | `host@atithi.test`     |

Never use seeded passwords in production. See [authentication design](docs/authentication.md) and [security decisions](docs/security.md). The in-memory authentication limiter is not distributed and must be replaced with Redis or an equivalent shared store before horizontally scaled deployment.

## Validation

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

See [backend verification](docs/backend-verification.md) for the complete Phases 1–6 request flow, persistence boundaries, authorization behavior, and manual audit procedure.

## Public marketing website

Phase 4 includes responsive pages for the landing experience, About, Features, Become a Host, Help Center, Privacy, Terms, and Contact. Shared marketing components provide page banners, calls to action, feature and testimonial cards, demonstration statistics, accessible FAQ disclosures, a static search preview, and locally validated newsletter/contact previews.

Every public page has a descriptive title, canonical URL, and sitemap entry. Open Graph and Twitter metadata use an original Atithi social card, while protected application routes explicitly opt out of indexing. Semantic landmarks, keyboard focus states, reduced-motion support, form labels, disclosure controls, image alternatives, responsive navigation, and light/dark themes support accessibility across screen sizes.

## User profiles

Private profile management lives at `/profile`, with general editing, normalized languages and interests, travel/host preferences, availability, privacy controls, local avatar/cover uploads, and deterministic completion guidance. Public profiles live at `/u/[username]`; server-side projection enforces account status and field visibility. Host-only mutations require the trusted `HOST` or `ADMIN` role.

Local image storage defaults to `uploads` with 5 MB avatar and 10 MB cover limits. Optional server-only variables are `UPLOAD_DIR`, `MAX_AVATAR_SIZE_MB`, and `MAX_COVER_SIZE_MB`. See [profile architecture](docs/profile-system.md), [Nepal location model](docs/nepal-location-model.md), [upload design](docs/file-uploads.md), and [profile privacy](docs/profile-privacy.md).

## Host listings

Phase 6 adds public Nepal homestay discovery at `/listings`, slug-based listing pages, and an authenticated host workspace under `/host`. Listings support Nepal locations, normalized amenities and languages, rules, attractions, transport, safety, simple availability, and secure local photo storage. See [listing architecture](docs/listings.md), [host authorization](docs/host-module.md), and [listing location privacy](docs/location-model.md).

## Search, maps, and discovery

Phase 7 adds `/explore`, `/search`, and `/map`, with debounced ranked search, Nepal location and tourism filters, infinite pagination, suggestions, saved/recent searches, nearby-radius discovery, and clustered OpenStreetMap markers. Public marker coordinates are deterministically displaced and private address fields never leave server projections. See [search architecture](docs/search.md), [map implementation](docs/maps.md), and [location privacy](docs/location-privacy.md).

## Stay requests and trips

Phase 8 adds hospitality stay requests and private trip management without payments. Travelers can send, edit, clarify, withdraw, and review request history; hosts can ask questions, approve, decline, cancel, complete, or report. Approval transactionally creates a trip, guest roster, immutable status history, and notification. See [stay requests](docs/stay-requests.md), [trip management](docs/trips.md), and the [request workflow](docs/request-workflow.md).

## Real-time messaging

Phase 9 adds persisted traveler/host conversations at `/messages`, with cursor history, unread counts, read receipts, image sharing, typing, presence, search, and listing/stay/trip context. `npm run dev` starts the custom Next.js + Socket.IO server on port 3003. See [messaging](docs/messaging.md), [Socket.IO architecture](docs/socket-architecture.md), and [real-time security](docs/realtime-security.md).

## Notifications

Phase 10 adds the PostgreSQL-backed `/notifications` center, navbar unread preview, real-time Socket.IO delivery, category filters, read state, preferences, selected email fallback, and manual trip-reminder infrastructure. See [notification architecture](docs/notifications.md), [event integrations](docs/notification-events.md), and [preferences/email](docs/notification-preferences.md).

## Troubleshooting PostgreSQL

- `P1001` or a schema-engine connection error: start PostgreSQL and confirm the host and port (normally `localhost:5432`).
- Authentication failure: update both database URLs with the correct username/password; URL-encode reserved characters.
- Database missing: run `CREATE DATABASE atithi;` as a PostgreSQL role allowed to create databases.
- Migration permission failure: use a development role allowed to create/alter tables and schemas.
- Health endpoint returns 503: verify `.env.local`, restart Next.js after environment changes, and run `npm run db:migrate`.

## Current limitations

Google and SMTP require external credentials. JWTs are not centrally enumerable; `sessionVersion` supplies security-event invalidation. Search uses bounded Prisma candidates and Haversine distance; very large deployments should add PostgreSQL full-text vectors and PostGIS. OpenStreetMap tiles require network access and must respect the public tile usage policy. Messaging presence, rooms, and rate limits require Redis or equivalent before horizontal scaling. Automated request expiration, scheduled trip reminders, the Phase 10 notification center, reviews, and moderation workflows remain future phases.

## Phase 11: reviews, trust, and reporting

Completed-trip reviews, verified-stay references, factual trust summaries, review aggregates, and safe user/listing/message/review reporting are implemented. See [reviews](docs/reviews.md), [trust system](docs/trust-system.md), and [reporting](docs/reporting.md).

## Phase 12: travel planning and wishlist

Persistent saved hosts/listings, validated saved and recent searches, private travel plans, dashboard planning, and trip-derived travel history are implemented. See [wishlist](docs/wishlist.md), [travel planning](docs/travel-planning.md), and [saved searches](docs/saved-searches.md).

## Phase 14 production hardening

Production requires HTTPS values for `AUTH_URL` and `NEXT_PUBLIC_APP_URL`, a unique 32+ character `AUTH_SECRET`, PostgreSQL `DATABASE_URL`/`DIRECT_URL`, an explicit `AUTH_TRUST_HOST` decision, complete Google credentials when OAuth is enabled, and a complete SMTP group when email is enabled. `RATE_LIMIT_STORE=memory` is limited to development or a single process; horizontally scaled production must wire the documented Redis adapter before startup. The committed `.env.example` contains placeholders only, and `.env.local` remains ignored.

Run production validation with:

```bash
npm install
npx prisma validate
npx prisma generate
npx prisma migrate status
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
npm audit
npm outdated
```

Security headers include a production CSP/HSTS policy, origin checks protect high-risk cookie mutations, uploads validate signatures and generated paths, and Socket.IO revalidates account state and membership. Public search is database-paginated; coordinate search is bounded; images use optimized formats; Leaflet remains dynamically loaded. Public listings and privacy-eligible profiles receive server metadata and sitemap entries, while private application routes are excluded by robots/noindex rules. See [security](docs/security.md), [performance](docs/performance.md), and [SEO](docs/seo.md).

## Intelligent travel features (Phase 16)

Atithi now includes an explainable recommendation engine, authenticated host–traveler compatibility, a deterministic Nepal trip planner that saves to Travel Plans, database-derived destination suggestions, and published-review sentiment summaries. No external AI key is needed: local development and production use bounded PostgreSQL queries and documented deterministic algorithms. Run the app normally, visit `/recommendations` or `/ai-trip-planner`, and see `docs/ai-architecture.md`, `docs/ai-recommendations.md`, `docs/ai-trip-planner.md`, and `docs/review-intelligence.md` for behavior and limitations. If a future generative provider fails, core listings, search, profiles and planning must continue using deterministic behavior.
"# bobi3214" 
