# Phase 13 — Admin moderation and analytics

All `/admin` pages and `/api/admin/*` endpoints require an authenticated, verified, active `ADMIN`. The API re-checks the database user on every request.

Moderation actions require a 10–2,000 character reason, run in a Prisma transaction, write an `AuditLog` with previous/new values, optionally create a private `ModerationNote`, and notify the affected user. Administrators cannot suspend their own account. User suspension increments `sessionVersion`, invalidating existing sessions.

Listing actions map to `UNDER_REVIEW`, `PUBLISHED`, or `REJECTED`; review actions map to `HIDDEN`, `PUBLISHED`, or `REMOVED`, followed by aggregate rating recalculation. Report actions assign the current administrator and record resolution details. Verification approval/rejection records reviewer and timestamp. Trips are read-only. Analytics contain aggregate counts only and expose no private messages, tokens, hashes, or evidence keys.

Host approval remains exclusively in the existing reviewed Host Application workflow; approval promotes the traveler to `HOST` transactionally. No UI button directly changes a user role.
