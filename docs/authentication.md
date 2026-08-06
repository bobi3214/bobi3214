# Authentication architecture

The verified development origin is `http://localhost:3003`; Google OAuth uses `http://localhost:3003/api/auth/callback/google`. Automatic email account linking remains disabled. A credentials account sharing a Google email must authenticate and verify first, then connect Google from settings.

Atithi Phase 3 uses Auth.js v5 with the Prisma adapter and JWT sessions. `auth.ts` owns database-backed providers and callbacks; `auth.config.ts` contains the edge-safe base configuration used by `middleware.ts`. Credentials, Google OAuth, registration, email verification, recovery, and authorization all reuse the Phase 2 user and token models.

## Credentials and registration

`POST /api/register` validates and normalizes input with Zod, rate-limits by IP, hashes passwords with bcrypt cost 12, and creates the user/profile. Credentials users start as `TRAVELER` and `PENDING_VERIFICATION`. A hashed 24-hour token is stored; only the raw link is emailed. Credentials login uses a generic failure, verifies bcrypt hashes, and rejects unverified, suspended, deactivated, or soft-deleted users.

`POST /api/verify-email` distinguishes invalid, expired, and used tokens, then transactionally sets `emailVerified`, activates the user, and consumes the token. Resending invalidates older unused verification tokens and returns a non-enumerating response.

## Google OAuth

Google is enabled only when both `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` exist. The callback URL is `http://localhost:3000/api/auth/callback/google` locally. Auth.js performs provider account linking; dangerous email-only automatic linking is not enabled. New Google users receive `TRAVELER`, `ACTIVE`, verified-email, and an empty profile only when Google supplies a verified-email signal. OAuth provider tokens remain in the server-side account table and are not copied into JWTs or sessions.

## JWT sessions

JWTs contain only user ID, role, status, and `sessionVersion`. The public session contains ID, role, and status. On server session evaluation, callbacks refresh authorization state from PostgreSQL. Password reset increments `sessionVersion`; existing JWTs then become restricted. No database session record is required for the JWT strategy.

## Password recovery

Forgot-password responses never reveal account existence. Only eligible credentials users receive a 30-minute link. Reset verifies the hashed token and account status, updates the bcrypt hash, consumes every outstanding reset token, and increments `sessionVersion` transactionally. Used and expired tokens cannot be reused.

## Protected routes and authorization

`middleware.ts` provides an early authenticated-navigation check for `/dashboard`, `/messages`, `/notifications`, `/wishlist`, `/trips`, `/settings`, and `/admin`. Every page independently calls a server-only guard that reloads the user from PostgreSQL. Unverified users go to `/verify-email`; restricted users go to the safe auth-error page; `/admin` requires the persisted `ADMIN` role. JWT or browser-submitted roles are never the final authorization boundary.

Next.js 15 uses the `middleware.ts` convention. A future Next.js 16 migration should evaluate its `proxy.ts` convention.
