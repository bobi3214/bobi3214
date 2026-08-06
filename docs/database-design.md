# Database design

PostgreSQL is the sole application database. Runtime code uses the Prisma singleton in `lib/database/prisma.ts`; migration tooling uses `DIRECT_URL`. Migration history is authoritative and seed operations use deterministic IDs or unique-key upserts.

Atithi Phase 2 uses PostgreSQL and Prisma 7. The schema is normalized around users, profiles, host listings, availability, bookings, conversations, reviews, safety, and administration. All IDs use deterministic CUID-compatible strings at the Prisma layer, and mutable records use `createdAt` and `updatedAt` timestamps where appropriate.

## Model overview and major relations

- `User` has one optional `Profile`, Auth.js-compatible `Account` and `Session` records, and relations for listings, bookings, messages, reviews, notifications, verification, reports, and audit activity.
- `Profile` keeps biography and private contact/location data. Languages and interests are normalized through `UserLanguage` and `UserInterest`; social, travel, and host preferences have dedicated models.
- `Listing` belongs to a host and owns photos, rules, availability ranges, and normalized amenities through `ListingAmenity`.
- `Booking` stores traveler, host, and listing snapshots as foreign keys with restrictive deletion. Its optional conversation supports multiple participants, ordered messages, and normalized read receipts.
- `Review` connects one booking, reviewer, and reviewee. A compound unique constraint permits each direction at most once per booking.
- `Report` uses nullable explicit target foreign keys instead of an invalid polymorphic relation. Application code must require exactly one target whose kind matches `Report.type`.
- `AuditLog.metadata` and `SystemSetting.value` are JSON because their shapes are inherently flexible; domain data is relational.

## Constraints and application validation

PostgreSQL check constraints in the initial migration enforce ratings from 1–5, positive guest/capacity values, and valid booking/availability ranges. Compound keys prevent duplicate conversation participants, read receipts, wishlist entries, profile languages/interests, listing amenities, and duplicate review directions. Future booking workflow code must use a transaction and prevent overlapping `APPROVED` stays; a PostgreSQL exclusion constraint is a possible hardening step once booking semantics are finalized. Application validation must also ensure reports have exactly one correctly typed target and that message content/media matches `MessageType`.

## Indexing

Indexes cover user role/status and creation, profile location, listing host/location/status/publication/coordinates, availability ranges, booking actors/status/dates, participant lookups, messages by conversation and creation time, review recipients, notification inbox queries, report queues and targets, and audit entity/time lookups. Unique constraints already provide indexes for email, username, slugs, tokens, and compound uniqueness, so redundant indexes were avoided.

The latitude/longitude composite index supports basic bounding-box filtering. If geographic search becomes central, migrate coordinates to PostGIS `geography(Point, 4326)` with a GiST index while retaining approximate public coordinates.

## Deletion and history

Users and listings use `deletedAt` for soft deletion. Permanent user deletion cascades to tightly owned profile, Auth.js, token, wishlist, and notification data. Listings cascade to photos, rules, availability, amenities, and wishlists. Historical bookings, reviews, reports, and their user/listing relationships use `Restrict`; messages preserve content and set a permanently deleted sender to null. Verification reviewers, report assignees, audit actors, and conversation booking links use `SetNull` where the record remains meaningful independently. Audit logs are never cascaded.

## Privacy and security

`Profile.privateAddress`, `privateLatitude`, `privateLongitude`, and `Listing.privateAddress` are private and must never appear in public API shapes. Listings expose only deliberately approximate coordinates. Verification evidence stores an external storage key, not document contents. Reset and email-verification models store only token hashes. Account provider tokens are server-only secrets. Audit metadata must never contain passwords, raw tokens, identity documents, or other sensitive values.

## Auth.js preparation

`User`, `Account`, `Session`, and `VerificationToken` follow the Prisma adapter field and uniqueness shape. They prepare the database only: Auth.js, providers, callbacks, credentials, password hashing, and authentication pages are intentionally not implemented in Phase 2.
